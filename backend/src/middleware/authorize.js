import { HttpError } from '../utils/httpError.js'

/**
 * Role gate for protected admin routes.
 * Usage: router.get('/stats', requireAdminAuth, authorize('super_admin', 'admin'), handler)
 */
export function authorize(...allowedRoles) {
  if (allowedRoles.length === 0) {
    throw new Error('authorize() requires at least one role.')
  }

  return function authorizeMiddleware(req, _res, next) {
    if (!req.admin) {
      return next(new HttpError(401, 'Admin authentication required.'))
    }
    if (!allowedRoles.includes(req.admin.role)) {
      return next(new HttpError(403, 'Forbidden: insufficient admin role.'))
    }
    return next()
  }
}
