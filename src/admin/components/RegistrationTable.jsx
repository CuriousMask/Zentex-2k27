import { Link } from 'react-router-dom'
import { RegistrationStatusBadge } from './RegistrationStatusBadge.jsx'
import { ADMIN_ROUTES } from '../../data/adminConfig.js'

function formatDate(iso) {
  if (!iso) return '—'
  const d = new Date(iso)
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  })
}

function truncateUuid(uuid) {
  if (!uuid || uuid.length < 8) return uuid
  return `${uuid.slice(0, 8)}…`
}

function RegistrationCard({ reg }) {
  const detailPath = ADMIN_ROUTES.registrationDetail.replace(':id', reg.registrationId)

  return (
    <div className="p-gutter-md rounded-xl bg-surface-container border border-outline-variant hover:border-secondary/60 transition-colors">
      <div className="flex items-start justify-between gap-gutter-sm flex-wrap">
        <div className="flex flex-col gap-gutter-xs min-w-0">
          <span className="font-headline text-title-md text-on-surface">
            {reg.student.name}
          </span>
          <span className="font-mono text-label-sm text-on-surface-variant">
            {reg.student.registerNumber} · {reg.student.department}
          </span>
        </div>
        <RegistrationStatusBadge status={reg.status} />
      </div>

      <div className="mt-gutter-sm flex flex-wrap items-center gap-gutter-xs">
        {(reg.events ?? []).map((code) => (
          <span
            key={code}
            className="px-gutter-sm py-0.5 rounded-full bg-primary/20 border border-secondary/30 font-mono text-label-sm text-on-secondary-container uppercase"
          >
            {code}
          </span>
        ))}
      </div>

      <div className="mt-gutter-sm pt-gutter-sm border-t border-outline-variant flex items-center justify-between gap-gutter-sm flex-wrap">
        <div className="flex gap-gutter-md">
          <span className="font-mono text-label-sm text-on-surface-variant">
            ₹{reg.totalFee} offline
          </span>
          <span className="font-mono text-label-sm text-on-surface-variant">
            {formatDate(reg.createdAt)}
          </span>
        </div>
        <Link
          to={detailPath}
          className="inline-flex items-center gap-gutter-xs font-label text-label-sm text-secondary hover:text-on-surface transition-colors"
        >
          <span>View details</span>
          <span className="material-symbols-outlined text-body-md" aria-hidden="true">
            arrow_forward
          </span>
        </Link>
      </div>
    </div>
  )
}

function TableRow({ reg }) {
  const detailPath = ADMIN_ROUTES.registrationDetail.replace(':id', reg.registrationId)

  return (
    <tr className="border-b border-outline-variant hover:bg-surface-container/50 transition-colors">
      <td className="px-gutter-md py-gutter-sm">
        <div className="flex flex-col gap-gutter-xs">
          <span className="font-headline text-title-md text-on-surface">{reg.student.name}</span>
          <span className="font-mono text-label-sm text-on-surface-variant">{reg.student.registerNumber}</span>
        </div>
      </td>
      <td className="px-gutter-md py-gutter-sm hidden sm:table-cell">
        <span className="font-body text-body-sm text-on-surface-variant">
          {reg.student.department}
        </span>
      </td>
      <td className="px-gutter-md py-gutter-sm hidden md:table-cell">
        <div className="flex flex-wrap gap-gutter-xs">
          {(reg.events ?? []).map((code) => (
            <span
              key={code}
              className="px-gutter-xs py-0.5 rounded bg-primary/20 border border-secondary/30 font-mono text-label-sm text-on-secondary-container"
            >
              {code}
            </span>
          ))}
        </div>
      </td>
      <td className="px-gutter-md py-gutter-sm">
        <RegistrationStatusBadge status={reg.status} />
      </td>
      <td className="px-gutter-md py-gutter-sm hidden lg:table-cell">
        <span className="font-mono text-label-sm text-on-surface-variant">
          {formatDate(reg.createdAt)}
        </span>
      </td>
      <td className="px-gutter-md py-gutter-sm text-right">
        <Link
          to={detailPath}
          className="inline-flex items-center gap-gutter-xs font-label text-label-sm text-secondary hover:text-on-surface transition-colors whitespace-nowrap"
          aria-label={`View details for ${reg.student.name}`}
        >
          <span>Details</span>
          <span className="material-symbols-outlined text-body-md" aria-hidden="true">
            arrow_forward
          </span>
        </Link>
      </td>
    </tr>
  )
}

function PaginationBar({ page, pageSize, totalCount, onPageChange }) {
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize))
  if (totalPages <= 1) return null

  const startItem = (page - 1) * pageSize + 1
  const endItem = Math.min(page * pageSize, totalCount)

  return (
    <div className="flex items-center justify-between gap-gutter-md flex-wrap pt-gutter-md border-t border-outline-variant">
      <span className="font-mono text-label-sm text-on-surface-variant">
        {startItem}–{endItem} of {totalCount}
      </span>
      <div className="flex items-center gap-gutter-sm">
        <button
          type="button"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          aria-label="Previous page"
          className="w-9 h-9 flex items-center justify-center rounded-lg border border-outline-variant text-on-surface-variant hover:border-secondary hover:text-secondary transition-colors disabled:opacity-40 disabled:pointer-events-none"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            chevron_left
          </span>
        </button>

        <span className="font-mono text-label-sm text-on-surface">
          {page} / {totalPages}
        </span>

        <button
          type="button"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= totalPages}
          aria-label="Next page"
          className="w-9 h-9 flex items-center justify-center rounded-lg border border-outline-variant text-on-surface-variant hover:border-secondary hover:text-secondary transition-colors disabled:opacity-40 disabled:pointer-events-none"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            chevron_right
          </span>
        </button>
      </div>
    </div>
  )
}

export function RegistrationTable({
  registrations,
  page,
  pageSize,
  totalCount,
  loading,
  onPageChange,
}) {
  if (loading) {
    return (
      <div className="py-section-sm flex items-center justify-center gap-gutter-md text-on-surface-variant">
        <span className="material-symbols-outlined text-headline-md text-secondary animate-spin" aria-hidden="true">
          progress_activity
        </span>
        <span className="font-body text-body-md">Loading registrations…</span>
      </div>
    )
  }

  if (registrations.length === 0) {
    return (
      <div className="py-section-sm flex flex-col items-center gap-gutter-md text-center text-on-surface-variant">
        <span className="material-symbols-outlined text-display-lg text-on-surface-variant/40" aria-hidden="true">
          inbox
        </span>
        <span className="font-body text-body-lg">No registrations match the current filters.</span>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-gutter-md">
      {/* Desktop table */}
      <div className="hidden md:block overflow-x-auto rounded-xl border border-outline-variant">
        <table className="w-full text-left">
          <thead className="bg-surface-container-low">
            <tr>
              <th className="px-gutter-md py-gutter-sm font-mono text-label-sm text-on-surface-variant uppercase">
                Student
              </th>
              <th className="px-gutter-md py-gutter-sm font-mono text-label-sm text-on-surface-variant uppercase hidden sm:table-cell">
                Department
              </th>
              <th className="px-gutter-md py-gutter-sm font-mono text-label-sm text-on-surface-variant uppercase hidden md:table-cell">
                Events
              </th>
              <th className="px-gutter-md py-gutter-sm font-mono text-label-sm text-on-surface-variant uppercase">
                Status
              </th>
              <th className="px-gutter-md py-gutter-sm font-mono text-label-sm text-on-surface-variant uppercase hidden lg:table-cell">
                Submitted
              </th>
              <th className="px-gutter-md py-gutter-sm" aria-label="Actions" />
            </tr>
          </thead>
          <tbody>
            {registrations.map((reg) => (
              <TableRow key={reg.registrationId} reg={reg} />
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile card list */}
      <div className="md:hidden flex flex-col gap-gutter-sm">
        {registrations.map((reg) => (
          <RegistrationCard key={reg.registrationId} reg={reg} />
        ))}
      </div>

      <PaginationBar
        page={page}
        pageSize={pageSize}
        totalCount={totalCount}
        onPageChange={onPageChange}
      />
    </div>
  )
}
