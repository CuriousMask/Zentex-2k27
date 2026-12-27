import { createHttpError } from '../utils/httpError.js'

/**
 * Dependency-free fixed-window rate limiter (per IP, per route mount).
 * Suitable for the single-instance Phase 3 deployment; a shared store can be
 * introduced later if the backend is scaled horizontally.
 */
export function createRateLimiter({
  windowMs,
  maxRequests,
  name = 'rate-limit',
  keyFn = null,
}) {
  const buckets = new Map()

  function resolveKey(req) {
    if (typeof keyFn === 'function') {
      const customKey = keyFn(req)
      if (customKey) return customKey
    }
    return (
      req.ip ??
      req.socket?.remoteAddress ??
      'unknown'
    )
  }

  return function rateLimiter(req, _res, next) {
    const key = resolveKey(req)
    const now = Date.now()
    const bucket = buckets.get(key) ?? { count: 0, resetAt: now + windowMs }

    if (bucket.resetAt <= now) {
      bucket.count = 0
      bucket.resetAt = now + windowMs
    }

    bucket.count += 1
    buckets.set(key, bucket)

    if (bucket.count > maxRequests) {
      const retryAfterSeconds = Math.max(1, Math.ceil((bucket.resetAt - now) / 1000))
      return next(
        createHttpError(
          429,
          `Too many registration requests from this address. Try again in ${retryAfterSeconds} seconds.`,
        ),
      )
    }

    next()
  }
}
