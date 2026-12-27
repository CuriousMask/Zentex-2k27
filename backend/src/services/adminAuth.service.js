import argon2 from 'argon2'
import jwt from 'jsonwebtoken'
import crypto from 'node:crypto'
import { getPool, query } from '../db/pool.js'
import { HttpError } from '../utils/httpError.js'
import { writeAudit } from './audit.service.js'

/**
 * Admin authentication core (Phase 4B).
 * - Passwords: Argon2id via the native argon2 bindings (verified locally).
 * - Access tokens: short-lived HS256 JWTs (default 15 minutes).
 * - Refresh tokens: 384-bit crypto-random strings delivered once in a Secure,
 *   HttpOnly cookie; only their SHA-256 hashes are stored in admin_sessions.
 * - Sessions can expire, rotate and be revoked; every protected request
 *   re-validates the session so revoked sessions stop working immediately.
 */

const REFRESH_TOKEN_BYTES = 48

const ARGON_OPTIONS = { type: argon2.argon2id }

let dummyHashCache = null

export async function hashPassword(password) {
  return argon2.hash(password, ARGON_OPTIONS)
}

export async function verifyPassword(passwordHash, password) {
  return argon2.verify(passwordHash, password)
}

/** Equalize timing between unknown-user and wrong-password login attempts. */
async function burnDummyVerification() {
  if (!dummyHashCache) {
    dummyHashCache = await argon2.hash(
      `timing-equalizer-${crypto.randomUUID()}`,
      ARGON_OPTIONS,
    )
  }
  await argon2.verify(dummyHashCache, crypto.randomUUID().toString())
}

function accessSecret() {
  const secret = process.env.ADMIN_JWT_SECRET
  if (!secret || secret.length < 32) {
    throw new HttpError(503, 'Admin authentication is not configured.')
  }
  return secret
}

export function accessTokenMinutes() {
  const parsed = Number.parseInt(process.env.ADMIN_ACCESS_TOKEN_MINUTES, 10)
  return Number.isInteger(parsed) && parsed > 0 ? parsed : 15
}

export function refreshTokenDays() {
  const parsed = Number.parseInt(process.env.ADMIN_REFRESH_TOKEN_DAYS, 10)
  return Number.isInteger(parsed) && parsed > 0 ? parsed : 7
}

export function maxFailedLogins() {
  const parsed = Number.parseInt(process.env.ADMIN_MAX_FAILED_LOGINS, 10)
  return Number.isInteger(parsed) && parsed > 0 ? parsed : 5
}

export function lockoutMinutes() {
  const parsed = Number.parseInt(process.env.ADMIN_LOCKOUT_MINUTES, 10)
  return Number.isInteger(parsed) && parsed > 0 ? parsed : 15
}

export function signAccessToken({ adminId, sessionId, username, role }, { expiresInSeconds = null } = {}) {
  const expiresIn =
    expiresInSeconds ?? accessTokenMinutes() * 60
  return jwt.sign(
    { sub: String(adminId), sid: sessionId, username, role },
    accessSecret(),
    { expiresIn },
  )
}

/** Returns the decoded payload, or null when the token is invalid/expired. */
export function verifyAccessToken(token) {
  try {
    return jwt.verify(token, accessSecret())
  } catch {
    return null
  }
}

function sha256(value) {
  return crypto.createHash('sha256').update(value).digest('hex')
}

export function createRefreshToken() {
  return crypto.randomBytes(REFRESH_TOKEN_BYTES).toString('base64url')
}

async function insertSession(client, adminId) {
  const refreshToken = createRefreshToken()
  const expiresAt = new Date(Date.now() + refreshTokenDays() * 86_400_000)
  const result = await client.query(
    `INSERT INTO admin_sessions (admin_id, refresh_token_hash, expires_at)
     VALUES ($1, $2, $3)
     RETURNING id`,
    [adminId, sha256(refreshToken), expiresAt],
  )
  return { sessionId: result.rows[0].id, refreshToken, expiresAt }
}

async function writeAuditLocal(client, payload) {
  return writeAudit(client, payload)
}

function mapAuthDbError(error) {
  if (error instanceof HttpError) return error
  console.error(`[admin-auth] database error code=${error?.code ?? 'unknown'}`)
  return new HttpError(503, 'Admin authentication is temporarily unavailable.')
}

async function withTransaction(handler, { sanitize = true } = {}) {
  const pool = getPool()
  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    const result = await handler(client)
    await client.query('COMMIT')
    return result
  } catch (error) {
    try {
      await client.query('ROLLBACK')
    } catch {
      // connection already broken
    }
    throw sanitize ? mapAuthDbError(error) : error
  } finally {
    client.release()
  }
}

function sanitizeAdminRow(row) {
  return {
    id: row.id,
    username: row.username,
    email: row.email,
    role: row.role,
    isActive: row.is_active,
    lastLoginAt: row.last_login_at,
  }
}

const GENERIC_INVALID_CREDENTIALS = 'Invalid username or password.'

export async function loginAdmin({ identifier, password, ip = null }) {
  if (!identifier || !password) {
    throw new HttpError(400, 'Username/email and password are required.')
  }

  const lookup = await query(
    `SELECT id, username, email, role, is_active, password_hash,
            failed_login_count, locked_until
       FROM admin_users
      WHERE lower(username) = lower($1) OR lower(email) = lower($1)`,
    [identifier],
  )
  const admin = lookup.rows[0]

  if (!admin) {
    await burnDummyVerification()
    throw new HttpError(401, GENERIC_INVALID_CREDENTIALS)
  }

  const now = Date.now()
  if (admin.locked_until && new Date(admin.locked_until).getTime() > now) {
    throw new HttpError(
      423,
      'Account temporarily locked after repeated failed attempts. Try again later.',
    )
  }

  if (!admin.is_active) {
    await burnDummyVerification()
    throw new HttpError(401, GENERIC_INVALID_CREDENTIALS)
  }

  const passwordOk = await verifyPassword(admin.password_hash, password)

  if (!passwordOk) {
    await withTransaction(async (client) => {
      const nextCount = admin.failed_login_count + 1
      const shouldLock = nextCount >= maxFailedLogins()
      await client.query(
        `UPDATE admin_users
            SET failed_login_count = CASE WHEN $2 THEN 0 ELSE $3 END,
                locked_until = CASE WHEN $2 THEN now() + ($4 || ' minutes')::interval ELSE locked_until END,
                updated_at = now()
          WHERE id = $1`,
        [admin.id, shouldLock, nextCount, String(lockoutMinutes())],
      )
      await writeAuditLocal(client, {
        adminId: admin.id,
        action: shouldLock ? 'admin.locked' : 'admin.login_failed',
        entityId: String(admin.id),
        details: shouldLock
          ? { reason: 'max failed logins reached', lockMinutes: lockoutMinutes() }
          : { reason: 'invalid password' },
        ip,
      })
    })
    throw new HttpError(401, GENERIC_INVALID_CREDENTIALS)
  }

  return withTransaction(async (client) => {
    await client.query(
      `UPDATE admin_users
          SET failed_login_count = 0,
              locked_until = NULL,
              last_login_at = now(),
              updated_at = now()
        WHERE id = $1`,
      [admin.id],
    )

    const session = await insertSession(client, admin.id)
    const accessToken = signAccessToken({
      adminId: admin.id,
      sessionId: session.sessionId,
      username: admin.username,
      role: admin.role,
    })

    await writeAuditLocal(client, {
      adminId: admin.id,
      action: 'admin.login',
      entityId: String(admin.id),
      details: { sessionId: session.sessionId },
      ip,
    })

    return {
      admin: sanitizeAdminRow({ ...admin, last_login_at: new Date() }),
      session: {
        id: session.sessionId,
        expiresAt: session.expiresAt,
        refreshToken: session.refreshToken,
      },
      accessToken,
    }
  })
}

async function findSessionByRefreshToken(client, refreshToken) {
  const result = await client.query(
    `SELECT s.id, s.admin_id, s.expires_at, s.revoked_at,
            a.id AS admin_row_id, a.username, a.email, a.role, a.is_active
       FROM admin_sessions s
       JOIN admin_users a ON a.id = s.admin_id
      WHERE s.refresh_token_hash = $1`,
    [sha256(refreshToken)],
  )
  return result.rows[0] ?? null
}

function assertSessionUsable(sessionRow) {
  if (!sessionRow) return false
  if (sessionRow.revoked_at) return false
  if (new Date(sessionRow.expires_at).getTime() <= Date.now()) return false
  if (!sessionRow.is_active) return false
  return true
}

export async function refreshAdminSession({ refreshToken, ip = null }) {
  if (!refreshToken) {
    throw new HttpError(401, 'Admin session expired.')
  }

  return withTransaction(async (client) => {
    const existing = await findSessionByRefreshToken(client, refreshToken)

    if (!assertSessionUsable(existing)) {
      if (existing && !existing.revoked_at) {
        await client.query(
          `UPDATE admin_sessions SET revoked_at = now(), updated_at = now() WHERE id = $1`,
          [existing.id],
        )
        await writeAuditLocal(client, {
          adminId: existing.admin_id,
          action: 'admin.session_revoked',
          entityId: String(existing.id),
          details: { reason: 'expired refresh token presented' },
          ip,
        })
      }
      throw new HttpError(401, 'Admin session expired.')
    }

    // Rotation: revoke the presented session, then mint a fresh one.
    await client.query(
      `UPDATE admin_sessions SET revoked_at = now(), updated_at = now() WHERE id = $1`,
      [existing.id],
    )

    const session = await insertSession(client, existing.admin_id)
    const accessToken = signAccessToken({
      adminId: existing.admin_id,
      sessionId: session.sessionId,
      username: existing.username,
      role: existing.role,
    })

    await writeAuditLocal(client, {
      adminId: existing.admin_id,
      action: 'admin.session_refreshed',
      entityId: String(session.sessionId),
      details: { replacedSessionId: existing.id },
      ip,
    })

    return {
      admin: {
        id: existing.admin_row_id,
        username: existing.username,
        email: existing.email,
        role: existing.role,
        isActive: existing.is_active,
      },
      session: {
        id: session.sessionId,
        expiresAt: session.expiresAt,
        refreshToken: session.refreshToken,
      },
      accessToken,
    }
  })
}

export async function logoutAdmin({ refreshToken, ip = null }) {
  if (!refreshToken) {
    // Idempotent logout: nothing to revoke.
    return { revoked: false }
  }

  return withTransaction(async (client) => {
    const existing = await findSessionByRefreshToken(client, refreshToken)
    if (!existing || existing.revoked_at) {
      return { revoked: false }
    }

    await client.query(
      `UPDATE admin_sessions SET revoked_at = now(), updated_at = now() WHERE id = $1`,
      [existing.id],
    )
    await writeAuditLocal(client, {
      adminId: existing.admin_id,
      action: 'admin.logout',
      entityId: String(existing.id),
      details: { sessionId: existing.id },
      ip,
    })
    return { revoked: true }
  })
}

/** Session validation used by the authenticate middleware on every request. */
export async function loadActiveSession(sessionId) {
  if (!sessionId) return null
  const result = await query(
    `SELECT s.id AS session_id, s.revoked_at, s.expires_at,
            a.id AS admin_id, a.username, a.role, a.is_active
       FROM admin_sessions s
       JOIN admin_users a ON a.id = s.admin_id
      WHERE s.id = $1`,
    [sessionId],
  )
  const row = result.rows[0]
  if (!row) return null
  if (row.revoked_at) return null
  if (new Date(row.expires_at).getTime() <= Date.now()) return null
  if (!row.is_active) return null
  return {
    sessionId: row.session_id,
    adminId: row.admin_id,
    username: row.username,
    role: row.role,
  }
}

export async function getAdminProfile({ adminId }) {
  const result = await query(
    `SELECT id, username, email, role, is_active, last_login_at
       FROM admin_users WHERE id = $1`,
    [adminId],
  )
  const row = result.rows[0]
  if (!row) throw new HttpError(401, 'Admin session expired.')
  return sanitizeAdminRow(row)
}

export function validateSuperAdminCredentials({ username, email, password }) {
  const errors = []
  if (!username || username.trim().length < 3 || username.trim().length > 60) {
    errors.push('Username must be 3-60 characters.')
  }
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email ?? '')) {
    errors.push('A valid email is required.')
  }
  if (
    !password ||
    password.length < 12 ||
    !/[A-Za-z]/.test(password) ||
    !/[0-9]/.test(password) ||
    !/[^A-Za-z0-9]/.test(password)
  ) {
    errors.push(
      'Password must be at least 12 characters and mix letters, digits and symbols.',
    )
  }
  return errors
}

export async function createSuperAdmin({ username, email, password }) {
  const errors = validateSuperAdminCredentials({ username, email, password })
  if (errors.length > 0) {
    const error = new HttpError(400, errors.join(' '))
    error.errors = errors.map((message) => ({ field: 'bootstrap', message }))
    throw error
  }

  return withTransaction(async (client) => {
    const countResult = await client.query(
      'SELECT COUNT(*)::int AS count FROM admin_users',
    )
    if (countResult.rows[0].count > 0) {
      throw new HttpError(
        409,
        'An administrator already exists. Bootstrap is refused; manage admins with an authenticated admin endpoint instead.',
      )
    }

    const passwordHash = await hashPassword(password)
    const result = await client.query(
      `INSERT INTO admin_users (username, email, password_hash, password_algorithm, role)
       VALUES ($1, $2, $3, 'argon2id', 'super_admin')
       RETURNING id, username, email, role`,
      [username.trim(), email.trim().toLowerCase(), passwordHash],
    )

    const admin = result.rows[0]
    await writeAuditLocal(client, {
      adminId: admin.id,
      action: 'admin.created',
      entityType: 'admin_user',
      entityId: String(admin.id),
      details: { username: admin.username, role: admin.role },
    })

    return admin
  })
}
