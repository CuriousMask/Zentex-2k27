import test, { after } from 'node:test'
import assert from 'node:assert/strict'
import jwt from 'jsonwebtoken'
import '../src/config/env.js'
import { closePool, isDatabaseConfigured, query } from '../src/db/pool.js'
import {
  createSuperAdmin,
  getAdminProfile,
  hashPassword,
  loadActiveSession,
  loginAdmin,
  logoutAdmin,
  refreshAdminSession,
  signAccessToken,
  verifyAccessToken,
} from '../src/services/adminAuth.service.js'
import { requireAdminAuth } from '../src/middleware/authenticate.js'
import { authorize } from '../src/middleware/authorize.js'
import { createRateLimiter } from '../src/middleware/rateLimit.js'
import adminRouter from '../src/routes/admin.routes.js'
import zentexRouter from '../src/routes/zentex.routes.js'
import { HttpError } from '../src/utils/httpError.js'

/**
 * Admin authentication tests (Phase 4B).
 * DB-backed tests run only against the Neon DEVELOPMENT branch and use
 * tst_admin*-prefixed accounts that are deleted afterwards; the super-admin
 * bootstrap positive path relies on the currently-empty admin_users table.
 */

const TEST_PASSWORD = 'S3curePass!2345'
const TEST_PREFIX = 'tst_admin'

let dbAvailable = false

async function ensureDevBranch() {
  if (!isDatabaseConfigured()) return false
  const { rows } = await query(
    `SELECT current_setting('neon.branch_id', true) AS branch_id`,
  )
  const branchId = rows[0]?.branch_id ?? ''
  const expected = process.env.NEON_BRANCH_ID ?? ''
  return Boolean(branchId) && (!expected || branchId === expected)
}

async function cleanupTestAdmins() {
  // Sweep BOTH backend admin test namespaces so leftovers from an aborted
  // prior run of a different suite cannot break bootstrap/guard assertions.
  const patterns = ['tst_admin%', 'tst_admr%']
  const adminFilter =
    '(username LIKE $1 OR username LIKE $2)'
  await query(
    `DELETE FROM admin_audit_logs WHERE admin_id IN
       (SELECT id FROM admin_users WHERE ${adminFilter})`,
    patterns,
  )
  await query(
    `DELETE FROM admin_sessions WHERE admin_id IN
       (SELECT id FROM admin_users WHERE ${adminFilter})`,
    patterns,
  )
  await query(`DELETE FROM admin_users WHERE ${adminFilter}`, patterns)
}

async function withDb(t, fn) {
  if (!dbAvailable) return t.skip('database/branch unavailable')
  await fn()
}

async function createTestAdmin(label, overrides = {}) {
  const username = `${TEST_PREFIX}_${Date.now().toString().slice(-7)}${label}`
  const passwordHash = await hashPassword(TEST_PASSWORD)
  const result = await query(
    `INSERT INTO admin_users (username, email, password_hash, password_algorithm, role)
     VALUES ($1, $2, $3, 'argon2id', $4)
     RETURNING id, username, email, role`,
    [
      username,
      `${username}@zentex.test`,
      passwordHash,
      overrides.role ?? 'admin',
    ],
  )
  const row = result.rows[0]
  return { id: row.id, username: row.username, email: row.email, role: row.role }
}

async function fetchAdminRow(username) {
  const { rows } = await query(
    `SELECT id, failed_login_count, locked_until, last_login_at, password_hash
       FROM admin_users WHERE username = $1`,
    [username],
  )
  return rows[0] ?? null
}

async function auditActionsFor(adminId) {
  const { rows } = await query(
    `SELECT action FROM admin_audit_logs WHERE admin_id = $1 ORDER BY id`,
    [adminId],
  )
  return rows.map((row) => row.action)
}

function assertHttpError(error, statusCode, messagePattern) {
  assert.ok(error instanceof HttpError, `expected HttpError, got ${error?.constructor?.name}`)
  assert.equal(error.statusCode, statusCode)
  if (messagePattern) assert.match(error.message, messagePattern)
}

async function invokeMiddleware(middleware, req) {
  let captured = null
  await middleware(req, {}, (error) => {
    captured = error ?? true
  })
  return captured
}

test('argon2id password hashing and verification round-trip', async () => {
  const hash = await hashPassword(TEST_PASSWORD)
  assert.match(hash, /^\$argon2id\$/)
  assert.equal(await import('argon2').then((a) => a.verify(hash, TEST_PASSWORD)), true)
  assert.equal(
    await import('argon2').then((a) => a.verify(hash, `${TEST_PASSWORD}x`)),
    false,
  )
})

test('access tokens sign, verify, expire and reject foreign secrets', async () => {
  const payload = { adminId: 1, sessionId: 'session-1', username: 'u', role: 'admin' }
  const token = signAccessToken(payload)
  const decoded = verifyAccessToken(token)
  assert.equal(decoded.sub, '1')
  assert.equal(decoded.sid, 'session-1')
  assert.equal(decoded.role, 'admin')

  const expired = jwt.sign(
    { sub: '1', sid: 'session-1', exp: Math.floor(Date.now() / 1000) - 60 },
    process.env.ADMIN_JWT_SECRET,
  )
  assert.equal(verifyAccessToken(expired), null)

  const forged = jwt.sign({ sub: '1', sid: 'session-1' }, 'wrong-secret-value')
  assert.equal(verifyAccessToken(forged), null)
})

test('authenticate middleware rejects missing or malformed bearer tokens', async () => {
  const missing = await invokeMiddleware(requireAdminAuth, { headers: {} })
  assert.ok(missing instanceof HttpError)
  assert.equal(missing.statusCode, 401)

  const garbage = await invokeMiddleware(requireAdminAuth, {
    headers: { authorization: 'Bearer not-a-real-token' },
  })
  assert.ok(garbage instanceof HttpError)
  assert.equal(garbage.statusCode, 401)
})

test('authorize middleware enforces role membership', () => {
  const superOnly = authorize('super_admin')

  let captured = null
  superOnly({ admin: { role: 'viewer' } }, {}, (error) => {
    captured = error ?? true
  })
  assert.ok(captured instanceof HttpError)
  assert.equal(captured.statusCode, 403)

  captured = null
  superOnly({ admin: { role: 'super_admin' } }, {}, (error) => {
    captured = error ?? true
  })
  assert.equal(captured, true)

  captured = null
  authorize('admin', 'viewer')({ admin: { role: 'admin' } }, {}, (error) => {
    captured = error ?? true
  })
  assert.equal(captured, true)

  captured = null
  authorize('viewer')({ headers: {} }, {}, (error) => {
    captured = error ?? true
  })
  assert.ok(captured instanceof HttpError)
  assert.equal(captured.statusCode, 401)

  assert.throws(() => authorize(), /at least one role/)
})

test('login rate limiter keys by ip plus identifier and returns 429 past the cap', async () => {
  const limiter = createRateLimiter({
    windowMs: 60_000,
    maxRequests: 2,
    name: 'test-login-limiter',
    keyFn: (req) => `${req.ip}|${String(req.body?.username ?? '').toLowerCase()}`,
  })

  const outcomes = []
  for (let i = 0; i < 3; i += 1) {
    outcomes.push(
      await invokeMiddleware(limiter, {
        ip: '10.9.9.9',
        body: { username: 'TST_Rate_User' },
      }),
    )
  }
  assert.equal(outcomes[0], true)
  assert.equal(outcomes[1], true)
  assert.ok(outcomes[2] instanceof HttpError)
  assert.equal(outcomes[2].statusCode, 429)

  // Different identifier: separate bucket, unaffected.
  const other = await invokeMiddleware(limiter, {
    ip: '10.9.9.9',
    body: { username: 'another-user' },
  })
  assert.equal(other, true)
})

test('admin router exposes only the four auth endpoints and no signup route', () => {
  const routes = []
  for (const layer of adminRouter.stack) {
    if (layer.route) {
      for (const method of Object.keys(layer.route.methods)) {
        routes.push(`${method.toUpperCase()} ${layer.route.path}`)
      }
    }
  }
  routes.sort()
  assert.deepEqual(routes, [
    'GET /admins',
    'GET /auth/me',
    'GET /export/pending-count',
    'GET /export/registrations',
    'GET /registrations',
    'GET /registrations/:id',
    'PATCH /admins/:id/role',
    'PATCH /admins/:id/status',
    'PATCH /registrations/:id/status',
    'POST /admins',
    'POST /auth/login',
    'POST /auth/logout',
    'POST /auth/refresh',
    'POST /export/reconcile',
  ])
  assert.equal(routes.some((r) => /signup|register|users/i.test(r)), false)

  const studentRoutes = zentexRouter.stack
    .filter((layer) => layer.route)
    .map((layer) => layer.route.path)
  assert.ok(studentRoutes.includes('/register'))
  assert.ok(studentRoutes.includes('/events'))
  assert.ok(studentRoutes.includes('/registrations/:id'))
})

test('database preconditions (development branch only)', async () => {
  try {
    dbAvailable = await ensureDevBranch()
  } catch {
    dbAvailable = false
  }
  assert.ok(true, dbAvailable ? 'admin tests will run' : 'admin DB tests skipped')
})

test('super-admin bootstrap creates exactly one super_admin then refuses repeats', async (t) => {
  await withDb(t, async () => {
    await cleanupTestAdmins()

    // The positive path can only run while NO administrator exists at all.
    // A real (non-test) admin may legitimately exist on the development
    // branch; in that case only the refusal branch is asserted below.
    const { rows: countRows } = await query(
      'SELECT COUNT(*)::int AS count FROM admin_users',
    )
    const totalAdmins = countRows[0].count

    if (totalAdmins === 0) {
      const admin = await createSuperAdmin({
        username: `${TEST_PREFIX}_bootstrap`,
        email: `${TEST_PREFIX}_bootstrap@zentex.test`,
        password: `${TEST_PASSWORD}#boot`,
      })
      assert.equal(admin.role, 'super_admin')

      const row = await fetchAdminRow(admin.username)
      assert.match(row.password_hash, /^\$argon2id\$/)
      const actions = await auditActionsFor(admin.id)
      assert.ok(actions.includes('admin.created'))

      await assert.rejects(
        createSuperAdmin({
          username: `${TEST_PREFIX}_second`,
          email: `${TEST_PREFIX}_second@zentex.test`,
          password: `${TEST_PASSWORD}#boot`,
        }),
        (error) => {
          assertHttpError(error, 409, /already exists/)
          return true
        },
      )

      await assert.rejects(
        createSuperAdmin({
          username: `${TEST_PREFIX}_weak`,
          email: `${TEST_PREFIX}_weak@zentex.test`,
          password: 'short',
        }),
        (error) => {
          assertHttpError(error, 400, /Password must be/)
          return true
        },
      )

      await cleanupTestAdmins()
      const { rows: afterRows } = await query(
        'SELECT COUNT(*)::int AS count FROM admin_users',
      )
      assert.equal(afterRows[0].count, 0)
      return
    }

    // Real admin present: the guard must still refuse a second bootstrap.
    assert.ok(totalAdmins >= 1)
    await assert.rejects(
      createSuperAdmin({
        username: `${TEST_PREFIX}_bootstrap`,
        email: `${TEST_PREFIX}_bootstrap@zentex.test`,
        password: `${TEST_PASSWORD}#boot`,
      }),
      (error) => {
        assertHttpError(error, 409, /already exists/)
        return true
      },
    )
    const { rows: stillRows } = await query(
      `SELECT COUNT(*)::int AS count FROM admin_users
        WHERE username LIKE $1 OR username LIKE $2`,
      ['tst_admin%', 'tst_admr%'],
    )
    assert.equal(stillRows[0].count, 0)
  })
})

test('successful login returns tokens, resets counters and writes audit', async (t) => {
  await withDb(t, async () => {
    await cleanupTestAdmins()
    const admin = await createTestAdmin('login')

    const result = await loginAdmin({
      identifier: admin.username,
      password: TEST_PASSWORD,
      ip: '10.0.0.1',
    })

    assert.ok(result.accessToken)
    assert.ok(result.session.refreshToken)
    assert.match(result.session.refreshToken, /^[\w-]+$/)
    assert.equal('passwordHash' in result.admin, false)
    assert.equal('password_hash' in result.admin, false)
    assert.equal(result.admin.username, admin.username)

    const decoded = verifyAccessToken(result.accessToken)
    assert.equal(String(decoded.sub), String(admin.id))
    assert.equal(decoded.sid, result.session.id)

    const row = await fetchAdminRow(admin.username)
    assert.equal(row.failed_login_count, 0)
    assert.ok(row.last_login_at)

    const actions = await auditActionsFor(admin.id)
    assert.ok(actions.includes('admin.login'))

    const session = await loadActiveSession(result.session.id)
    assert.ok(session)
    assert.equal(String(session.adminId), String(admin.id))
  })
})

test('invalid password is generic, counted and audited; success resets the counter', async (t) => {
  await withDb(t, async () => {
    const admin = await createTestAdmin('badpw')

    await assert.rejects(
      loginAdmin({ identifier: admin.username, password: 'WrongPassword!1' }),
      (error) => {
        assertHttpError(error, 401, /^Invalid username or password\.$/)
        return true
      },
    )

    let row = await fetchAdminRow(admin.username)
    assert.equal(row.failed_login_count, 1)

    const actions = await auditActionsFor(admin.id)
    assert.ok(actions.includes('admin.login_failed'))
    assert.equal(actions.includes('admin.login'), false)

    await loginAdmin({ identifier: admin.username, password: TEST_PASSWORD })
    row = await fetchAdminRow(admin.username)
    assert.equal(row.failed_login_count, 0)
  })
})

test('unknown identifier returns the same generic message (no user enumeration)', async (t) => {
  await withDb(t, async () => {
    await assert.rejects(
      loginAdmin({ identifier: 'no_such_admin_user', password: TEST_PASSWORD }),
      (error) => {
        assertHttpError(error, 401, /^Invalid username or password\.$/)
        return true
      },
    )
  })
})

test('repeated failures lock the account and block even the correct password', async (t) => {
  await withDb(t, async () => {
    const admin = await createTestAdmin('lock')
    const maxAttempts = Number.parseInt(process.env.ADMIN_MAX_FAILED_LOGINS ?? '5', 10)

    // Every failing attempt up to and including the threshold returns the
    // generic 401; the attempt that reaches the threshold also arms the lock.
    for (let i = 0; i < maxAttempts; i += 1) {
      await assert.rejects(
        loginAdmin({ identifier: admin.username, password: 'WrongPassword!1' }),
        (error) => {
          assertHttpError(error, 401, /^Invalid username or password\.$/)
          return true
        },
      )
    }

    const row = await fetchAdminRow(admin.username)
    assert.ok(row.locked_until, 'lockout timestamp must be set')
    assert.equal(row.failed_login_count, 0, 'counter resets once the lock is applied')

    const actions = await auditActionsFor(admin.id)
    assert.ok(actions.includes('admin.locked'))

    await assert.rejects(
      loginAdmin({ identifier: admin.username, password: TEST_PASSWORD }),
      (error) => {
        assertHttpError(error, 423, /locked/)
        return true
      },
    )

    // Unlock for cleanup determinism.
    await query(
      `UPDATE admin_users SET locked_until = NULL, failed_login_count = 0 WHERE id = $1`,
      [admin.id],
    )
  })
})

test('refresh rotates sessions; old tokens die immediately', async (t) => {
  await withDb(t, async () => {
    const admin = await createTestAdmin('refresh')
    const first = await loginAdmin({ identifier: admin.username, password: TEST_PASSWORD })

    const rotated = await refreshAdminSession({
      refreshToken: first.session.refreshToken,
      ip: '10.0.0.2',
    })
    assert.notEqual(rotated.session.refreshToken, first.session.refreshToken)
    assert.notEqual(rotated.session.id, first.session.id)

    const decodedOld = verifyAccessToken(first.accessToken)
    assert.equal(await loadActiveSession(decodedOld.sid), null)

    const decodedNew = verifyAccessToken(rotated.accessToken)
    const live = await loadActiveSession(decodedNew.sid)
    assert.ok(live)

    await assert.rejects(
      refreshAdminSession({ refreshToken: first.session.refreshToken }),
      (error) => {
        assertHttpError(error, 401, /Admin session expired/)
        return true
      },
    )

    // The rotated token stays valid until spent; consume it once, then its
    // reuse must be rejected exactly like the first token.
    const second = await refreshAdminSession({
      refreshToken: rotated.session.refreshToken,
    })
    assert.ok(second.accessToken)
    await assert.rejects(
      refreshAdminSession({ refreshToken: rotated.session.refreshToken }),
      (error) => {
        assertHttpError(error, 401, /Admin session expired/)
        return true
      },
    )
    await assert.rejects(
      refreshAdminSession({ refreshToken: 'totally-unknown-token-value' }),
      (error) => {
        assertHttpError(error, 401, /Admin session expired/)
        return true
      },
    )

    const actions = await auditActionsFor(admin.id)
    assert.ok(actions.includes('admin.session_refreshed'))
  })
})

test('logout revokes the session and rejects further authenticated access', async (t) => {
  await withDb(t, async () => {
    const admin = await createTestAdmin('logout')
    const session = await loginAdmin({ identifier: admin.username, password: TEST_PASSWORD })

    const accessToken = session.accessToken

    const authed = await invokeMiddleware(requireAdminAuth, {
      headers: { authorization: `Bearer ${accessToken}` },
    })
    assert.equal(authed, true)

    const result = await logoutAdmin({
      refreshToken: session.session.refreshToken,
      ip: '10.0.0.3',
    })
    assert.equal(result.revoked, true)

    const repeat = await logoutAdmin({
      refreshToken: session.session.refreshToken,
    })
    assert.equal(repeat.revoked, false)

    const rejected = await invokeMiddleware(requireAdminAuth, {
      headers: { authorization: `Bearer ${accessToken}` },
    })
    assert.ok(rejected instanceof HttpError)
    assert.equal(rejected.statusCode, 401)

    const actions = await auditActionsFor(admin.id)
    assert.ok(actions.includes('admin.logout'))
  })
})

test('admin profile endpoint data never includes hash material', async (t) => {
  await withDb(t, async () => {
    const admin = await createTestAdmin('profile')
    const profile = await getAdminProfile({ adminId: admin.id })
    assert.deepEqual(
      Object.keys(profile).sort(),
      ['email', 'id', 'isActive', 'lastLoginAt', 'role', 'username'],
    )
    assert.equal(JSON.stringify(profile).includes('argon2'), false)
  })
})

after(async () => {
  try {
    if (dbAvailable) await cleanupTestAdmins()
  } catch {
    // best-effort; tests already assert cleanup where it matters
  } finally {
    await closePool()
  }
})
