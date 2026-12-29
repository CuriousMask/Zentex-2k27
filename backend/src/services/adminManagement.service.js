import { getPool, query } from '../db/pool.js'
import { hashPassword, validateSuperAdminCredentials } from './adminAuth.service.js'
import { writeAudit } from './audit.service.js'
import { HttpError } from '../utils/httpError.js'

/**
 * Administrator management service (Phase 5).
 * Only super_admin callers may invoke any of these functions.
 * Passwords are hashed with Argon2id. Hashes are never returned.
 * All mutations are audited in admin_audit_logs within the same transaction.
 */

const VALID_ROLES = ['super_admin', 'admin', 'viewer']

function mapDbError(error) {
  if (error instanceof HttpError) return error
  if (error?.code === '23505') {
    return new HttpError(409, 'Username or email is already in use by another administrator.')
  }
  console.error('[admin-management] db error', error?.code ?? 'unknown')
  return new HttpError(503, 'Admin management service temporarily unavailable.')
}

function sanitizeAdminRow(row) {
  return {
    id: row.id,
    username: row.username,
    email: row.email,
    role: row.role,
    isActive: row.is_active,
    lastLoginAt: row.last_login_at,
    failedLoginCount: row.failed_login_count,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

async function withTransaction(fn) {
  const pool = getPool()
  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    const result = await fn(client)
    await client.query('COMMIT')
    return result
  } catch (error) {
    try { await client.query('ROLLBACK') } catch { /* ignore */ }
    throw error
  } finally {
    client.release()
  }
}

export async function listAdmins() {
  try {
    const result = await query(
      `SELECT id, username, email, role, is_active, last_login_at,
              failed_login_count, created_at, updated_at
         FROM admin_users
        ORDER BY created_at ASC`,
    )
    return result.rows.map(sanitizeAdminRow)
  } catch (error) {
    throw mapDbError(error)
  }
}

export async function createAdmin({ username, email, password, role, actor }) {
  if (!actor?.id) throw new HttpError(403, 'Super admin authentication required.')

  if (!VALID_ROLES.includes(role)) {
    throw new HttpError(400, `Invalid role. Allowed: ${VALID_ROLES.join(', ')}.`)
  }
  if (role === 'super_admin' && actor.role !== 'super_admin') {
    throw new HttpError(403, 'Only an existing super_admin may create another super_admin.')
  }

  const errors = validateSuperAdminCredentials({ username, email, password })
  if (errors.length > 0) {
    const err = new HttpError(400, errors.join(' '))
    err.errors = errors.map((message) => ({ field: 'credentials', message }))
    throw err
  }

  try {
    return await withTransaction(async (client) => {
      const passwordHash = await hashPassword(password)
      const result = await client.query(
        `INSERT INTO admin_users (username, email, password_hash, password_algorithm, role)
         VALUES ($1, $2, $3, 'argon2id', $4)
         RETURNING id, username, email, role, is_active, last_login_at, failed_login_count, created_at, updated_at`,
        [username.trim(), email.trim().toLowerCase(), passwordHash, role],
      )
      const created = result.rows[0]
      await writeAudit(client, {
        adminId: actor.id,
        action: 'admin.created',
        entityType: 'admin_user',
        entityId: String(created.id),
        details: { username: created.username, role: created.role, createdBy: actor.username },
      })
      return sanitizeAdminRow(created)
    })
  } catch (error) {
    throw mapDbError(error)
  }
}

export async function updateAdminActive({ targetId, isActive, actor }) {
  if (!actor?.id) throw new HttpError(403, 'Super admin authentication required.')
  if (typeof isActive !== 'boolean') {
    throw new HttpError(400, 'isActive must be a boolean.')
  }

  try {
    return await withTransaction(async (client) => {
      // Safety: prevent deactivating the last active super_admin.
      if (!isActive) {
        const superCount = await client.query(
          `SELECT COUNT(*)::int AS count FROM admin_users
            WHERE role = 'super_admin' AND is_active = TRUE AND id <> $1`,
          [targetId],
        )
        const target = await client.query(
          `SELECT role FROM admin_users WHERE id = $1`,
          [targetId],
        )
        if (!target.rows[0]) throw new HttpError(404, 'Administrator not found.')
        if (target.rows[0].role === 'super_admin' && superCount.rows[0].count === 0) {
          throw new HttpError(
            409,
            'Cannot deactivate the last active super_admin. Promote another admin first.',
          )
        }
      }

      const result = await client.query(
        `UPDATE admin_users
            SET is_active = $2, updated_at = now()
          WHERE id = $1
          RETURNING id, username, email, role, is_active, last_login_at, failed_login_count, created_at, updated_at`,
        [targetId, isActive],
      )
      if (result.rows.length === 0) throw new HttpError(404, 'Administrator not found.')

      const updated = result.rows[0]
      await writeAudit(client, {
        adminId: actor.id,
        action: isActive ? 'admin.activated' : 'admin.deactivated',
        entityType: 'admin_user',
        entityId: String(updated.id),
        details: { username: updated.username, changedBy: actor.username },
      })
      return sanitizeAdminRow(updated)
    })
  } catch (error) {
    throw mapDbError(error)
  }
}

export async function updateAdminRole({ targetId, role, actor }) {
  if (!actor?.id) throw new HttpError(403, 'Super admin authentication required.')
  if (!VALID_ROLES.includes(role)) {
    throw new HttpError(400, `Invalid role. Allowed: ${VALID_ROLES.join(', ')}.`)
  }

  try {
    return await withTransaction(async (client) => {
      const target = await client.query(
        `SELECT id, username, role FROM admin_users WHERE id = $1 FOR UPDATE`,
        [targetId],
      )
      if (target.rows.length === 0) throw new HttpError(404, 'Administrator not found.')

      // Safety: cannot demote the last active super_admin.
      if (target.rows[0].role === 'super_admin' && role !== 'super_admin') {
        const remaining = await client.query(
          `SELECT COUNT(*)::int AS count FROM admin_users
            WHERE role = 'super_admin' AND is_active = TRUE AND id <> $1`,
          [targetId],
        )
        if (remaining.rows[0].count === 0) {
          throw new HttpError(
            409,
            'Cannot demote the last active super_admin. Promote another admin to super_admin first.',
          )
        }
      }

      const result = await client.query(
        `UPDATE admin_users
            SET role = $2, updated_at = now()
          WHERE id = $1
          RETURNING id, username, email, role, is_active, last_login_at, failed_login_count, created_at, updated_at`,
        [targetId, role],
      )
      const updated = result.rows[0]
      await writeAudit(client, {
        adminId: actor.id,
        action: 'admin.role_changed',
        entityType: 'admin_user',
        entityId: String(updated.id),
        details: {
          username: updated.username,
          previousRole: target.rows[0].role,
          newRole: updated.role,
          changedBy: actor.username,
        },
      })
      return sanitizeAdminRow(updated)
    })
  } catch (error) {
    throw mapDbError(error)
  }
}
