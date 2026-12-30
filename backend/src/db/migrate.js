import '../config/env.js'
import { readdir, readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import { closePool, getPool, isDatabaseConfigured } from './pool.js'
import {
  assertDatabaseIdentity,
  fetchDatabaseIdentity,
  readExpectedIdentity,
} from './identity.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const MIGRATIONS_DIR = path.resolve(__dirname, '../../migrations')
const ADVISORY_LOCK_KEY = 728173

async function listMigrationFiles() {
  const entries = await readdir(MIGRATIONS_DIR, { withFileTypes: true })
  return entries
    .filter((entry) => entry.isFile() && entry.name.endsWith('.sql'))
    .map((entry) => entry.name)
    .sort()
}

async function ensureMigrationsTable(client) {
  await client.query(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      name       TEXT PRIMARY KEY,
      applied_at TIMESTAMPTZ NOT NULL DEFAULT now()
    )
  `)
}

async function getAppliedMigrations(client) {
  const result = await client.query(
    'SELECT name FROM schema_migrations ORDER BY name',
  )
  return new Set(result.rows.map((row) => row.name))
}

/**
 * Applies pending migrations in filename order under a session-level advisory
 * lock, each file inside its own transaction, skipping already-applied entries.
 *
 * Safety gate: BEFORE any lock, table creation or migration SQL runs, the
 * connected database identity is verified against NEON_BRANCH_ID,
 * NEON_PROJECT_ID and NEON_DATABASE_NAME. A missing/empty expected variable or
 * any mismatched identity aborts the run with a sanitized error. No
 * credentials or connection strings are ever read, printed or logged here.
 *
 * `poolProvider` is injectable for unit tests; production uses the shared pool.
 */
export async function runMigrations(
  { logger = console, poolProvider = null, env = process.env } = {},
) {
  if (!isDatabaseConfigured()) {
    throw new Error(
      'DATABASE_URL is not configured. Set your Neon connection string in backend/.env before running migrations.',
    )
  }

  const connect = poolProvider?.connect ?? (() => getPool().connect())
  const expected = readExpectedIdentity(env)

  const client = await connect()
  let advisoryLockHeld = false

  try {
    // --- Strict identity gate: fail fast, before touching anything. ---
    const actual = await fetchDatabaseIdentity(client)
    assertDatabaseIdentity(actual, expected)

    await client.query('SELECT pg_advisory_lock($1)', [ADVISORY_LOCK_KEY])
    advisoryLockHeld = true
    await ensureMigrationsTable(client)
    const applied = await getAppliedMigrations(client)
    const files = await listMigrationFiles()

    let executed = 0
    for (const file of files) {
      if (applied.has(file)) {
        logger.log(`[migrate] skip (already applied): ${file}`)
        continue
      }

      const sql = await readFile(path.join(MIGRATIONS_DIR, file), 'utf8')

      try {
        await client.query('BEGIN')
        await client.query(sql)
        await client.query('INSERT INTO schema_migrations (name) VALUES ($1)', [
          file,
        ])
        await client.query('COMMIT')
        executed += 1
        logger.log(`[migrate] applied: ${file}`)
      } catch (error) {
        await client.query('ROLLBACK')
        throw new Error(`Migration failed for ${file}: ${error.message}`)
      }
    }

    return { executed, skipped: applied.size, total: files.length }
  } finally {
    // Only release the advisory lock when it was actually acquired; an
    // identity-gate abort must leave the session untouched.
    if (advisoryLockHeld) {
      await client.query('SELECT pg_advisory_unlock($1)', [ADVISORY_LOCK_KEY])
    }
    client.release()
  }
}

async function main() {
  try {
    const result = await runMigrations()
    console.log(
      `[migrate] done: applied ${result.executed}, skipped ${result.skipped}, total files ${result.total}`,
    )
  } catch (error) {
    console.error(`[migrate] error: ${error.message}`)
    process.exitCode = 1
  } finally {
    await closePool()
  }
}

// Run as CLI only when invoked directly (`node src/db/migrate.js`).
if (process.argv[1] && path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url))) {
  await main()
}
