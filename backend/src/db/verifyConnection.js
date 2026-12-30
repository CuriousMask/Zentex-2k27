import '../config/env.js'
import { closePool, getPool, isDatabaseConfigured } from './pool.js'
import {
  compareIdentity,
  fetchDatabaseIdentity,
  missingIdentityVariables,
  readExpectedIdentity,
} from './identity.js'

/**
 * Pre-migration safety gate: proves connectivity and confirms the connection
 * targets the expected Neon branch/project/database. Strict: ALL THREE of
 * NEON_BRANCH_ID, NEON_PROJECT_ID and NEON_DATABASE_NAME must be present and
 * match, otherwise the process exits non-zero. Prints identifiers only
 * (never credentials or connection strings).
 */
async function main() {
  if (!isDatabaseConfigured()) {
    console.error('[db-verify] error: DATABASE_URL is not configured')
    process.exitCode = 1
    return
  }

  const expected = readExpectedIdentity()
  const missing = missingIdentityVariables(expected)
  if (missing.length > 0) {
    console.error(
      `[db-verify] ABORT: expected identity variable(s) missing or empty: ${missing.join(', ')}. ` +
        'Set NEON_BRANCH_ID, NEON_PROJECT_ID and NEON_DATABASE_NAME before touching the database.',
    )
    process.exitCode = 1
    return
  }

  try {
    const pool = getPool()
    const startedAt = performance.now()
    const actual = await fetchDatabaseIdentity(pool)
    const latencyMs = Number((performance.now() - startedAt).toFixed(1))

    const comparison = compareIdentity(actual, expected)
    const identityMatches = [
      comparison.branchMatches,
      comparison.projectMatches,
      comparison.databaseMatches,
    ]

    const report = {
      connected: true,
      latencyMs,
      database: actual.databaseName,
      branchId: actual.branchId,
      projectId: actual.projectId,
      expected: {
        branchId: expected.branchId || '(not set)',
        projectId: expected.projectId || '(not set)',
        databaseName: expected.databaseName || '(not set)',
      },
      branchMatches: comparison.branchMatches,
      projectMatches: comparison.projectMatches,
      databaseMatches: comparison.databaseMatches,
    }

    console.log(JSON.stringify(report, null, 2))

    if (identityMatches.some((flag) => flag !== true)) {
      console.error(
        '[db-verify] ABORT: connected database does not match the expected Neon branch/project/database. Refusing to touch it.',
      )
      process.exitCode = 1
    }
  } catch (error) {
    console.error(`[db-verify] connection failed: ${error.message}`)
    process.exitCode = 1
  } finally {
    await closePool()
  }
}

if (process.argv[1]) {
  const { fileURLToPath } = await import('node:url')
  const path = await import('node:path')
  if (
    path.resolve(process.argv[1]) ===
    path.resolve(fileURLToPath(import.meta.url))
  ) {
    await main()
  }
}
