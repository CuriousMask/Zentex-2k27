/**
 * Admin route constants and reference data for the Phase 4D dashboard.
 * Kept separate from siteConfig.js so the public bundle never imports admin code.
 */
export const ADMIN_ROUTES = {
  login: '/admin/login',
  dashboard: '/admin',
  registrations: '/admin/registrations',
  registrationDetail: '/admin/registrations/:id',
  export: '/admin/export',
  admins: '/admin/admins',
}

export const REGISTRATION_STATUSES = ['pending', 'verified', 'rejected']

export const STATUS_LABELS = {
  pending: 'Pending',
  verified: 'Verified',
  rejected: 'Rejected',
}

/** Roles that may verify or reject registrations. */
export const WRITE_ROLES = new Set(['super_admin', 'admin'])
