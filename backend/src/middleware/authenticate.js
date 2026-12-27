import { verifyAccessToken, loadActiveSession } from '../services/adminAuth.service.js'
import { HttpError } from '../utils/httpError.js'

function extractBearerToken(req) {
  const header = req?.headers?.authorization ?? ''
  if (!header.startsWith('Bearer ')) return null
  const token = header.slice('Bearer '.length).trim()
  return token || null
}

/**
 * Requires a valid admin access token AND a live, unrevoked session.
 * Revoked or expired sessions are rejected immediately even if their access
 * token has not naturally expired yet.
 */
export async function requireAdminAuth(req, _res, next) {
  try {
    const token = extractBearerToken(req)
    if (!token) {
      throw new HttpError(401, 'Admin authentication required.')
    }

    const payload = verifyAccessToken(token)
    if (!payload?.sid || !payload?.sub) {
      throw new HttpError(401, 'Admin session expired.')
    }

    const session = await loadActiveSession(payload.sid)
    if (!session || String(session.adminId) !== String(payload.sub)) {
      throw new HttpError(401, 'Admin session expired.')
    }

    req.admin = {
      id: session.adminId,
      username: session.username,
      role: session.role,
      sessionId: session.sessionId,
    }

    next()
  } catch (error) {
    next(error)
  }
}
