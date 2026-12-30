import test, { after } from 'node:test'
import assert from 'node:assert/strict'
import pg from 'pg'
import '../src/config/env.js'
import { closePool, getPool, isDatabaseConfigured, query } from '../src/db/pool.js'
import { createRegistration, getRegistrationById } from '../src/services/registration.service.js'
import { HttpError } from '../src/utils/httpError.js'

/**
 * Integration tests against the Neon DEVELOPMENT branch only.
 * - The suite verifies the connected branch id before doing anything.
 * - Every inserted row uses a TST-prefixed register number and is deleted
 *   afterwards (registrations cascade), so no fake data persists.
 */

const CS = 'B.Sc Computer Science'
const TEST_REGNO_PREFIX = 'TST'

let dbAvailable = false

async function ensureDevBranch() {
  if (!isDatabaseConfigured()) return false
  // Retry the identity read: a transient Neon pool timeout must skip the
  // suite, not fail it spuriously.
  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      const { rows } = await query(
        `SELECT current_setting('neon.branch_id', true) AS branch_id`,
      )
      const branchId = rows[0]?.branch_id ?? ''
      const expected = process.env.NEON_BRANCH_ID ?? ''
      if (expected && branchId !== expected) return false
      return Boolean(branchId)
    } catch {
      if (attempt === 2) return false
      await new Promise((resolve) => setTimeout(resolve, 1200 * (attempt + 1)))
    }
  }
  return false
}

test('database preconditions (development branch only)', async () => {
  try {
    dbAvailable = await ensureDevBranch()
  } catch {
    dbAvailable = false
  }
  assert.ok(
    true,
    dbAvailable
      ? 'Integration tests will run against the development branch.'
      : 'Integration tests skipped: DATABASE_URL missing or branch mismatch.',
  )
})

async function cleanupTestRows() {
  // Sweep both backend test-student namespaces (own TST% plus TSA%) so
  // leftovers from an aborted prior suite cannot break duplicate-count tests.
  const patterns = ['TST%', 'TSA%']
  const direct = '(register_number LIKE $1 OR register_number LIKE $2)'
  const joined =
    '(s.register_number LIKE $1 OR s.register_number LIKE $2)'
  await query(
    `DELETE FROM registrations WHERE student_id IN
       (SELECT id FROM students WHERE ${direct})`,
    patterns,
  )
  await query(`DELETE FROM students WHERE ${direct}`, patterns)
}

function uniqueRegno(label) {
  const suffix = `${Date.now().toString().slice(-7)}${label}`.toUpperCase().replace(/[^A-Z0-9]/g, '')
  return `${TEST_REGNO_PREFIX}${suffix}`.slice(0, 20)
}

function studentFixture(label, overrides = {}) {
  return {
    name: `Integration ${label}`,
    regno: uniqueRegno(label),
    department: CS,
    year: 'Second Year',
    phone: '9876543210',
    email: `${label.toLowerCase()}${Date.now()}@npsbasc.edu.in`,
    ...overrides,
  }
}

function squadFixture(uidSeed) {
  return {
    teamName: `Squad ${uidSeed}`,
    players: [1, 2, 3, 4].map((n) => ({
      name: `Player ${uidSeed}-${n}`,
      inGameName: `IGN${uidSeed}${n}`,
      uid: `${uidSeed}${n}`.padEnd(9, uidSeed).slice(0, 12),
    })),
  }
}

function memberFixture(label) {
  return {
    name: `Member ${label}`,
    regno: uniqueRegno(`M${label}`),
    department: CS,
    year: 'Second Year',
    phone: '9000000001',
  }
}

const DER_ENTRY = { id: 'DIGITAL ESCAPE ROOM', team: null }
const CLASH_ENTRY = (team) => ({ id: 'CAMPUS CLASH', team })
const CODECRAFT_ENTRY = (team) => ({ id: 'CODECRAFT', team })
const NEWSNOVA_ENTRY = (team) => ({ id: 'NEWSNOVA', team })

function assertHttpError(error, statusCode, messagePattern) {
  assert.ok(error instanceof HttpError, `expected HttpError, got ${error?.constructor?.name}`)
  assert.equal(error.statusCode, statusCode)
  if (messagePattern) assert.match(error.message, messagePattern)
}

async function withDb(t, fn) {
  if (!dbAvailable) return t.skip('database/branch unavailable')
  await fn()
}

test('valid submission commits atomically and returns registration id + pending status', async (t) => {
  await withDb(t, async () => {
    await cleanupTestRows()
    const student = studentFixture('valid')

    const result = await createRegistration({
      student,
      events: [DER_ENTRY, CLASH_ENTRY(squadFixture('A'))],
    })

    assert.deepEqual(Object.keys(result).sort(), ['registrationId', 'status'])
    assert.equal(result.status, 'pending')
    assert.match(result.registrationId, /^[0-9a-f-]{36}$/)

    const stored = await getRegistrationById(result.registrationId)
    assert.equal(stored.status, 'pending')
    assert.equal(stored.totalFee, 130)
    assert.equal(stored.events.length, 2)

    const regRows = await query(
      `SELECT status, categories::jsonb, total_fee FROM registrations WHERE id = $1`,
      [result.registrationId],
    )
    assert.equal(regRows.rows[0].status, 'pending')
    assert.equal(regRows.rows[0].total_fee, 130)

    const eventRows = await query(
      `SELECT re.registration_status, e.code
         FROM registration_events re JOIN events e ON e.id = re.event_id
        WHERE re.registration_id = $1 ORDER BY e.id`,
      [result.registrationId],
    )
    assert.equal(eventRows.rows.length, 2)
    assert.ok(eventRows.rows.every((row) => row.registration_status === 'pending'))

    const memberRows = await query(
      `SELECT role, register_number, game_uid, registration_status
         FROM registration_members WHERE registration_id = $1 ORDER BY role, id`,
      [result.registrationId],
    )
    // DER leader + Campus Clash leader + 4 players
    assert.equal(memberRows.rows.length, 6)
    assert.equal(memberRows.rows.filter((r) => r.role === 'leader').length, 2)
    assert.equal(memberRows.rows.filter((r) => r.role === 'player').length, 4)
    assert.ok(memberRows.rows.filter((r) => r.role === 'player').every((r) => r.game_uid))
    assert.ok(memberRows.rows.every((r) => r.registration_status === 'pending'))
  })
})

test('missing required fields surface a 400 with structured field errors', async (t) => {
  await withDb(t, async () => {
    await assert.rejects(
      createRegistration({
        student: studentFixture('missing', { phone: '123' }),
        events: [DER_ENTRY],
      }),
      (error) => {
        assertHttpError(error, 400, /validation failed/i)
        assert.ok(Array.isArray(error.errors))
        assert.ok(error.errors.some((e) => e.field === 'student.phone'))
        return true
      },
    )
  })
})

test('invalid eligibility is rejected server-side (campus clash department, DER department)', async (t) => {
  await withDb(t, async () => {
    await assert.rejects(
      createRegistration({
        student: studentFixture('clashdept', { department: 'B.Com' }),
        events: [CLASH_ENTRY(squadFixture('B'))],
      }),
      (error) => {
        assertHttpError(error, 400, /validation failed/)
        assert.ok(
          error.errors.some((e) => e.field === 'events.CAMPUS CLASH.eligibility'),
        )
        return true
      },
    )

    await assert.rejects(
      createRegistration({
        student: studentFixture('derdept', { department: 'B.Com' }),
        events: [DER_ENTRY],
      }),
      (error) => {
        assertHttpError(error, 400, /validation failed/)
        assert.ok(
          error.errors.some(
            (e) => e.field === 'events.DIGITAL ESCAPE ROOM.eligibility',
          ),
        )
        return true
      },
    )
  })
})

test('invalid campus clash team data is rejected (count, duplicates, missing uid)', async (t) => {
  await withDb(t, async () => {
    const student = studentFixture('teambad')
    const threePlayers = squadFixture('C')
    threePlayers.players = threePlayers.players.slice(0, 3)
    await assert.rejects(
      createRegistration({ student, events: [CLASH_ENTRY(threePlayers)] }),
      (error) => {
        assertHttpError(error, 400, /validation failed/)
        assert.ok(error.errors.some((e) => /exactly 4 players/.test(e.message)))
        return true
      },
    )

    const dupUid = squadFixture('D')
    dupUid.players[2].uid = dupUid.players[0].uid
    await assert.rejects(
      createRegistration({ student, events: [CLASH_ENTRY(dupUid)] }),
      (error) => {
        assertHttpError(error, 400, /validation failed/)
        assert.ok(error.errors.some((e) => /Duplicate UID/.test(e.message)))
        return true
      },
    )

    const missingUid = squadFixture('E')
    missingUid.players[1].uid = ''
    await assert.rejects(
      createRegistration({ student, events: [CLASH_ENTRY(missingUid)] }),
      (error) => {
        assertHttpError(error, 400, /validation failed/)
        assert.ok(
          error.errors.some((e) =>
            e.field === 'events.CAMPUS CLASH.team.players[1].uid',
          ),
        )
        return true
      },
    )
  })
})

test('duplicate active registration for the same event is blocked by the database (409)', async (t) => {
  await withDb(t, async () => {
    await cleanupTestRows()
    const student = studentFixture('dup')
    await createRegistration({ student, events: [DER_ENTRY] })

    await assert.rejects(
      createRegistration({ student, events: [DER_ENTRY] }),
      (error) => {
        assertHttpError(error, 409, /Duplicate active registration/)
        return true
      },
    )

    const counts = await query(
      `SELECT (SELECT COUNT(*) FROM registrations WHERE student_id IN
                 (SELECT id FROM students WHERE register_number LIKE $1)) AS registrations,
              (SELECT COUNT(*) FROM registration_events re JOIN registrations r ON r.id = re.registration_id
                 WHERE r.student_id IN (SELECT id FROM students WHERE register_number LIKE $1)) AS event_rows`,
      [`${TEST_REGNO_PREFIX}%`],
    )
    assert.equal(Number(counts.rows[0].registrations), 1)
    assert.equal(Number(counts.rows[0].event_rows), 1)
  })
})

test('concurrent duplicate submissions resolve to exactly one committed registration', async (t) => {
  await withDb(t, async () => {
    await cleanupTestRows()
    const student = studentFixture('race')
    const payload = {
      student,
      events: [CODECRAFT_ENTRY({ teamName: 'Race Team', members: [memberFixture('race')] })],
    }

    const outcomes = await Promise.allSettled([
      createRegistration(payload),
      createRegistration({ ...payload }),
    ])

    const fulfilled = outcomes.filter((o) => o.status === 'fulfilled')
    const rejected = outcomes.filter((o) => o.status === 'rejected')
    assert.equal(fulfilled.length, 1)
    assert.equal(rejected.length, 1)
    assertHttpError(rejected[0].reason, 409, /Duplicate active registration/)
  })
})

test('a teammate register number cannot be reused by another active registration for the same event', async (t) => {
  await withDb(t, async () => {
    await cleanupTestRows()
    const member = memberFixture('shared')
    const first = await createRegistration({
      student: studentFixture('ownera'),
      events: [NEWSNOVA_ENTRY({ teamName: 'Crew One', members: [{ ...member }] })],
    })
    assert.equal(first.status, 'pending')

    await assert.rejects(
      createRegistration({
        student: studentFixture('ownerb'),
        events: [NEWSNOVA_ENTRY({ teamName: 'Crew Two', members: [{ ...member }] })],
      }),
      (error) => {
        assertHttpError(error, 409, /Duplicate active registration/)
        return true
      },
    )
  })
})

test('a player UID cannot join a second active campus clash team', async (t) => {
  await withDb(t, async () => {
    await cleanupTestRows()
    const baseSquad = squadFixture('F')
    await createRegistration({
      student: studentFixture('uida'),
      events: [CLASH_ENTRY(baseSquad)],
    })

    const reused = squadFixture('G')
    reused.players[1].uid = baseSquad.players[1].uid
    await assert.rejects(
      createRegistration({
        student: studentFixture('uidb'),
        events: [CLASH_ENTRY(reused)],
      }),
      (error) => {
        assertHttpError(error, 409, /player UIDs|Duplicate active registration/)
        return true
      },
    )
  })
})

test('re-registration is allowed after rejection while history is retained', async (t) => {
  await withDb(t, async () => {
    await cleanupTestRows()
    const student = studentFixture('rej')
    const first = await createRegistration({ student, events: [DER_ENTRY] })

    await query(
      `UPDATE registrations SET status = 'rejected' WHERE id = $1`,
      [first.registrationId],
    )
    await query(
      `UPDATE registration_events SET registration_status = 'rejected' WHERE registration_id = $1`,
      [first.registrationId],
    )
    await query(
      `UPDATE registration_members SET registration_status = 'rejected' WHERE registration_id = $1`,
      [first.registrationId],
    )

    const second = await createRegistration({ student, events: [DER_ENTRY] })
    assert.equal(second.status, 'pending')
    assert.notEqual(second.registrationId, first.registrationId)

    const retained = await getRegistrationById(first.registrationId)
    assert.equal(retained.status, 'rejected')

    const history = await query(
      `SELECT COUNT(*)::int AS count FROM registrations WHERE id = ANY($1::uuid[])`,
      [[first.registrationId, second.registrationId]],
    )
    assert.equal(history.rows[0].count, 2)
  })
})

test('database failures surface a sanitized 503 without leaking internals', async (t) => {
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
    createRegistration(
      {
        student: studentFixture('dbfail'),
        events: [DER_ENTRY],
      },
      { poolProvider },
    ),
    (error) => {
      assertHttpError(error, 503, /temporarily unavailable/)
      assert.ok(!JSON.stringify(error.message).includes('127.0.0.1'))
      assert.ok(!JSON.stringify(error.message).includes('SELECT'))
      return true
    },
  ).finally(async () => {
    await badPool.end()
  })
})

test('status lookup returns 404 for unknown registration ids', async (t) => {
  await withDb(t, async () => {
    await assert.rejects(
      getRegistrationById('00000000-0000-4000-8000-000000000000'),
      (error) => {
        assertHttpError(error, 404, /not found/)
        return true
      },
    )
  })
})

test('database digital escape room eligibility excludes CS-AI and rejects such students', async (t) => {
  await withDb(t, async () => {
    const { rows } = await query(
      `SELECT eligible_departments, eligible_years, eligible_years_by_department
         FROM events WHERE slug = 'digital-escape-room'`,
    )
    assert.equal(rows.length, 1)
    assert.deepEqual(rows[0].eligible_departments, [
      'B.Sc Computer Science',
      'Computer Applications (BCA / B.Sc CA)',
    ])
    assert.deepEqual(rows[0].eligible_years, ['First Year', 'Second Year', 'Third Year'])
    assert.deepEqual(rows[0].eligible_years_by_department, {})

    await assert.rejects(
      createRegistration({
        student: studentFixture('derai', { department: 'B.Sc Computer Science with AI' }),
        events: [DER_ENTRY],
      }),
      (error) => {
        assertHttpError(error, 400, /validation failed/)
        assert.ok(
          error.errors.some(
            (e) => e.field === 'events.DIGITAL ESCAPE ROOM.eligibility',
          ),
        )
        return true
      },
    )

    const accepted = await createRegistration({
      student: studentFixture('derca', { department: 'Computer Applications (BCA / B.Sc CA)' }),
      events: [DER_ENTRY],
    })
    assert.equal(accepted.status, 'pending')
  })
})

test('suite cleanup leaves zero persisted test rows', async (t) => {
  await withDb(t, async () => {
    await cleanupTestRows()
    const counts = await query(`
      SELECT
        (SELECT COUNT(*)::int FROM students WHERE register_number LIKE $1) AS students,
        (SELECT COUNT(*)::int FROM registrations r
           WHERE r.student_id IN (SELECT id FROM students WHERE register_number LIKE $1)) AS registrations,
        (SELECT COUNT(*)::int FROM registration_members m
           WHERE m.registration_id IN (SELECT r.id FROM registrations r
              WHERE r.student_id IN (SELECT id FROM students WHERE register_number LIKE $1))) AS members
    `, [`${TEST_REGNO_PREFIX}%`])
    const row = counts.rows[0]
    assert.equal(row.students, 0)
    assert.equal(row.registrations, 0)
    assert.equal(row.members, 0)
  })
})

after(async () => {
  // Final safety net: remove any TST rows, then close the shared pool so the
  // test runner exits promptly.
  try {
    if (dbAvailable) await cleanupTestRows()
  } catch {
    // best-effort cleanup; per-test assertions already verified zero rows
  } finally {
    await closePool()
  }
})
