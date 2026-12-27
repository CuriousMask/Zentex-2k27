/**
 * Health service: keeps route controllers thin. Database connectivity
 * checks will be added here once PostgreSQL is integrated in a later phase.
 */
export function getHealthStatus() {
  return {
    status: 'ok',
    service: 'zentex-2k27-backend',
    timestamp: new Date().toISOString(),
  }
}
