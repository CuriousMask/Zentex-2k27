import { useCallback, useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { getRegistration, setRegistrationStatus } from '../../services/adminApi.js'
import { useAdminAuth } from '../contexts/AdminAuthContext.jsx'
import { useAdminPageTitle } from '../components/layout/AdminLayout.jsx'
import { RegistrationStatusBadge } from '../components/RegistrationStatusBadge.jsx'
import { VerifyRejectModal } from '../components/VerifyRejectModal.jsx'
import { ADMIN_ROUTES, WRITE_ROLES } from '../../data/adminConfig.js'

function formatDate(iso) {
  if (!iso) return '—'
  return new Date(iso).toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
    hour12: true,
  })
}

function InfoRow({ label, value }) {
  if (!value) return null
  return (
    <div className="flex flex-col gap-gutter-xs">
      <span className="font-mono text-label-sm text-on-surface-variant uppercase">
        {label}
      </span>
      <span className="font-body text-body-md text-on-surface">{value}</span>
    </div>
  )
}

function StudentCard({ student }) {
  return (
    <section className="p-gutter-md sm:p-gutter-xl rounded-xl bg-surface-container border border-outline-variant">
      <div className="flex items-center justify-between border-b border-outline-variant pb-gutter-md mb-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <span className="font-mono text-label-sm text-secondary uppercase">
            Student Details
          </span>
          <h2 className="font-headline text-headline-md text-on-surface">
            {student.name}
          </h2>
        </div>
        <span
          className="material-symbols-outlined text-secondary text-headline-md"
          aria-hidden="true"
        >
          person
        </span>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
        <InfoRow label="Register Number" value={student.registerNumber} />
        <InfoRow label="Department" value={student.department} />
        <InfoRow label="Academic Year" value={student.academicYear} />
        <InfoRow label="Phone" value={student.phone} />
        <InfoRow label="Email" value={student.email} />
      </div>
    </section>
  )
}

function MemberRow({ member, index }) {
  const isPlayer = member.role === 'player'
  const isLeader = member.role === 'leader'
  return (
    <div className="p-gutter-sm rounded-lg bg-surface-container-low border border-outline-variant flex flex-col gap-gutter-xs">
      <div className="flex items-center justify-between gap-gutter-sm flex-wrap">
        <span className="font-headline text-title-md text-on-surface">
          {isPlayer ? `Player ${index + 1}` : isLeader ? 'Team Leader' : `Member ${index + 1}`}
          {member.fullName ? ` — ${member.fullName}` : ''}
        </span>
        {isLeader && (
          <span className="px-gutter-sm py-0.5 rounded-full bg-secondary-container text-on-secondary-container border border-secondary/30 font-mono text-label-sm uppercase">
            Leader
          </span>
        )}
      </div>
      {!isPlayer && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-xs">
          {member.registerNumber && (
            <span className="font-mono text-label-sm text-on-surface-variant">
              Reg: {member.registerNumber}
            </span>
          )}
          {member.department && (
            <span className="font-body text-body-sm text-on-surface-variant">
              {member.department}
            </span>
          )}
          {member.academicYear && (
            <span className="font-body text-body-sm text-on-surface-variant">
              {member.academicYear}
            </span>
          )}
          {member.phone && (
            <span className="font-mono text-label-sm text-on-surface-variant">
              {member.phone}
            </span>
          )}
        </div>
      )}
      {isPlayer && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-xs">
          {member.inGameName && (
            <span className="font-body text-body-sm text-on-surface-variant">
              IGN: <strong className="text-secondary">{member.inGameName}</strong>
            </span>
          )}
          {member.gameUid && (
            <span className="font-mono text-label-sm text-on-surface-variant">
              UID: {member.gameUid}
            </span>
          )}
        </div>
      )}
    </div>
  )
}

function EventCard({ event }) {
  const leaders = event.members?.filter((m) => m.role === 'leader') ?? []
  const others = event.members?.filter((m) => m.role !== 'leader') ?? []

  return (
    <div className="p-gutter-md rounded-xl bg-surface-container border border-outline-variant flex flex-col gap-gutter-md">
      <div className="flex items-start justify-between gap-gutter-sm flex-wrap border-b border-outline-variant pb-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <span className="font-mono text-label-sm text-secondary uppercase">
            {event.code}
          </span>
          <h3 className="font-headline text-title-lg text-on-surface">
            {event.name}
          </h3>
          <div className="flex flex-wrap gap-gutter-sm">
            <span className="font-body text-body-sm text-on-surface-variant">
              {event.feeLabel}
            </span>
            {event.teamName && (
              <span className="font-mono text-label-sm text-on-surface-variant">
                Team: <strong className="text-on-surface">{event.teamName}</strong>
              </span>
            )}
          </div>
        </div>
        <RegistrationStatusBadge status={event.status} />
      </div>

      {event.members && event.members.length > 0 && (
        <div className="flex flex-col gap-gutter-sm">
          <span className="font-mono text-label-sm text-on-surface-variant uppercase">
            {leaders.length > 0 ? 'Team Roster' : 'Players'}
          </span>
          <div className="flex flex-col gap-gutter-xs">
            {leaders.map((m, i) => (
              <MemberRow key={`leader-${i}`} member={m} index={i} />
            ))}
            {others.map((m, i) => (
              <MemberRow key={`member-${i}`} member={m} index={i} />
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function VerificationCard({ verification }) {
  if (!verification?.verifiedAt) return null
  return (
    <div className="p-gutter-md rounded-xl bg-surface-container border border-outline-variant">
      <span className="font-mono text-label-sm text-secondary uppercase block mb-gutter-md">
        Verification Record
      </span>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
        <InfoRow label="Verified By" value={verification.verifiedBy} />
        <InfoRow label="Verified At" value={formatDate(verification.verifiedAt)} />
        {verification.note && (
          <div className="sm:col-span-2">
            <InfoRow label="Note" value={verification.note} />
          </div>
        )}
      </div>
    </div>
  )
}

export function AdminRegistrationDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { admin } = useAdminAuth()
  const canWrite = WRITE_ROLES.has(admin?.role)

  const [registration, setRegistration] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [modal, setModal] = useState(null) // 'verify' | 'reject' | null
  const [actionError, setActionError] = useState('')
  const [actionSuccess, setActionSuccess] = useState('')

  useAdminPageTitle(registration?.student?.name ?? 'Registration Detail')

  const fetchDetail = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await getRegistration(id)
      setRegistration(data.registration)
    } catch (err) {
      setError(err?.message ?? 'Failed to load registration.')
    } finally {
      setLoading(false)
    }
  }, [id])

  useEffect(() => { fetchDetail() }, [fetchDetail])

  const handleAction = async (action, note) => {
    setActionError('')
    setActionSuccess('')
    try {
      const result = await setRegistrationStatus(id, action, note)
      setRegistration((prev) =>
        prev
          ? {
              ...prev,
              status: result.status,
              verification: { ...prev.verification, verifiedAt: result.verifiedAt },
            }
          : prev,
      )
      setActionSuccess(
        `Registration ${action === 'verify' ? 'verified' : 'rejected'} successfully.`,
      )
      setModal(null)
    } catch (err) {
      setActionError(err?.message ?? 'Action failed. Please try again.')
      setModal(null)
    }
  }

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center gap-gutter-md text-on-surface-variant">
        <span className="material-symbols-outlined text-headline-md text-secondary animate-spin" aria-hidden="true">
          progress_activity
        </span>
        <span className="font-body text-body-md">Loading registration…</span>
      </div>
    )
  }

  if (error) {
    return (
      <div className="max-w-2xl mx-auto px-gutter-md py-section-sm flex flex-col gap-gutter-lg">
        <div
          role="alert"
          className="p-gutter-md rounded-md border bg-error/15 border-error flex items-start gap-gutter-sm"
        >
          <span className="material-symbols-outlined text-title-lg text-error shrink-0 mt-0.5" aria-hidden="true">
            error
          </span>
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-body text-body-sm text-on-surface">{error}</span>
            <button
              type="button"
              onClick={fetchDetail}
              className="font-label text-label-sm text-secondary hover:underline w-fit"
            >
              Try again
            </button>
          </div>
        </div>
        <button
          type="button"
          onClick={() => navigate(ADMIN_ROUTES.registrations)}
          className="inline-flex items-center gap-gutter-xs font-label text-label-lg text-on-surface-variant hover:text-secondary transition-colors"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            arrow_back
          </span>
          Back to Registrations
        </button>
      </div>
    )
  }

  if (!registration) return null

  const isPending = registration.status === 'pending'

  return (
    <>
      <div className="max-w-4xl mx-auto px-gutter-md sm:px-gutter-lg py-gutter-lg sm:py-section-sm flex flex-col gap-gutter-lg sm:gap-gutter-xl">
        {/* Back link */}
        <button
          type="button"
          onClick={() => navigate(ADMIN_ROUTES.registrations)}
          className="inline-flex items-center gap-gutter-xs font-label text-label-lg text-on-surface-variant hover:text-secondary transition-colors w-fit"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            arrow_back
          </span>
          Back to Registrations
        </button>

        {/* Header */}
        <section className="p-gutter-md sm:p-gutter-xl rounded-xl bg-gradient-to-br from-primary/30 via-surface-container to-surface-container border border-secondary/40 flex flex-col gap-gutter-md">
          <div className="flex flex-wrap items-start justify-between gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-mono text-label-sm text-secondary uppercase">
                Registration ID
              </span>
              <h1 className="font-display text-display-lg-mobile text-on-surface text-balance">
                {registration.student.name}
              </h1>
              <span className="font-mono text-label-sm text-on-surface-variant break-all">
                {registration.registrationId}
              </span>
            </div>
            <RegistrationStatusBadge status={registration.status} />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-gutter-sm pt-gutter-md border-t border-outline-variant">
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-mono text-label-sm text-on-surface-variant uppercase">Total Fee</span>
              <span className="font-display text-title-md text-secondary tabular-nums">
                ₹{registration.totalFee}
              </span>
            </div>
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-mono text-label-sm text-on-surface-variant uppercase">Events</span>
              <span className="font-display text-title-md text-on-surface tabular-nums">
                {registration.events?.length ?? 0}
              </span>
            </div>
            <div className="flex flex-col gap-gutter-xs col-span-2">
              <span className="font-mono text-label-sm text-on-surface-variant uppercase">Submitted</span>
              <span className="font-body text-body-md text-on-surface">
                {formatDate(registration.createdAt)}
              </span>
            </div>
          </div>
        </section>

        {/* Success message */}
        {actionSuccess && (
          <div className="p-gutter-md rounded-md border bg-primary/25 border-secondary/50 flex items-center gap-gutter-sm">
            <span className="material-symbols-outlined text-title-lg text-secondary shrink-0" aria-hidden="true">
              check_circle
            </span>
            <span className="font-body text-body-sm text-on-surface">{actionSuccess}</span>
          </div>
        )}

        {/* Action error */}
        {actionError && (
          <div role="alert" className="p-gutter-md rounded-md border bg-error/15 border-error flex items-center gap-gutter-sm">
            <span className="material-symbols-outlined text-title-lg text-error shrink-0" aria-hidden="true">
              error
            </span>
            <span className="font-body text-body-sm text-on-surface">{actionError}</span>
          </div>
        )}

        {/* Verify/Reject actions (admin and super_admin roles only; pending only) */}
        {canWrite && isPending && (
          <section className="p-gutter-md sm:p-gutter-lg rounded-xl bg-surface-container border border-outline-variant flex flex-col sm:flex-row items-start sm:items-center justify-between gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-mono text-label-sm text-secondary uppercase">
                Admin Actions
              </span>
              <span className="font-body text-body-sm text-on-surface-variant">
                Review the registration and approve or reject it. The student's slot
                in the duplicate-prevention index unlocks if rejected.
              </span>
            </div>
            <div className="flex gap-gutter-md shrink-0">
              <button
                type="button"
                onClick={() => { setActionError(''); setModal('reject') }}
                className="inline-flex items-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded-full border border-error/60 font-label text-label-lg text-error hover:bg-error/15 transition-colors duration-state-change"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  cancel
                </span>
                Reject
              </button>
              <button
                type="button"
                onClick={() => { setActionError(''); setModal('verify') }}
                className="inline-flex items-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded-full border bg-primary text-on-primary border-secondary/50 font-label text-label-lg hover:bg-primary-container transition-colors duration-state-change"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  check_circle
                </span>
                Verify
              </button>
            </div>
          </section>
        )}

        {/* Verification record */}
        {registration.verification?.verifiedAt && (
          <VerificationCard verification={registration.verification} />
        )}

        {/* Student card */}
        <StudentCard student={registration.student} />

        {/* Events + team rosters */}
        {registration.events && registration.events.length > 0 && (
          <section className="flex flex-col gap-gutter-md">
            <span className="font-mono text-label-sm text-on-surface-variant uppercase">
              Registered Events
            </span>
            <div className="flex flex-col gap-gutter-md">
              {registration.events.map((event) => (
                <EventCard key={event.code} event={event} />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Modal */}
      {modal && (
        <VerifyRejectModal
          action={modal}
          studentName={registration.student.name}
          onConfirm={handleAction}
          onCancel={() => setModal(null)}
        />
      )}
    </>
  )
}
