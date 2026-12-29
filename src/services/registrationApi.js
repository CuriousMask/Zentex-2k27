/**
 * Student registration API service (Phase 6 — backend integration).
 * Connects to POST /api/zentex-2k27/register.
 *
 * The access token is NOT needed here — student registration is a public
 * endpoint. Only `credentials: 'include'` is required for the CORS policy.
 */

const API_BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:4000'
const REGISTER_URL = `${API_BASE}/api/zentex-2k27/register`

export class RegistrationApiError extends Error {
  constructor(statusCode, message, errors = null) {
    super(message)
    this.name = 'RegistrationApiError'
    this.statusCode = statusCode
    this.errors = errors
  }
}

/**
 * Submit a student registration to the backend.
 *
 * @param {object} payload — { student, events } matching the backend contract
 * @returns {object} { registrationId, status } on success
 * @throws {RegistrationApiError} with statusCode + errors[] on failure
 */
export async function submitRegistration(payload) {
  const response = await fetch(REGISTER_URL, {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })

  const body = await response.json().catch(() => ({}))

  if (!response.ok) {
    throw new RegistrationApiError(
      response.status,
      body.message ?? `HTTP ${response.status}`,
      body.errors ?? null,
    )
  }

  return body // { registrationId, status: 'pending' }
}
