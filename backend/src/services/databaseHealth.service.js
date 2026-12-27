import { getPool, isDatabaseConfigured } from '../db/pool.js'

/**
 * Database health check. Returns only high-level diagnostics:
 * never exposes connection strings, hostnames or credentials.
 */
export async function getDatabaseHealth() {
  if (!isDatabaseConfigured()) {
    return {
      configured: false,
      status: 'unavailable',
      detail: 'DATABASE_URL is not configured',
    }
  }

  const startedAt = performance.now()
  const pool = getPool()
  const result = await pool.query('SELECT 1 AS ok, now() AS server_time')
  const latencyMs = Number((performance.now() - startedAt).toFixed(1))

  return {
    configured: true,
    status: 'ok',
    latencyMs,
    serverTime: result.rows[0].server_time.toISOString(),
    pool: {
      totalCount: pool.totalCount,
      idleCount: pool.idleCount,
      waitingCount: pool.waitingCount,
    },
  }
}
