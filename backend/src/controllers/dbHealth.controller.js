import { getDatabaseHealth } from '../services/databaseHealth.service.js'
import { createHttpError } from '../utils/httpError.js'

/** GET /api/health/db — reports database connectivity without sensitive details. */
export async function dbHealthController(_req, _res, next) {
  try {
    const health = await getDatabaseHealth()
    if (health.status !== 'ok') {
      return next(createHttpError(503, `Database unavailable: ${health.detail}`))
    }
    _res.status(200).json(health)
  } catch (error) {
    return next(createHttpError(503, 'Database unavailable'))
  }
}
