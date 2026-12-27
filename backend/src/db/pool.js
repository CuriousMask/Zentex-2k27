import pg from 'pg'

/**
 * Reusable PostgreSQL connection pool for Neon-managed Postgres.
 * - Connection string comes exclusively from DATABASE_URL (never hardcoded).
 * - SSL is enabled by default because Neon requires TLS; strict certificate
 *   validation can be turned on per environment.
 * - pool 'error' events are logged so an idle-client failure never crashes
 *   the process silently.
 */

const { Pool } = pg

const connectionString = process.env.DATABASE_URL

function resolveSslOptions() {
  if (process.env.DATABASE_SSL === 'false') return false
  return {
    rejectUnauthorized: process.env.DATABASE_SSL_STRICT === 'true',
  }
}

function resolvePoolLimits() {
  const parsed = Number.parseInt(process.env.DATABASE_POOL_MAX, 10)
  return Number.isInteger(parsed) && parsed > 0 ? parsed : 10
}

let pool = null

export function isDatabaseConfigured() {
  return Boolean(connectionString && connectionString.trim().length > 0)
}

export function getPool() {
  if (!isDatabaseConfigured()) {
    throw new Error(
      'DATABASE_URL is not configured. Copy backend/.env.example to backend/.env and set your Neon connection string.',
    )
  }
  if (!pool) {
    pool = new Pool({
      connectionString,
      max: resolvePoolLimits(),
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 10_000,
      ssl: resolveSslOptions(),
    })

    pool.on('error', (error) => {
      console.error('[zentex-db] idle client error:', error.message)
    })
  }
  return pool
}

export async function query(text, values) {
  return getPool().query(text, values)
}

export async function closePool() {
  if (!pool) return 'skipped'
  await pool.end()
  pool = null
  return 'closed'
}
