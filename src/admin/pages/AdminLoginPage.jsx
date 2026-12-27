import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useAdminAuth } from '../contexts/AdminAuthContext.jsx'
import { ADMIN_ROUTES } from '../../data/adminConfig.js'
import { SITE_CONFIG } from '../../data/siteConfig.js'
import zentexLogo from '../../assets/images/zentex-logo.webp.png'
import { getInputClasses } from '../../utils/formStyles.js'

const STATUS_MESSAGES = {
  expired: 'Your session expired. Please log in again.',
  logged_out: 'You have been logged out.',
}

export function AdminLoginPage() {
  const { login, admin, isLoading } = useAdminAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const identifierRef = useRef(null)

  // If already authenticated, go straight to the dashboard.
  useEffect(() => {
    if (!isLoading && admin) {
      const dest = location.state?.from?.pathname ?? ADMIN_ROUTES.registrations
      navigate(dest, { replace: true })
    }
  }, [admin, isLoading, navigate, location.state])

  // Focus identifier field on mount.
  useEffect(() => {
    identifierRef.current?.focus()
  }, [])

  const statusParam = new URLSearchParams(location.search).get('reason')
  const statusMessage = STATUS_MESSAGES[statusParam] ?? null

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (!identifier.trim() || !password) {
      setError('Enter your username or email and password.')
      return
    }
    setError('')
    setSubmitting(true)
    try {
      await login({ identifier: identifier.trim(), password })
      // Navigation happens via the useEffect above once admin state is set.
    } catch (err) {
      const statusCode = err?.statusCode ?? 0
      if (statusCode === 423) {
        setError(
          'Account temporarily locked after repeated failed attempts. Try again later.',
        )
      } else if (statusCode === 429) {
        setError(
          'Too many login attempts. Please wait a few minutes before trying again.',
        )
      } else {
        setError('Invalid username or password.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-surface flex items-center justify-center">
        <span
          className="material-symbols-outlined text-secondary text-display-lg animate-spin"
          aria-label="Checking session"
        >
          progress_activity
        </span>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-surface text-on-surface flex items-center justify-center p-gutter-lg">
      {/* Ambient glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -top-32 -left-32 w-96 h-96 rounded-full bg-primary/20 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -bottom-24 -right-24 w-80 h-80 rounded-full bg-secondary/15 blur-3xl"
      />

      <div className="relative z-10 w-full max-w-md">
        {/* Card */}
        <div className="bg-surface-container border border-outline-variant rounded-xl p-gutter-xl flex flex-col gap-gutter-lg shadow-xl shadow-primary/15">
          {/* Logo + title */}
          <div className="flex flex-col items-center gap-gutter-md text-center">
            <img
              src={zentexLogo}
              alt="ZENTEX 2K27"
              className="w-14 h-14 object-contain"
            />
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-mono text-label-sm text-secondary uppercase tracking-wider">
                Admin Portal
              </span>
              <h1 className="font-display text-headline-md text-on-surface">
                {SITE_CONFIG.brandName}{' '}
                <span className="text-secondary">{SITE_CONFIG.edition}</span>
              </h1>
            </div>
          </div>

          {/* Status or info message (e.g. session expired) */}
          {statusMessage && !error && (
            <div className="p-gutter-md rounded-md border bg-primary/25 border-secondary/50 flex items-start gap-gutter-sm">
              <span
                className="material-symbols-outlined text-title-lg text-secondary shrink-0 mt-0.5"
                aria-hidden="true"
              >
                info
              </span>
              <span className="font-body text-body-sm text-on-surface">
                {statusMessage}
              </span>
            </div>
          )}

          {/* Error banner */}
          {error && (
            <div
              role="alert"
              className="p-gutter-md rounded-md border bg-error/15 border-error flex items-start gap-gutter-sm"
            >
              <span
                className="material-symbols-outlined text-title-lg text-error shrink-0 mt-0.5"
                aria-hidden="true"
              >
                error
              </span>
              <span className="font-body text-body-sm text-on-surface">
                {error}
              </span>
            </div>
          )}

          {/* Login form */}
          <form onSubmit={handleSubmit} className="flex flex-col gap-gutter-md" noValidate>
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-lg text-on-surface">
                Username or Email
              </span>
              <input
                ref={identifierRef}
                id="admin-identifier"
                type="text"
                autoComplete="username"
                value={identifier}
                onChange={(e) => {
                  setIdentifier(e.target.value)
                  if (error) setError('')
                }}
                placeholder="admin or admin@example.com"
                required
                className={getInputClasses(Boolean(error))}
              />
            </label>

            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-lg text-on-surface">
                Password
              </span>
              <input
                id="admin-password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value)
                  if (error) setError('')
                }}
                placeholder="Enter your password"
                required
                className={getInputClasses(Boolean(error))}
              />
            </label>

            <button
              type="submit"
              disabled={submitting}
              className="mt-gutter-sm w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-md rounded-full font-label text-label-lg bg-primary text-on-primary border border-secondary/50 hover:bg-primary-container hover:border-secondary transition-all duration-state-change ease-state-change active:scale-95 disabled:opacity-50 disabled:pointer-events-none"
            >
              {submitting ? (
                <>
                  <span
                    className="material-symbols-outlined text-title-md animate-spin"
                    aria-hidden="true"
                  >
                    progress_activity
                  </span>
                  <span>Signing in…</span>
                </>
              ) : (
                <>
                  <span>Sign in</span>
                  <span
                    className="material-symbols-outlined text-title-md"
                    aria-hidden="true"
                  >
                    arrow_forward
                  </span>
                </>
              )}
            </button>
          </form>
        </div>

        {/* Footer note */}
        <p className="mt-gutter-lg text-center font-body text-body-sm text-on-surface-variant">
          {SITE_CONFIG.collegeName}
        </p>
      </div>
    </div>
  )
}
