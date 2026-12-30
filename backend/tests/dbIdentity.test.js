import test from 'node:test'
import assert from 'node:assert/strict'
import '../src/config/env.js'
import { runMigrations } from '../src/db/migrate.js'
import {
  compareIdentity,
  missingIdentityVariables,
  projectIdsMatch,
  readExpectedIdentity,
} from '../src/db/identity.js'

/**
 * Database identity safety-gate tests (strict pre-migration gate).
 * These are pure unit tests: no database connection is opened, and no
 * migration SQL is ever executed against any Neon branch.
 */

const DEV_IDENTITY = {
  branchId: 'br-steep-voice-brtsghne',
  projectId: 'fancy-cloud-43053289',
  databaseName: 'neondb',
}

function envWith(overrides = {}) {
  return {
    NEON_BRANCH_ID: DEV_IDENTITY.branchId,
    NEON_PROJECT_ID: DEV_IDENTITY.projectId,
    NEON_DATABASE_NAME: DEV_IDENTITY.databaseName,
    ...overrides,
  }
}

/** Builds a fake pooled client that answers the exact queries migrate issues. */
function makeFakeClient({ identity }) {
  const calls = []
  const state = { released: false }
  const client = {
    calls,
    state,
    async query(text) {
      calls.push(text)
      if (/current_setting\('neon\.branch_id'/.test(text)) {
        return {
          rows: [
            {
              database_name: identity.databaseName,
              branch_id: identity.branchId,
              project_id: identity.projectId,
            },
          ],
        }
      }
      // Advisory lock/unlock, schema_migrations DDL/SELECT, BEGIN/COMMIT,
      // INSERT ledger rows and any migration SQL all resolve to empty results.
      return { rows: [] }
    },
    release() {
      state.released = true
    },
  }
  return client
}

function makePoolProvider(client) {
  return {
    connect: async () => client,
  }
}

/** Throws if the runner attempted any write-path query. */
function assertNoDatabaseTouches(calls) {
  for (const text of calls) {
    assert.equal(/pg_advisory_lock/.test(text), false, 'advisory lock must not run when gated')
    assert.equal(/pg_advisory_unlock/.test(text), false, 'advisory unlock must not run when gated')
    assert.equal(/CREATE TABLE IF NOT EXISTS schema_migrations/.test(text), false, 'ledger DDL must not run when gated')
    assert.equal(/^BEGIN/.test(text), false, 'migration transactions must not run when gated')
    assert.equal(/INSERT INTO schema_migrations/.test(text), false, 'migration ledger writes must not run when gated')
  }
}

test('identity helpers: expected identity read and missing-variable detection', () => {
  const full = readExpectedIdentity(envWith())
  assert.deepEqual(missingIdentityVariables(full), [])

  assert.deepEqual(
    missingIdentityVariables(readExpectedIdentity(envWith({ NEON_BRANCH_ID: '' }))),
    ['NEON_BRANCH_ID'],
  )
  assert.deepEqual(
    missingIdentityVariables(readExpectedIdentity(envWith({ NEON_PROJECT_ID: '  ' }))),
    ['NEON_PROJECT_ID'],
  )
  assert.deepEqual(
    missingIdentityVariables(readExpectedIdentity(envWith({ NEON_DATABASE_NAME: undefined }))),
    ['NEON_DATABASE_NAME'],
  )
  assert.deepEqual(
    missingIdentityVariables(readExpectedIdentity({})),
    ['NEON_BRANCH_ID', 'NEON_PROJECT_ID', 'NEON_DATABASE_NAME'],
  )
})

test('identity helpers: project ids match full and bare-numeric forms only', () => {
  assert.equal(projectIdsMatch('fancy-cloud-43053289', 'fancy-cloud-43053289'), true)
  assert.equal(projectIdsMatch('43053289', 'fancy-cloud-43053289'), true)
  assert.equal(projectIdsMatch('fancy-cloud-43053289', '43053289'), true)
  assert.equal(projectIdsMatch('fancy-cloud-11111111', 'fancy-cloud-43053289'), false)
  assert.equal(projectIdsMatch('', 'fancy-cloud-43053289'), false)
})

test('identity helpers: compareIdentity isolates branch, project and database mismatches', () => {
  const expected = DEV_IDENTITY

  assert.deepEqual(compareIdentity({ ...DEV_IDENTITY }, expected), {
    branchMatches: true,
    projectMatches: true,
    databaseMatches: true,
  })

  assert.deepEqual(
    compareIdentity({ ...DEV_IDENTITY, branchId: 'br-polished-band-br2k1afk' }, expected),
    { branchMatches: false, projectMatches: true, databaseMatches: true },
  )
  assert.deepEqual(
    compareIdentity({ ...DEV_IDENTITY, projectId: 'other-project-99999999' }, expected),
    { branchMatches: true, projectMatches: false, databaseMatches: true },
  )
  assert.deepEqual(
    compareIdentity({ ...DEV_IDENTITY, databaseName: 'otherdb' }, expected),
    { branchMatches: true, projectMatches: true, databaseMatches: false },
  )
})

test('migrate runner: refuses to run when DATABASE_URL is absent', async () => {
  const saved = process.env.DATABASE_URL
  delete process.env.DATABASE_URL
  let connectAttempted = false
  try {
    await assert.rejects(
      runMigrations({
        poolProvider: { connect: async () => { connectAttempted = true; throw new Error('must not connect') } },
      }),
      /DATABASE_URL is not configured/,
    )
    assert.equal(connectAttempted, false)
  } finally {
    if (saved !== undefined) process.env.DATABASE_URL = saved
  }
})

test('migrate runner: aborts before any write when an expected identity variable is missing', async () => {
  for (const missingVar of ['NEON_BRANCH_ID', 'NEON_PROJECT_ID', 'NEON_DATABASE_NAME']) {
    const client = makeFakeClient({ identity: DEV_IDENTITY })
    try {
      await assert.rejects(
        runMigrations({
          poolProvider: makePoolProvider(client),
          env: envWith({ [missingVar]: '' }),
        }),
        (error) => {
          assert.match(error.message, /identity gate/)
          assert.match(error.message, new RegExp(missingVar))
          return true
        },
      )
      assertNoDatabaseTouches(client.calls)
      assert.equal(client.state.released, true)
    } finally {
      // restore nothing: env override was passed explicitly
    }
  }
})

test('migrate runner: aborts before any write when every identity variable is missing', async () => {
  const client = makeFakeClient({ identity: DEV_IDENTITY })
  await assert.rejects(
    runMigrations({ poolProvider: makePoolProvider(client), env: {} }),
    /NEON_BRANCH_ID, NEON_PROJECT_ID and NEON_DATABASE_NAME/,
  )
  assertNoDatabaseTouches(client.calls)
  assert.equal(client.state.released, true)
})

test('migrate runner: aborts before any write on branch identity mismatch', async () => {
  const client = makeFakeClient({
    identity: { ...DEV_IDENTITY, branchId: 'br-polished-band-br2k1afk' },
  })
  await assert.rejects(
    runMigrations({ poolProvider: makePoolProvider(client), env: envWith() }),
    /branch identity does not match/,
  )
  assertNoDatabaseTouches(client.calls)
  assert.equal(client.state.released, true)
})

test('migrate runner: aborts before any write on project identity mismatch', async () => {
  const client = makeFakeClient({
    identity: { ...DEV_IDENTITY, projectId: 'some-other-project-12345678' },
  })
  await assert.rejects(
    runMigrations({ poolProvider: makePoolProvider(client), env: envWith() }),
    /project identity does not match/,
  )
  assertNoDatabaseTouches(client.calls)
  assert.equal(client.state.released, true)
})

test('migrate runner: aborts before any write on database name mismatch', async () => {
  const client = makeFakeClient({
    identity: { ...DEV_IDENTITY, databaseName: 'productiondb' },
  })
  await assert.rejects(
    runMigrations({ poolProvider: makePoolProvider(client), env: envWith() }),
    /database identity does not match/,
  )
  assertNoDatabaseTouches(client.calls)
  assert.equal(client.state.released, true)
})

test('migrate runner: matching identity proceeds to advisory lock and per-file transactions', async () => {
  const client = makeFakeClient({ identity: DEV_IDENTITY })
  const result = await runMigrations({
    poolProvider: makePoolProvider(client),
    env: envWith(),
    logger: { log() {} },
  })

  assert.ok(result.total >= 6, 'expected the six committed migration files to be discovered')
  assert.equal(result.executed, result.total)
  assert.equal(result.skipped, 0)

  const joined = client.calls.join('\n')
  assert.match(joined, /pg_advisory_lock/)
  assert.match(joined, /CREATE TABLE IF NOT EXISTS schema_migrations/)
  assert.match(joined, /^BEGIN/m)
  assert.match(joined, /INSERT INTO schema_migrations/)
  assert.equal(/pg_advisory_unlock/.test(joined), true)
  assert.equal(client.state.released, true)
})

test('migrate runner: already-applied migrations are skipped, not re-executed', async () => {
  // Preload every migration filename as applied by intercepting the ledger SELECT.
  const client = makeFakeClient({ identity: DEV_IDENTITY })
  const originalQuery = client.query.bind(client)
  client.query = async (text) => {
    client.calls.push(text)
    if (/SELECT name FROM schema_migrations/.test(text)) {
      const { readdir } = await import('node:fs/promises')
      const path = await import('node:path')
      // npm test executes with the backend directory as cwd.
      const dir = path.resolve(process.cwd(), 'migrations')
      const names = (await readdir(dir)).filter((n) => n.endsWith('.sql')).sort()
      return { rows: names.map((name) => ({ name })) }
    }
    return originalQuery(text)
  }

  const result = await runMigrations({
    poolProvider: makePoolProvider(client),
    env: envWith(),
    logger: { log() {} },
  })

  assert.equal(result.executed, 0)
  assert.equal(result.skipped, result.total)
  assert.equal(client.state.released, true)

  const joined = client.calls.join('\n')
  assert.match(joined, /pg_advisory_lock/)
  assert.equal(/INSERT INTO schema_migrations/.test(joined), false)
  assert.equal(/^BEGIN/m.test(joined), false)
})

test('migrate runner: gate errors never embed credentials or connection strings', async () => {
  const client = makeFakeClient({
    identity: { ...DEV_IDENTITY, branchId: 'br-polished-band-br2k1afk' },
  })
  await assert.rejects(
    runMigrations({ poolProvider: makePoolProvider(client), env: envWith() }),
    (error) => {
      const serialized = JSON.stringify(error.message)
      assert.equal(/postgres:\/\//.test(serialized), false)
      assert.equal(/npg_/.test(serialized), false)
      assert.equal(/password/i.test(serialized), false)
      return true
    },
  )
})
