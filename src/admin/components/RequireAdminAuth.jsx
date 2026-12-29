import { Navigate, useLocation } from 'react-router-dom'
import { useAdminAuth } from '../contexts/AdminAuthContext.jsx'

/**
 * Guards all /admin/* routes except /admin/login.
 * While session-restoration is in-flight, renders a spinner rather than
 * redirecting so a hard browser refresh does not bounce an authenticated user
 * to login. On confirmed unauthenticated state it redirects to the login page
 * carrying the originating path in `location.state` and an optional `reason`
 * query param set by the caller.
 */
export function RequireAdminAuth({ children, redirectReason = null }) {
  const { admin, isLoading } = useAdminAuth()
  const location = useLocation()

  if (isLoading) {
    return (
      <div className="min-h-screen bg-surface flex items-center justify-center">
        <div className="flex flex-col items-center gap-gutter-md">
          <span
            className="material-symbols-outlined text-secondary text-display-lg animate-spin"
            aria-label="Loading admin session"
          >
            progress_activity
          </span>
          <span className="font-mono text-label-sm text-on-surface-variant uppercase">
            Restoring session…
          </span>
        </div>
      </div>
    )
  }

  if (!admin) {
    const loginUrl = `/admin/login${redirectReason ? `?reason=${redirectReason}` : ''}`
    return (
      <Navigate
        to={loginUrl}
        state={{ from: location }}
        replace
      />
    )
  }

  return children
}
