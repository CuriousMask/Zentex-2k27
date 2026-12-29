import { Router } from 'express'
import {
  adminLoginController,
  adminLogoutController,
  adminProfileController,
  adminRefreshController,
} from '../controllers/adminAuth.controller.js'
import {
  adminListRegistrationsController,
  adminRegistrationDetailController,
  adminRegistrationStatusController,
} from '../controllers/adminRegistrations.controller.js'
import {
  exportRegistrationsController,
  exportPendingCountController,
  exportReconcileController,
} from '../controllers/export.controller.js'
import {
  listAdminsController,
  createAdminController,
  updateAdminStatusController,
  updateAdminRoleController,
} from '../controllers/adminManagement.controller.js'
import { requireAdminAuth } from '../middleware/authenticate.js'
import { authorize } from '../middleware/authorize.js'
import { createRateLimiter } from '../middleware/rateLimit.js'

/**
 * Admin router mounted at /api/zentex-2k27/admin.
 * Only authentication endpoints live here in Phase 4B. There is intentionally
 * NO signup/registration route: the first administrator is created through
 * the guarded `npm run admin:create-super-admin` CLI only.
 */
const router = Router()

function loginRateLimiter() {
  const maxRequests = Number.parseInt(process.env.ADMIN_LOGIN_RATE_LIMIT_MAX, 10)
  const windowMinutes = Number.parseInt(
    process.env.ADMIN_LOGIN_RATE_LIMIT_WINDOW_MINUTES,
    10,
  )
  return createRateLimiter({
    maxRequests: Number.isInteger(maxRequests) && maxRequests > 0 ? maxRequests : 5,
    windowMs:
      (Number.isInteger(windowMinutes) && windowMinutes > 0 ? windowMinutes : 15) * 60_000,
    name: 'admin-login',
    keyFn: (req) => {
      const ip = req.ip ?? req.socket?.remoteAddress ?? 'unknown'
      const identifier = (req.body?.identifier ?? req.body?.username ?? '')
        .toString()
        .trim()
        .toLowerCase()
      return identifier ? `${ip}|${identifier}` : ip
    },
  })
}

router.post('/auth/login', loginRateLimiter(), adminLoginController)
router.post('/auth/refresh', adminRefreshController)

router.use(requireAdminAuth)
router.post('/auth/logout', adminLogoutController)
router.get('/auth/me', adminProfileController)

// Registration management (Phase 4C): all roles may read; only admin and
// super_admin may verify or reject pending registrations.
router.get(
  '/registrations',
  authorize('super_admin', 'admin', 'viewer'),
  adminListRegistrationsController,
)
router.get(
  '/registrations/:id',
  authorize('super_admin', 'admin', 'viewer'),
  adminRegistrationDetailController,
)
router.patch(
  '/registrations/:id/status',
  authorize('super_admin', 'admin'),
  adminRegistrationStatusController,
)

// Export (Phase 5/6) — admin and super_admin only; viewer cannot export.
router.get(
  '/export/registrations',
  authorize('super_admin', 'admin'),
  exportRegistrationsController,
)
router.get(
  '/export/pending-count',
  authorize('super_admin', 'admin'),
  exportPendingCountController,
)
router.post(
  '/export/reconcile',
  authorize('super_admin', 'admin'),
  exportReconcileController,
)

// Administrator management (Phase 5) — super_admin only.
router.get('/admins', authorize('super_admin'), listAdminsController)
router.post('/admins', authorize('super_admin'), createAdminController)
router.patch('/admins/:id/status', authorize('super_admin'), updateAdminStatusController)
router.patch('/admins/:id/role', authorize('super_admin'), updateAdminRoleController)

export default router
