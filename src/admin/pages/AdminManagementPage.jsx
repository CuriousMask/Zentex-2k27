import { useCallback, useEffect, useState } from 'react'
import {
  createAdminApi,
  listAdminsApi,
  updateAdminRoleApi,
  updateAdminStatusApi,
} from '../../services/adminApi.js'
import { useAdminAuth } from '../contexts/AdminAuthContext.jsx'
import { useAdminPageTitle } from '../components/layout/AdminLayout.jsx'
import { getInputClasses } from '../../utils/formStyles.js'

const ROLES = ['super_admin', 'admin', 'viewer']
const ROLE_LABELS = { super_admin: 'Super Admin', admin: 'Admin', viewer: 'Viewer' }

function RolePill({ role }) {
  const cls = {
    super_admin: 'bg-primary/40 text-on-primary border-secondary/50',
    admin: 'bg-secondary-container text-on-secondary-container border-secondary/40',
    viewer: 'bg-surface-container text-on-surface-variant border-outline-variant',
  }[role] ?? 'bg-surface-container text-on-surface-variant border-outline-variant'
  return (
    <span className={`inline-flex px-gutter-sm py-0.5 rounded-full border font-mono text-label-sm uppercase ${cls}`}>
      {ROLE_LABELS[role] ?? role}
    </span>
  )
}

function AdminRow({ admin, isSelf, onStatusChange, onRoleChange }) {
  return (
    <tr className="border-b border-outline-variant hover:bg-surface-container/40 transition-colors">
      <td className="px-gutter-md py-gutter-sm">
        <div className="flex flex-col gap-gutter-xs">
          <span className="font-headline text-title-md text-on-surface">{admin.username}</span>
          <span className="font-mono text-label-sm text-on-surface-variant">{admin.email}</span>
        </div>
      </td>
      <td className="px-gutter-md py-gutter-sm">
        <RolePill role={admin.role} />
      </td>
      <td className="px-gutter-md py-gutter-sm">
        <span className={`font-mono text-label-sm uppercase ${admin.isActive ? 'text-success' : 'text-error'}`}>
          {admin.isActive ? 'Active' : 'Inactive'}
        </span>
      </td>
      <td className="px-gutter-md py-gutter-sm text-right">
        {!isSelf && (
          <div className="flex items-center justify-end gap-gutter-sm flex-wrap">
            <button
              type="button"
              onClick={() => onStatusChange(admin.id, !admin.isActive)}
              className="font-label text-label-sm text-on-surface-variant hover:text-secondary transition-colors"
            >
              {admin.isActive ? 'Deactivate' : 'Activate'}
            </button>
            <select
              value={admin.role}
              onChange={(e) => onRoleChange(admin.id, e.target.value)}
              className="rounded-md bg-surface-container-low border border-outline-variant text-on-surface font-mono text-label-sm px-gutter-sm py-gutter-xs focus:border-secondary transition-colors"
            >
              {ROLES.map((r) => (
                <option key={r} value={r}>{ROLE_LABELS[r]}</option>
              ))}
            </select>
          </div>
        )}
        {isSelf && (
          <span className="font-mono text-label-sm text-on-surface-variant">(you)</span>
        )}
      </td>
    </tr>
  )
}

export function AdminManagementPage() {
  useAdminPageTitle('Administrators')
  const { admin: self } = useAdminAuth()

  const [admins, setAdmins] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState('')

  const [creating, setCreating] = useState(false)
  const [form, setForm] = useState({ username: '', email: '', password: '', role: 'admin' })
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await listAdminsApi()
      setAdmins(data.admins ?? [])
    } catch (err) {
      setError(err?.message ?? 'Failed to load administrators.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  const handleStatusChange = async (id, isActive) => {
    setSuccess('')
    setError(null)
    try {
      const result = await updateAdminStatusApi(id, isActive)
      setAdmins((prev) => prev.map((a) => a.id === id ? result.admin : a))
      setSuccess(`${result.admin.username} ${isActive ? 'activated' : 'deactivated'}.`)
    } catch (err) {
      setError(err?.message ?? 'Update failed.')
    }
  }

  const handleRoleChange = async (id, role) => {
    setSuccess('')
    setError(null)
    try {
      const result = await updateAdminRoleApi(id, role)
      setAdmins((prev) => prev.map((a) => a.id === id ? result.admin : a))
      setSuccess(`${result.admin.username} role updated to ${ROLE_LABELS[role]}.`)
    } catch (err) {
      setError(err?.message ?? 'Update failed.')
    }
  }

  const handleCreate = async (e) => {
    e.preventDefault()
    setFormError('')
    setSubmitting(true)
    try {
      const result = await createAdminApi(form)
      setAdmins((prev) => [...prev, result.admin])
      setSuccess(`Administrator "${result.admin.username}" created.`)
      setForm({ username: '', email: '', password: '', role: 'admin' })
      setCreating(false)
    } catch (err) {
      setFormError(err?.message ?? 'Create failed.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="max-w-5xl mx-auto px-gutter-md sm:px-gutter-lg py-gutter-lg sm:py-section-sm flex flex-col gap-gutter-lg sm:gap-gutter-xl">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <span className="font-mono text-label-sm text-secondary uppercase">Super Admin Only</span>
          <h1 className="hidden lg:block font-display text-headline-lg text-on-surface">Administrators</h1>
        </div>
        <button
          type="button"
          onClick={() => { setCreating((v) => !v); setFormError('') }}
          className="inline-flex items-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded-full bg-primary text-on-primary border border-secondary/50 font-label text-label-lg hover:bg-primary-container transition-colors shrink-0"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            {creating ? 'close' : 'person_add'}
          </span>
          {creating ? 'Cancel' : 'New Administrator'}
        </button>
      </div>

      {/* Create form */}
      {creating && (
        <div className="p-gutter-md sm:p-gutter-xl rounded-xl bg-surface-container border border-secondary/40 flex flex-col gap-gutter-md">
          <span className="font-mono text-label-sm text-secondary uppercase">Create Administrator</span>
          <form onSubmit={handleCreate} className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-lg text-on-surface">Username *</span>
              <input type="text" required value={form.username} onChange={(e) => setForm((f) => ({ ...f, username: e.target.value }))} placeholder="admin_username" className={getInputClasses(false)} />
            </label>
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-lg text-on-surface">Email *</span>
              <input type="email" required value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} placeholder="admin@zentex.in" className={getInputClasses(false)} />
            </label>
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-lg text-on-surface">Password *</span>
              <input type="password" required value={form.password} onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))} placeholder="Min 12 chars, letters+digits+symbol" className={getInputClasses(false)} />
            </label>
            <label className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-lg text-on-surface">Role</span>
              <select value={form.role} onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))} className={getInputClasses(false)}>
                {ROLES.map((r) => <option key={r} value={r}>{ROLE_LABELS[r]}</option>)}
              </select>
            </label>
            {formError && (
              <div className="sm:col-span-2 p-gutter-sm rounded-md border bg-error/15 border-error flex items-center gap-gutter-sm">
                <span className="material-symbols-outlined text-title-md text-error shrink-0" aria-hidden="true">error</span>
                <span className="font-body text-body-sm text-on-surface">{formError}</span>
              </div>
            )}
            <div className="sm:col-span-2 flex justify-end">
              <button type="submit" disabled={submitting} className="inline-flex items-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded-full bg-primary text-on-primary border border-secondary/50 font-label text-label-lg hover:bg-primary-container transition-colors disabled:opacity-50">
                {submitting ? 'Creating…' : 'Create Administrator'}
              </button>
            </div>
          </form>
        </div>
      )}

      {success && (
        <div className="p-gutter-md rounded-md border bg-primary/25 border-secondary/50 flex items-center gap-gutter-sm">
          <span className="material-symbols-outlined text-title-lg text-secondary shrink-0" aria-hidden="true">check_circle</span>
          <span className="font-body text-body-sm text-on-surface">{success}</span>
        </div>
      )}
      {error && (
        <div role="alert" className="p-gutter-md rounded-md border bg-error/15 border-error flex items-center gap-gutter-sm">
          <span className="material-symbols-outlined text-title-lg text-error shrink-0" aria-hidden="true">error</span>
          <span className="font-body text-body-sm text-on-surface">{error}</span>
        </div>
      )}

      {loading ? (
        <div className="py-section-sm flex items-center justify-center gap-gutter-md">
          <span className="material-symbols-outlined text-headline-md text-secondary animate-spin" aria-hidden="true">progress_activity</span>
          <span className="font-body text-body-md text-on-surface-variant">Loading…</span>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-outline-variant">
          <table className="w-full text-left">
            <thead className="bg-surface-container-low">
              <tr>
                <th className="px-gutter-md py-gutter-sm font-mono text-label-sm text-on-surface-variant uppercase">Administrator</th>
                <th className="px-gutter-md py-gutter-sm font-mono text-label-sm text-on-surface-variant uppercase">Role</th>
                <th className="px-gutter-md py-gutter-sm font-mono text-label-sm text-on-surface-variant uppercase">Status</th>
                <th className="px-gutter-md py-gutter-sm" aria-label="Actions" />
              </tr>
            </thead>
            <tbody>
              {admins.map((a) => (
                <AdminRow
                  key={a.id}
                  admin={a}
                  isSelf={a.id === self?.id}
                  onStatusChange={handleStatusChange}
                  onRoleChange={handleRoleChange}
                />
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
