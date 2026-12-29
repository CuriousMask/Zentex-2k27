import { Link, NavLink } from 'react-router-dom'
import { useState } from 'react'
import { useAdminAuth } from '../../contexts/AdminAuthContext.jsx'
import { ADMIN_ROUTES } from '../../../data/adminConfig.js'
import zentexLogo from '../../../assets/images/zentex-logo.webp.png'
import { SITE_CONFIG } from '../../../data/siteConfig.js'

function RoleBadge({ role }) {
  const labels = {
    super_admin: { label: 'Super Admin', cls: 'bg-primary/40 text-on-primary border-secondary/50' },
    admin: { label: 'Admin', cls: 'bg-secondary-container text-on-secondary-container border-secondary/40' },
    viewer: { label: 'Viewer', cls: 'bg-surface-container text-on-surface-variant border-outline-variant' },
  }
  const { label, cls } = labels[role] ?? labels.viewer
  return (
    <span className={`inline-flex px-gutter-sm py-0.5 rounded-full border font-mono text-label-sm uppercase ${cls}`}>
      {label}
    </span>
  )
}

function NavItem({ to, icon, label }) {
  return (
    <NavLink
      to={to}
      end={to === ADMIN_ROUTES.dashboard}
      className={({ isActive }) =>
        `flex items-center gap-gutter-sm px-gutter-md py-gutter-sm rounded-lg font-label text-label-lg transition-colors duration-state-change ${
          isActive
            ? 'bg-primary/30 text-on-surface border border-secondary/40'
            : 'text-on-surface-variant hover:bg-surface-container hover:text-secondary'
        }`
      }
    >
      <span className="material-symbols-outlined text-title-md" aria-hidden="true">
        {icon}
      </span>
      <span>{label}</span>
    </NavLink>
  )
}

export function AdminSidebar({ onClose }) {
  const { admin, logout } = useAdminAuth()
  const [loggingOut, setLoggingOut] = useState(false)

  const handleLogout = async () => {
    setLoggingOut(true)
    try {
      await logout()
      // Navigation to /admin/login?reason=logged_out is handled by logout()
    } finally {
      setLoggingOut(false)
    }
  }

  return (
    <aside className="flex flex-col h-full bg-surface-container-low border-r border-outline-variant">
      {/* Brand header */}
      <div className="flex items-center justify-between px-gutter-lg py-gutter-md border-b border-outline-variant shrink-0">
        <Link
          to={ADMIN_ROUTES.registrations}
          className="flex items-center gap-gutter-sm group"
          onClick={onClose}
          aria-label="Admin Dashboard home"
        >
          <img
            src={zentexLogo}
            alt="ZENTEX 2K27 logo"
            className="w-8 h-8 object-contain shrink-0"
          />
          <span className="flex flex-col">
            <span className="font-display text-title-md text-on-surface tracking-tight">
              {SITE_CONFIG.brandName}{' '}
              <span className="text-secondary">{SITE_CONFIG.edition}</span>
            </span>
            <span className="font-mono text-label-sm text-on-surface-variant">
              Admin Portal
            </span>
          </span>
        </Link>

        {/* Close button — mobile only */}
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation"
            className="lg:hidden w-9 h-9 flex items-center justify-center rounded-lg text-on-surface-variant hover:text-secondary hover:bg-surface-container transition-colors"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              close
            </span>
          </button>
        )}
      </div>

      {/* Nav links */}
      <nav aria-label="Admin navigation" className="flex-1 overflow-y-auto px-gutter-md py-gutter-md flex flex-col gap-gutter-xs">
      <NavItem to={ADMIN_ROUTES.registrations} icon="how_to_reg" label="Registrations" />
        <NavItem to={ADMIN_ROUTES.export} icon="download" label="Export" />
        {admin?.role === 'super_admin' && (
          <NavItem to={ADMIN_ROUTES.admins} icon="manage_accounts" label="Administrators" />
        )}
      </nav>

      {/* Admin identity + logout */}
      <div className="px-gutter-md py-gutter-md border-t border-outline-variant flex flex-col gap-gutter-sm shrink-0">
        {admin && (
          <div className="flex flex-col gap-gutter-xs px-gutter-sm py-gutter-sm rounded-lg bg-surface-container">
            <div className="flex items-center justify-between gap-gutter-xs flex-wrap">
              <span className="font-headline text-title-md text-on-surface truncate">
                {admin.username}
              </span>
              <RoleBadge role={admin.role} />
            </div>
            <span className="font-mono text-label-sm text-on-surface-variant truncate">
              {admin.email}
            </span>
          </div>
        )}

        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
          className="w-full flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm rounded-lg border border-outline-variant font-label text-label-lg text-on-surface-variant hover:border-error hover:text-error transition-colors duration-state-change disabled:opacity-50"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            logout
          </span>
          <span>{loggingOut ? 'Logging out…' : 'Logout'}</span>
        </button>
      </div>
    </aside>
  )
}
