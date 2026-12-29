import '../config/env.js'
import { EVENTS_CATALOG_SIZE } from '../data/eventsCatalog.js'
import { closePool, isDatabaseConfigured, query } from './pool.js'

const EXPECTED_TABLES = [
  'students',
  'events',
  'registrations',
  'registration_events',
  'registration_members',
  'admin_users',
  'admin_sessions',
  'admin_audit_logs',
  'export_ledger',
  'schema_migrations',
]

const REQUIRED_CONSTRAINTS = {
  students: 5,
  events: 6,
  registrations: 3,
  registration_events: 4,
  registration_members: 3,
  admin_users: 6,
  admin_sessions: 4,
  admin_audit_logs: 1,
  export_ledger: 1,
}

/**
 * Offline-safe database verification: connectivity, expected tables,
 * constraint presence and the seeded event count.
 */
export async function checkDatabase() {
  const { rows: identityRows } = await query(`
    SELECT
      current_database() AS database_name,
      current_setting('neon.branch_id', true) AS branch_id,
      current_setting('neon.project_id', true) AS project_id
  `)
  const identity = identityRows[0] ?? {}

  const { rows: versionRows } = await query('SELECT version() AS version')
  const version = versionRows[0].version.split('(')[0].trim()

  const { rows: tableRows } = await query(
    `SELECT table_name FROM information_schema.tables
     WHERE table_schema = 'public'`,
  )
  const tables = tableRows.map((row) => row.table_name)
  const missingTables = EXPECTED_TABLES.filter((t) => !tables.includes(t))

  const { rows: constraintRows } = await query(
    `SELECT table_name, COUNT(*)::int AS constraints
     FROM information_schema.table_constraints
     WHERE table_schema = 'public' AND constraint_type IN ('PRIMARY KEY', 'UNIQUE', 'FOREIGN KEY', 'CHECK')
     GROUP BY table_name`,
  )
  const constraintsByTable = Object.fromEntries(
    constraintRows.map((row) => [row.table_name, row.constraints]),
  )
  const constraintShortfalls = Object.entries(REQUIRED_CONSTRAINTS)
    .filter(([table, minimum]) => (constraintsByTable[table] ?? 0) < minimum)
    .map(([table, minimum]) => ({ table, expectedAtLeast: minimum }))

  const { rows: eventRows } = await query(
    'SELECT COUNT(*)::int AS count FROM events',
  )
  const eventCount = eventRows[0].count

  const { rows: migrationRows } = await query(
    'SELECT name FROM schema_migrations ORDER BY name',
  )

  const ok =
    missingTables.length === 0 &&
    constraintShortfalls.length === 0 &&
    eventCount === EVENTS_CATALOG_SIZE

  return {
    ok,
    neon: {
      database: identity.database_name,
      branchId: identity.branch_id,
      projectId: identity.project_id,
    },
    serverVersion: version,
    tables: EXPECTED_TABLES,
    missingTables,
    constraintChecks: constraintsByTable,
    constraintShortfalls,
    eventCount: { expected: EVENTS_CATALOG_SIZE, actual: eventCount },
    appliedMigrations: migrationRows.map((row) => row.name),
  }
}

async function main() {
  if (!isDatabaseConfigured()) {
    console.error(
      '[db-check] error: DATABASE_URL is not configured. Set your Neon connection string in backend/.env first.',
    )
    process.exitCode = 1
    return
  }

  try {
    const report = await checkDatabase()
    console.log(JSON.stringify(report, null, 2))
    if (!report.ok) process.exitCode = 1
  } catch (error) {
    console.error(`[db-check] error: ${error.message}`)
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
