import '../config/env.js'

/**
 * Shared Neon database identity gate (strict).
 *
 * Used by both the migration runner and `db:verify` so that any database
 * write path refuses to proceed unless ALL THREE expected identity variables
 * are present and match the connected database:
 *   - NEON_BRANCH_ID
 *   - NEON_PROJECT_ID
 *   - NEON_DATABASE_NAME
 *
 * Nothing here prints or accepts credentials, connection strings, passwords or
 * JWT secrets. Only non-secret Neon identifiers are compared and reported.
 */

export const IDENTITY_FIELDS = [
  { envVar: 'NEON_BRANCH_ID', key: 'branchId' },
  { envVar: 'NEON_PROJECT_ID', key: 'projectId' },
  { envVar: 'NEON_DATABASE_NAME', key: 'databaseName' },
]

export function normalizeId(value) {
  return String(value ?? '').trim().toLowerCase()
}

function trailingDigits(value) {
  const digits = String(value ?? '').match(/(\d+)\s*$/)
  return digits ? digits[1] : ''
}

/**
 * Neon may report the project id either as the full "name-id" form or as the
 * bare numeric id, so compare either representation.
 */
export function projectIdsMatch(actual, expected) {
  const a = normalizeId(actual)
  const b = normalizeId(expected)
  if (!a || !b) return false
  return a === b || trailingDigits(a) === trailingDigits(b)
}

/** Reads the expected identity from the environment (no defaults, ever). */
export function readExpectedIdentity(env = process.env) {
  const expected = {}
  for (const field of IDENTITY_FIELDS) {
    expected[field.key] = typeof env[field.envVar] === 'string'
      ? env[field.envVar].trim()
      : ''
  }
  return expected
}

/** Returns the names of expected identity variables that are missing or empty. */
export function missingIdentityVariables(expected) {
  return IDENTITY_FIELDS.filter((field) => !expected[field.key]).map(
    (field) => field.envVar,
  )
}

/**
 * Reads the connected database identity using any queryable client/pool.
 * Only non-secret runtime identifiers are selected.
 */
export async function fetchDatabaseIdentity(queryable) {
  const { rows } = await queryable.query(`
    SELECT
      current_database() AS database_name,
      current_setting('neon.branch_id', true) AS branch_id,
      current_setting('neon.project_id', true) AS project_id
  `)
  const row = rows[0] ?? {}
  return {
    branchId: row.branch_id ?? '',
    projectId: row.project_id ?? '',
    databaseName: row.database_name ?? '',
  }
}

/** Per-field comparison result (booleans; never null). */
export function compareIdentity(actual, expected) {
  return {
    branchMatches:
      normalizeId(actual.branchId) === normalizeId(expected.branchId),
    projectMatches: projectIdsMatch(actual.projectId, expected.projectId),
    databaseMatches:
      normalizeId(actual.databaseName) === normalizeId(expected.databaseName),
  }
}

/**
 * Strict gate used before any migration or write path.
 * Throws a sanitized Error (identifiers only) when an expected variable is
 * missing/empty or when any connected identity field does not match.
 */
export function assertDatabaseIdentity(actual, expected) {
  const missing = missingIdentityVariables(expected)
  if (missing.length > 0) {
    throw new Error(
      `Database identity gate: expected identity variable(s) missing or empty: ${missing.join(', ')}. ` +
        'Set NEON_BRANCH_ID, NEON_PROJECT_ID and NEON_DATABASE_NAME to the exact Neon target before running migrations.',
    )
  }

  const comparison = compareIdentity(actual, expected)
  const mismatches = []
  if (!comparison.branchMatches) mismatches.push('branch')
  if (!comparison.projectMatches) mismatches.push('project')
  if (!comparison.databaseMatches) mismatches.push('database')

  if (mismatches.length > 0) {
    throw new Error(
      `Database identity gate: connected database ${mismatches.join(', ')} identity ` +
        'does not match the expected NEON_BRANCH_ID / NEON_PROJECT_ID / NEON_DATABASE_NAME. ' +
        'Migrations are aborted; refusing to touch this database.',
    )
  }

  return comparison
}
