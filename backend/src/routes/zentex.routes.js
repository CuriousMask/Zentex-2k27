import { Router } from 'express'
import {
  listEventsController,
  registerController,
  registrationStatusController,
} from '../controllers/registration.controller.js'
import { createRateLimiter } from '../middleware/rateLimit.js'
import adminRouter from './admin.routes.js'

const router = Router()

function resolveRateLimitConfig() {
  const maxRequests = Number.parseInt(process.env.REGISTRATION_RATE_LIMIT_MAX, 10)
  const windowMinutes = Number.parseInt(process.env.REGISTRATION_RATE_LIMIT_WINDOW_MINUTES, 10)
  return {
    maxRequests: Number.isInteger(maxRequests) && maxRequests > 0 ? maxRequests : 20,
    windowMs:
      (Number.isInteger(windowMinutes) && windowMinutes > 0 ? windowMinutes : 15) * 60_000,
    name: 'registration-submit',
  }
}

router.get('/events', listEventsController)
router.post(
  '/register',
  createRateLimiter(resolveRateLimitConfig()),
  registerController,
)
router.get('/registrations/:id', registrationStatusController)

router.use('/admin', adminRouter)

export default router
