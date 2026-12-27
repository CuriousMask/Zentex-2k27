import { Navigate, useLocation } from 'react-router-dom'
import { useAdminAuth } from '../contexts/AdminAuthContext.jsx'
import { ADMIN_ROUTES } from '../../data/adminConfig.js'

/**
 * Guards all /admin/* routes except /admin/login.
 * While the session-restoration fetch is in-flight, renders a full-screen
 * loader using existing design tokens. Never redirects during loading so
 * a hard browser refresh doesn't bounce an authenticated user to login.
 */
export function RequireAdminAuth({ children }) {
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
    return (
      <Navigate
        to="/admin/login"
        state={{ from: location }}
        replace
      />
    )
  }

  return children
}
