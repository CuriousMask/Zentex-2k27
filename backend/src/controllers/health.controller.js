import { getHealthStatus } from '../services/health.service.js'

/** GET /api/health */
export function healthController(_req, res) {
  res.status(200).json(getHealthStatus())
}
