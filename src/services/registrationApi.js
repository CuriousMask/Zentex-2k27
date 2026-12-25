import { SITE_CONFIG } from '../data/siteConfig.js'

/**
 * Frontend-only registration submission placeholder.
 * Backend endpoint (POST /api/zentex-2k27/register) and MongoDB/roster
 * verification will be connected in the backend integration phase.
 */
export async function submitRegistrationFrontendPreview(payload) {
  await new Promise((resolve) => setTimeout(resolve, 450))
  return {
    mode: 'frontend-preview',
    submittedAt: new Date().toISOString(),
    college: SITE_CONFIG.collegeName,
    payload,
  }
}
