/**
 * ZENTEX 2K27 — Admin API service (Phase 4D)
 *
 * Authentication contract:
 *  - Access tokens are SHORT-LIVED JWTs returned from login/refresh.
 *    They must be held in React memory only; never in localStorage or sessionStorage.
 *  - The refresh token lives in a Secure, HttpOnly cookie named `zentex_admin_refresh`
 *    scoped to path `/api/zentex-2k27/admin/auth`. The browser sends it automatically.
 *  - `credentials: 'include'` is required on every fetch so the cookie round-trips.
 *
 * Token refresh strategy:
 *  - `apiFetch` checks for a 401 response and attempts one automatic refresh.
 *  - A single-flight lock (refreshPromise) guarantees only one refresh is in-flight
 *    at a time. Concurrent 401s all wait on the same Promise so the cookie is rotated
 *    only once.
 *  - If the refresh itself fails (cookie expired/revoked), callers receive null and
 *    the auth context drives the user to the login page.
 */

const API_BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:4000'
const BASE = `${API_BASE}/api/zentex-2k27/admin`

// -------------------------------------------------
// Shared single-flight refresh state
// (module-level, lives for the lifetime of the page)
// -------------------------------------------------
let refreshPromise = null

/**
 * Returns the current access token held by the AdminAuthContext.
 * Injected at startup so the API module has no circular import on the context.
 */
let _getAccessToken = () => null
let _onAuthFailure = () => {}

export function configureAdminApi({ getAccessToken, onAuthFailure }) {
  _getAccessToken = getAccessToken
  _onAuthFailure = onAuthFailure
}

// -------------------------------------------------
// Core error class
// -------------------------------------------------
export class AdminApiError extends Error {
  constructor(statusCode, message, errors = null) {
    super(message)
    this.name = 'AdminApiError'
    this.statusCode = statusCode
    this.errors = errors
  }
}

// -------------------------------------------------
// Low-level fetch wrapper
// -------------------------------------------------
async function doFetch(path, options = {}, token) {
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers ?? {}),
  }

  const response = await fetch(`${BASE}${path}`, {
    credentials: 'include',
    ...options,
    headers,
  })

  return response
}

async function parseErrorResponse(response) {
  try {
    const body = await response.json()
    return new AdminApiError(
      response.status,
      body.message ?? `HTTP ${response.status}`,
      body.errors ?? null,
    )
  } catch {
    return new AdminApiError(response.status, `HTTP ${response.status}`)
  }
}

/**
 * Executes an authenticated admin API request.
 * On first 401 it fires one refresh (single-flight) and retries;
 * if the retry also returns 401, calls `_onAuthFailure` and throws.
 */
export async function apiFetch(path, options = {}) {
  const token = _getAccessToken()
  const response = await doFetch(path, options, token)

  if (response.status !== 401) {
    if (!response.ok) {
      throw await parseErrorResponse(response)
    }
    if (response.status === 204) return null
    return response.json()
  }

  // --- 401 recovery: single-flight refresh ---
  if (!refreshPromise) {
    refreshPromise = authRefresh().finally(() => {
      refreshPromise = null
    })
  }

  let refreshResult = null
  try {
    refreshResult = await refreshPromise
  } catch {
    // Refresh failed — session is gone.
    _onAuthFailure()
    throw new AdminApiError(401, 'Admin session expired.')
  }

  if (!refreshResult?.accessToken) {
    _onAuthFailure()
    throw new AdminApiError(401, 'Admin session expired.')
  }

  // Retry with the new token.
  const retryResponse = await doFetch(path, options, refreshResult.accessToken)
  if (!retryResponse.ok) {
    if (retryResponse.status === 401) {
      _onAuthFailure()
      throw new AdminApiError(401, 'Admin session expired.')
    }
    throw await parseErrorResponse(retryResponse)
  }
  if (retryResponse.status === 204) return null
  return retryResponse.json()
}

// -------------------------------------------------
// Auth endpoints (no Bearer token required)
// -------------------------------------------------

/**
 * POST /admin/auth/login
 * Returns `{ accessToken, tokenType, expiresInMinutes, admin }` on success.
 * Sets `zentex_admin_refresh` HttpOnly cookie.
 */
export async function authLogin({ identifier, password }) {
  const response = await doFetch('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ identifier, password }),
  }, null)

  if (!response.ok) {
    throw await parseErrorResponse(response)
  }
  return response.json()
}

/**
 * POST /admin/auth/refresh
 * Uses the refresh cookie. Returns `{ accessToken, ... }` or throws AdminApiError.
 * Called by the single-flight mechanism only.
 */
export async function authRefresh() {
  const response = await fetch(`${BASE}/auth/refresh`, {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
  })

  if (!response.ok) {
    throw new AdminApiError(response.status, 'Admin session expired.')
  }
  return response.json()
}

/**
 * POST /admin/auth/logout (requires Bearer)
 * Best-effort — if it fails we still clear local state.
 */
export async function authLogout() {
  try {
    return await apiFetch('/auth/logout', { method: 'POST' })
  } catch {
    // Even if the network call fails, the context will clear the in-memory token.
    return null
  }
}

/**
 * GET /admin/auth/me (requires Bearer)
 * Returns `{ adminId, username, email, role, isActive, lastLoginAt }`.
 */
export async function authMe() {
  return apiFetch('/auth/me')
}

// -------------------------------------------------
// Registration management endpoints
// -------------------------------------------------

/**
 * GET /admin/registrations
 * @param {object} filters — { status, event, department, year, q, page, pageSize }
 * Returns `{ page, pageSize, totalCount, registrations: [...] }`.
 */
export async function listRegistrations(filters = {}) {
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(filters)) {
    if (value !== undefined && value !== null && value !== '') {
      params.set(key, String(value))
    }
  }
  const qs = params.toString()
  return apiFetch(`/registrations${qs ? `?${qs}` : ''}`)
}

/**
 * GET /admin/registrations/:id
 * Returns the full registration object including team member details.
 */
export async function getRegistration(id) {
  return apiFetch(`/registrations/${encodeURIComponent(id)}`)
}

/**
 * PATCH /admin/registrations/:id/status
 * @param {string} id  — registration UUID
 * @param {'verify'|'reject'} action
 * @param {string} [note] — optional 1-500 char verification note
 */
export async function setRegistrationStatus(id, action, note) {
  return apiFetch(`/registrations/${encodeURIComponent(id)}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ action, ...(note ? { note } : {}) }),
  })
}

/**
 * Fetches pending/verified/rejected counts for the statistics summary.
 * Three lightweight requests that use totalCount from pageSize=1 responses.
 */
export async function exportRegistrations(filters = {}) {
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(filters)) {
    if (value !== undefined && value !== null && value !== '') {
      params.set(key, String(value))
    }
  }
  const qs = params.toString()
  const token = _getAccessToken()
  const response = await fetch(`${BASE}/export/registrations${qs ? `?${qs}` : ''}`, {
    credentials: 'include',
    headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}) },
  })
  if (response.status === 401) {
    _onAuthFailure()
    throw new AdminApiError(401, 'Admin session expired.')
  }
  if (!response.ok) {
    const body = await response.json().catch(() => ({}))
    throw new AdminApiError(response.status, body.message ?? `HTTP ${response.status}`)
  }
  const contentDisposition = response.headers.get('Content-Disposition') ?? ''
  const match = contentDisposition.match(/filename="([^"]+)"/)
  const filename = match ? match[1] : 'zentex_registrations.xlsx'
  const blob = await response.blob()
  return { blob, filename, rowCount: Number(response.headers.get('X-Export-Row-Count') ?? 0) }
}

export async function listAdminsApi() {
  return apiFetch('/admins')
}

export async function createAdminApi({ username, email, password, role }) {
  return apiFetch('/admins', {
    method: 'POST',
    body: JSON.stringify({ username, email, password, role }),
  })
}

export async function updateAdminStatusApi(id, isActive) {
  return apiFetch(`/admins/${encodeURIComponent(id)}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ isActive }),
  })
}

export async function updateAdminRoleApi(id, role) {
  return apiFetch(`/admins/${encodeURIComponent(id)}/role`, {
    method: 'PATCH',
    body: JSON.stringify({ role }),
  })
}

/**
 * Fetches pending/verified/rejected counts for the statistics summary.
 * Three lightweight requests that use totalCount from pageSize=1 responses.
 */
export async function getRegistrationStats() {
  const [pending, verified, rejected] = await Promise.all([
    listRegistrations({ status: 'pending', page: 1, pageSize: 1 }),
    listRegistrations({ status: 'verified', page: 1, pageSize: 1 }),
    listRegistrations({ status: 'rejected', page: 1, pageSize: 1 }),
  ])
  return {
    pending: pending.totalCount ?? 0,
    verified: verified.totalCount ?? 0,
    rejected: rejected.totalCount ?? 0,
    total: (pending.totalCount ?? 0) + (verified.totalCount ?? 0) + (rejected.totalCount ?? 0),
  }
}
