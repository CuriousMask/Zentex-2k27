import test, { after } from 'node:test'
import assert from 'node:assert/strict'
import pg from 'pg'
import '../src/config/env.js'
import { closePool, isDatabaseConfigured, query } from '../src/db/pool.js'
import { createRegistration } from '../src/services/registration.service.js'
import {
  getRegistrationDetail,
  listRegistrations,
  setRegistrationStatus,
  validateListFilters,
} from '../src/services/adminRegistrations.service.js'
import { hashPassword } from '../src/services/adminAuth.service.js'
import { authorize } from '../src/middleware/authorize.js'
import adminRouter from '../src/routes/admin.routes.js'
import { HttpError } from '../src/utils/httpError.js'

/**
 * Admin registration management tests (Phase 4C).
 * Runs only against the Neon development branch; every seeded row uses TST
 * prefixes and is removed afterwards.
 */

const CS = 'B.Sc Computer Science'
const CA = 'Computer Applications (BCA / B.Sc CA)'
// Distinct namespace from the registration integration suite (TST%): node:test
// runs files concurrently, so each DB-backed suite must clean only its own rows.
const STUDENT_PREFIX = 'TSA'
// Distinct admin namespace from the 4B auth suite (tst_admin%) because the
// test runner may execute files concurrently against the same branch.
const ADMIN_PREFIX = 'tst_admr'
const TEST_PASSWORD = 'S3curePass!2345'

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

async function cleanupAll() {
  await query(
    `DELETE FROM registrations WHERE student_id IN
       (SELECT id FROM students WHERE register_number LIKE $1)`,
    [`${STUDENT_PREFIX}%`],
  )
  await query(`DELETE FROM students WHERE register_number LIKE $1`, [
    `${STUDENT_PREFIX}%`,
  ])
  await query(
    `DELETE FROM admin_audit_logs WHERE admin_id IN
       (SELECT id FROM admin_users WHERE username LIKE $1)`,
    [`${ADMIN_PREFIX}%`],
  )
  await query(
    `DELETE FROM admin_sessions WHERE admin_id IN
       (SELECT id FROM admin_users WHERE username LIKE $1)`,
    [`${ADMIN_PREFIX}%`],
  )
  await query(`DELETE FROM admin_users WHERE username LIKE $1`, [
    `${ADMIN_PREFIX}%`,
  ])
}

async function withDb(t, fn) {
  if (!dbAvailable) return t.skip('database/branch unavailable')
  await fn()
}

function uniqueRegno(label) {
  const suffix = `${Date.now().toString().slice(-7)}${label}`
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
  return `${STUDENT_PREFIX}${suffix}`.slice(0, 20)
}

function studentFixture(label, overrides = {}) {
  return {
    name: `Admin Test ${label}`,
    regno: uniqueRegno(label),
    department: CS,
    year: 'Second Year',
    phone: '9876543210',
    email: `${label.toLowerCase()}${Date.now()}@npsbasc.edu.in`,
    ...overrides,
  }
}

function squadFixture(seed) {
  return {
    teamName: `Night Ops ${seed}`,
    players: [1, 2, 3, 4].map((n) => ({
      name: `Player ${seed}${n}`,
      inGameName: `IGN${seed}${n}`,
      uid: `${seed}${n}${seed}${n}${seed}`,
    })),
  }
}

async function createTestAdmin(label, role) {
  const username = `${ADMIN_PREFIX}_${Date.now().toString().slice(-7)}${label}`
  const passwordHash = await hashPassword(TEST_PASSWORD)
  const result = await query(
    `INSERT INTO admin_users (username, email, password_hash, password_algorithm, role)
     VALUES ($1, $2, $3, 'argon2id', $4) RETURNING id, username, role`,
    [username, `${username}@zentex.test`, passwordHash, role],
  )
  return result.rows[0]
}

async function seedRegistration(label, overrides = {}) {
  const student = studentFixture(label, overrides.student ?? {})
  const events = overrides.events ?? [
    { id: 'DIGITAL ESCAPE ROOM', team: null },
    { id: 'CAMPUS CLASH', team: squadFixture(label.toUpperCase()) },
  ]
  const created = await createRegistration({ student, events })
  return { student, created, teamName: events[1]?.team?.teamName ?? null }
}

function assertHttpError(error, statusCode, messagePattern) {
  assert.ok(error instanceof HttpError, `expected HttpError, got ${error?.constructor?.name}`)
  assert.equal(error.statusCode, statusCode)
  if (messagePattern) assert.match(error.message, messagePattern)
}

test('list filter validation rejects bad enums and paging values', () => {
  assert.doesNotThrow(() => validateListFilters({}))
  assert.doesNotThrow(() =>
    validateListFilters({ status: 'pending', event: 'campus-clash', page: '2', pageSize: '50' }),
  )
  assert.throws(() => validateListFilters({ status: 'approved' }), /Invalid status/)
  assert.throws(() => validateListFilters({ department: 'Nope' }), /Invalid department/)
  assert.throws(() => validateListFilters({ year: 'Fourth Year' }), /Invalid academic year/)
  assert.throws(() => validateListFilters({ event: 'BAD SLUG!' }), /Invalid event/)
  assert.throws(() => validateListFilters({ page: '0' }), /Invalid page/)
  assert.throws(() => validateListFilters({ pageSize: '1000' }), /Invalid pageSize/)
  assert.throws(() => validateListFilters({ q: 'x'.repeat(101) }), /Invalid search/)
})

test('registration routes exist with read/write role separation', () => {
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
    'GET /auth/me',
    'GET /registrations',
    'GET /registrations/:id',
    'PATCH /registrations/:id/status',
    'POST /auth/login',
    'POST /auth/logout',
    'POST /auth/refresh',
  ])

  const writeGate = authorize('super_admin', 'admin')
  let captured = null
  writeGate({ admin: { role: 'viewer' } }, {}, (error) => {
    captured = error ?? true
  })
  assert.ok(captured instanceof HttpError)
  assert.equal(captured.statusCode, 403)

  captured = null
  writeGate({ admin: { role: 'admin' } }, {}, (error) => {
    captured = error ?? true
  })
  assert.equal(captured, true)

  const readGate = authorize('super_admin', 'admin', 'viewer')
  captured = null
  readGate({ admin: { role: 'viewer' } }, {}, (error) => {
    captured = error ?? true
  })
  assert.equal(captured, true)
})

test('status change validation guards ids, actions and notes', async () => {
  const admin = { id: 1, role: 'admin' }

  await assert.rejects(
    setRegistrationStatus({ registrationId: 'not-a-uuid', action: 'verify', admin }),
    (error) => {
      assertHttpError(error, 400, /Invalid registration id/)
      return true
    },
  )
  await assert.rejects(
    setRegistrationStatus({
      registrationId: '00000000-0000-4000-8000-000000000000',
      action: 'approve',
      admin,
    }),
    (error) => {
      assertHttpError(error, 400, /Invalid action/)
      return true
    },
  )
  await assert.rejects(
    setRegistrationStatus({
      registrationId: '00000000-0000-4000-8000-000000000000',
      action: 'verify',
      note: 'x'.repeat(501),
      admin,
    }),
    (error) => {
      assertHttpError(error, 400, /note/)
      return true
    },
  )
  await assert.rejects(
    setRegistrationStatus({
      registrationId: '00000000-0000-4000-8000-000000000000',
      action: 'verify',
      admin: null,
    }),
    (error) => {
      assertHttpError(error, 403, /insufficient admin role/)
      return true
    },
  )
})

test('database preconditions (development branch only)', async () => {
  try {
    dbAvailable = await ensureDevBranch()
  } catch {
    dbAvailable = false
  }
  assert.ok(true, dbAvailable ? 'admin registration tests will run' : 'skipped')
})

test('listing returns paginated, filtered, sanitized rows', async (t) => {
  await withDb(t, async () => {
    await cleanupAll()
    const seeded = await seedRegistration('list')
    const seededCa = await seedRegistration('listca', {
      student: { department: CA },
      events: [{ id: 'DIGITAL ESCAPE ROOM', team: null }],
    })
    const seededThird = await seedRegistration('listthird', {
      student: { year: 'Third Year' },
      events: [{ id: 'MEMORY BLITZ', team: null }],
    })

    const base = await listRegistrations({ q: seeded.student.regno })
    assert.equal(base.totalCount, 1)
    assert.equal(base.page, 1)
    assert.equal(base.pageSize, 20)
    const row = base.registrations[0]
    assert.equal(row.registrationId, seeded.created.registrationId)
    assert.equal(row.status, 'pending')
    assert.equal(row.student.registerNumber, seeded.student.regno)
    assert.ok(row.events.includes('DIGITAL ESCAPE ROOM'))
    assert.ok(row.events.includes('CAMPUS CLASH'))
    assert.equal(row.participantCount, 6)
    const serialized = JSON.stringify(base)
    assert.equal(serialized.includes('password_hash'), false)
    assert.equal(serialized.includes('refresh'), false)
    assert.equal(serialized.includes('argon2'), false)

    const clashOnly = await listRegistrations({ event: 'campus-clash' })
    const clashIds = clashOnly.registrations.map((r) => r.registrationId)
    assert.ok(clashIds.includes(seeded.created.registrationId))
    assert.equal(clashIds.includes(seededCa.created.registrationId), false)
    assert.equal(clashIds.includes(seededThird.created.registrationId), false)

    const csDept = await listRegistrations({ department: CS, status: 'pending' })
    const csIds = csDept.registrations.map((r) => r.registrationId)
    assert.ok(csIds.includes(seeded.created.registrationId))
    assert.equal(csIds.includes(seededCa.created.registrationId), false)

    const thirdYear = await listRegistrations({ year: 'Third Year' })
    const thirdIds = thirdYear.registrations.map((r) => r.registrationId)
    assert.ok(thirdIds.includes(seededThird.created.registrationId))
    assert.equal(thirdIds.includes(seeded.created.registrationId), false)

    const verifiedOnly = await listRegistrations({ status: 'verified' })
    assert.equal(
      verifiedOnly.registrations.some((r) => r.registrationId === seeded.created.registrationId),
      false,
    )
  })
})

test('pagination math holds across pages', async (t) => {
  await withDb(t, async () => {
    await cleanupAll()
    const seeds = []
    for (const label of ['pg1', 'pg2', 'pg3']) {
      seeds.push(
        await seedRegistration(label, {
          events: [{ id: 'MEMORY BLITZ', team: null }],
        }),
      )
    }

    const pageOne = await listRegistrations({ page: 1, pageSize: 2 })
    assert.equal(pageOne.totalCount, 3)
    assert.equal(pageOne.registrations.length, 2)

    const pageTwo = await listRegistrations({ page: 2, pageSize: 2 })
    assert.equal(pageTwo.registrations.length, 1)

    const beyond = await listRegistrations({ page: 9, pageSize: 2 })
    assert.equal(beyond.registrations.length, 0)
  })
})

test('detail view exposes full student, events and team data only', async (t) => {
  await withDb(t, async () => {
    await cleanupAll()
    const seeded = await seedRegistration('detail')
    const detail = await getRegistrationDetail(seeded.created.registrationId)

    assert.equal(detail.status, 'pending')
    assert.equal(detail.student.registerNumber, seeded.student.regno)
    assert.equal(detail.student.email, seeded.student.email)
    assert.ok(detail.student.phone)

    const codes = detail.events.map((e) => e.code)
    assert.deepEqual(codes.sort(), ['CAMPUS CLASH', 'DIGITAL ESCAPE ROOM'])

    const clash = detail.events.find((e) => e.code === 'CAMPUS CLASH')
    assert.equal(clash.teamName, seeded.teamName)
    assert.equal(clash.status, 'pending')
    const players = clash.members.filter((m) => m.role === 'player')
    assert.equal(players.length, 4)
    assert.ok(players.every((p) => p.inGameName && p.gameUid))

    const der = detail.events.find((e) => e.code === 'DIGITAL ESCAPE ROOM')
    assert.equal(der.teamName, null)
    assert.equal(der.members.filter((m) => m.role === 'leader').length, 1)

    const serialized = JSON.stringify(detail)
    assert.equal(serialized.includes('password_hash'), false)
    assert.equal(serialized.includes('refresh_token'), false)
  })
})

test('detail lookup validates ids and returns 404 for unknown registrations', async (t) => {
  await withDb(t, async () => {
    await assert.rejects(
      getRegistrationDetail('garbage'),
      (error) => {
        assertHttpError(error, 400, /Invalid registration id/)
        return true
      },
    )
    await assert.rejects(
      getRegistrationDetail('00000000-0000-4000-8000-000000000000'),
      (error) => {
        assertHttpError(error, 404, /not found/)
        return true
      },
    )
  })
})

test('verify transitions update all three tables and the audit log atomically', async (t) => {
  await withDb(t, async () => {
    await cleanupAll()
    const admin = await createTestAdmin('verify', 'admin')
    const seeded = await seedRegistration('verify')

    const result = await setRegistrationStatus({
      registrationId: seeded.created.registrationId,
      action: 'verify',
      note: 'Roster confirmed against college list.',
      admin,
      ip: '10.0.0.4',
    })
    assert.equal(result.status, 'verified')
    assert.ok(result.verifiedAt)

    const events = await query(
      `SELECT registration_status FROM registration_events WHERE registration_id = $1`,
      [seeded.created.registrationId],
    )
    assert.equal(events.rows.length, 2)
    assert.ok(events.rows.every((r) => r.registration_status === 'verified'))

    const members = await query(
      `SELECT registration_status FROM registration_members WHERE registration_id = $1`,
      [seeded.created.registrationId],
    )
    assert.ok(members.rows.length >= 6)
    assert.ok(members.rows.every((r) => r.registration_status === 'verified'))

    const row = await query(
      `SELECT status, verification_note, verified_by, verified_at
         FROM registrations WHERE id = $1`,
      [seeded.created.registrationId],
    )
    assert.equal(row.rows[0].status, 'verified')
    assert.equal(row.rows[0].verification_note, 'Roster confirmed against college list.')
    assert.equal(String(row.rows[0].verified_by), String(admin.id))

    const audit = await query(
      `SELECT action, entity_id, details FROM admin_audit_logs
        WHERE admin_id = $1 AND entity_type = 'registration'`,
      [admin.id],
    )
    assert.equal(audit.rows.length, 1)
    assert.equal(audit.rows[0].action, 'registration.verified')
    assert.equal(audit.rows[0].entity_id, seeded.created.registrationId)
    assert.equal(JSON.stringify(audit.rows[0].details).includes('password'), false)

    const listed = await listRegistrations({ status: 'verified' })
    assert.ok(
      listed.registrations.some(
        (r) => r.registrationId === seeded.created.registrationId,
      ),
    )
  })
})

test('reject flow stores the note, mirrors statuses and audits separately', async (t) => {
  await withDb(t, async () => {
    await cleanupAll()
    const admin = await createTestAdmin('reject', 'admin')
    const seeded = await seedRegistration('reject')

    const result = await setRegistrationStatus({
      registrationId: seeded.created.registrationId,
      action: 'reject',
      note: 'Duplicate squad member on another team.',
      admin,
    })
    assert.equal(result.status, 'rejected')

    const statuses = await query(
      `SELECT (SELECT status FROM registrations WHERE id = $1) AS reg_status,
              (SELECT bool_and(re.registration_status = 'rejected') FROM registration_events re
                 WHERE re.registration_id = $1) AS events_ok,
              (SELECT bool_and(m.registration_status = 'rejected') FROM registration_members m
                 WHERE m.registration_id = $1) AS members_ok`,
      [seeded.created.registrationId],
    )
    const s = statuses.rows[0]
    assert.equal(s.reg_status, 'rejected')
    assert.equal(s.events_ok, true)
    assert.equal(s.members_ok, true)

    const audit = await query(
      `SELECT action, details FROM admin_audit_logs
        WHERE admin_id = $1 AND entity_type = 'registration'`,
      [admin.id],
    )
    assert.equal(audit.rows[0].action, 'registration.rejected')
    assert.ok(
      JSON.stringify(audit.rows[0].details).includes('Duplicate squad member'),
    )

    const listed = await listRegistrations({ status: 'rejected' })
    assert.ok(
      listed.registrations.some(
        (r) => r.registrationId === seeded.created.registrationId,
      ),
    )
  })
})

test('repeated and out-of-order transitions are rejected safely', async (t) => {
  await withDb(t, async () => {
    await cleanupAll()
    const admin = await createTestAdmin('repeat', 'admin')
    const verifiedSeed = await seedRegistration('repver')
    const rejectedSeed = await seedRegistration('reprej', {
      events: [{ id: 'MEMORY BLITZ', team: null }],
    })

    await setRegistrationStatus({
      registrationId: verifiedSeed.created.registrationId,
      action: 'verify',
      admin,
    })
    await setRegistrationStatus({
      registrationId: rejectedSeed.created.registrationId,
      action: 'reject',
      admin,
    })

    await assert.rejects(
      setRegistrationStatus({
        registrationId: verifiedSeed.created.registrationId,
        action: 'verify',
        admin,
      }),
      (error) => {
        assertHttpError(error, 409, /already verified/)
        return true
      },
    )
    await assert.rejects(
      setRegistrationStatus({
        registrationId: verifiedSeed.created.registrationId,
        action: 'reject',
        admin,
      }),
      (error) => {
        assertHttpError(error, 409, /already verified/)
        return true
      },
    )
    await assert.rejects(
      setRegistrationStatus({
        registrationId: rejectedSeed.created.registrationId,
        action: 'verify',
        admin,
      }),
      (error) => {
        assertHttpError(error, 409, /already rejected/)
        return true
      },
    )

    await assert.rejects(
      setRegistrationStatus({
        registrationId: '00000000-0000-4000-8000-000000000000',
        action: 'verify',
        admin,
      }),
      (error) => {
        assertHttpError(error, 404, /not found/)
        return true
      },
    )
  })
})

test('database failures inside the management service surface a sanitized 503', async () => {
  const badPool = new pg.Pool({
    connectionString: 'postgresql://user:pass@127.0.0.1:5/nowhere',
    max: 1,
    connectionTimeoutMillis: 400,
    idleTimeoutMillis: 100,
    ssl: false,
  })
  const poolProvider = {
    query: () => badPool.query('SELECT 1'),
    connect: () => badPool.connect(),
  }

  await assert.rejects(
    listRegistrations({}, { poolProvider }),
    (error) => {
      assertHttpError(error, 503, /temporarily unavailable/)
      return true
    },
  )
  await assert.rejects(
    setRegistrationStatus(
      {
        registrationId: '00000000-0000-4000-8000-000000000000',
        action: 'verify',
        admin: { id: 1 },
      },
      { poolProvider },
    ),
    (error) => {
      assertHttpError(error, 503, /temporarily unavailable/)
      return true
    },
  ).finally(async () => {
    await badPool.end()
  })
})

test('suite cleanup leaves zero persisted test rows', async (t) => {
  await withDb(t, async () => {
    await cleanupAll()
    const counts = await query(`
      SELECT
        (SELECT COUNT(*)::int FROM students WHERE register_number LIKE $1) AS students,
        (SELECT COUNT(*)::int FROM registrations r WHERE r.student_id IN
           (SELECT id FROM students WHERE register_number LIKE $1)) AS registrations,
        (SELECT COUNT(*)::int FROM admin_users WHERE username LIKE $2) AS admins,
        (SELECT COUNT(*)::int FROM admin_audit_logs WHERE admin_id IN
           (SELECT id FROM admin_users WHERE username LIKE $2)) AS audits
    `, [`${STUDENT_PREFIX}%`, `${ADMIN_PREFIX}%`])
    const row = counts.rows[0]
    assert.equal(row.students, 0)
    assert.equal(row.registrations, 0)
    assert.equal(row.admins, 0)
    assert.equal(row.audits, 0)
  })
})

after(async () => {
  try {
    if (dbAvailable) await cleanupAll()
  } catch {
    // best-effort; final assertion above already verified zero rows
  } finally {
    await closePool()
  }
})
