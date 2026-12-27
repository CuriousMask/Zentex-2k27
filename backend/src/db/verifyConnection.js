import '../config/env.js'
import { closePool, getPool, isDatabaseConfigured } from './pool.js'

function normalizeId(value) {
  return String(value ?? '').trim().toLowerCase()
}

function trailingDigits(value) {
  const digits = String(value ?? '').match(/(\d+)\s*$/)
  return digits ? digits[1] : ''
}

function projectIdsMatch(actual, expected) {
  const a = normalizeId(actual)
  const b = normalizeId(expected)
  if (!a || !b) return false
  // Neon may report either the full "name-id" form or the bare numeric id.
  return a === b || trailingDigits(a) === trailingDigits(b)
}

/**
 * Pre-migration safety gate: proves connectivity and confirms the connection
 * targets the expected Neon branch/project/database. Prints identifiers only
 * (never credentials or connection strings).
 */
async function main() {
  if (!isDatabaseConfigured()) {
    console.error('[db-verify] error: DATABASE_URL is not configured')
    process.exitCode = 1
    return
  }

  try {
    const pool = getPool()
    const startedAt = performance.now()
    const { rows } = await pool.query(`
      SELECT
        current_database() AS database_name,
        current_setting('neon.branch_id', true) AS branch_id,
        current_setting('neon.project_id', true) AS project_id
    `)
    const latencyMs = Number((performance.now() - startedAt).toFixed(1))
    const row = rows[0] ?? {}

    const expectedBranch = process.env.NEON_BRANCH_ID ?? ''
    const expectedProject = process.env.NEON_PROJECT_ID ?? ''
    const expectedDatabase = process.env.NEON_DATABASE_NAME ?? ''

    const branchMatches = expectedBranch
      ? normalizeId(row.branch_id) === normalizeId(expectedBranch)
      : null
    const projectMatches = expectedProject
      ? projectIdsMatch(row.project_id, expectedProject)
      : null
    const databaseMatches = expectedDatabase
      ? normalizeId(row.database_name) === normalizeId(expectedDatabase)
      : null

    const identityMatches = [branchMatches, projectMatches, databaseMatches]

    const report = {
      connected: true,
      latencyMs,
      database: row.database_name,
      branchId: row.branch_id,
      projectId: row.project_id,
      expected: {
        branchId: expectedBranch || '(not set)',
        projectId: expectedProject || '(not set)',
        databaseName: expectedDatabase || '(not set)',
      },
      branchMatches,
      projectMatches,
      databaseMatches,
    }

    console.log(JSON.stringify(report, null, 2))

    if (identityMatches.some((flag) => flag === false)) {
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
