import { useEffect, useState } from 'react'
import { getRegistrationStats } from '../../services/adminApi.js'

function StatCard({ icon, iconCls, label, value, loading }) {
  return (
    <div className="flex items-center gap-gutter-md p-gutter-md sm:p-gutter-lg rounded-xl bg-surface-container border border-outline-variant">
      <div className={`w-10 h-10 sm:w-12 sm:h-12 rounded-full flex items-center justify-center shrink-0 ${iconCls}`}>
        <span
          className="material-symbols-outlined text-title-lg"
          aria-hidden="true"
        >
          {icon}
        </span>
      </div>
      <div className="flex flex-col gap-gutter-xs min-w-0">
        <span className="font-mono text-label-sm text-on-surface-variant uppercase">
          {label}
        </span>
        {loading ? (
          <span
            className="material-symbols-outlined text-title-md text-on-surface-variant animate-spin"
            aria-hidden="true"
          >
            progress_activity
          </span>
        ) : (
          <span className="font-display text-headline-md text-on-surface tabular-nums">
            {typeof value === 'number' ? value.toLocaleString() : '—'}
          </span>
        )}
      </div>
    </div>
  )
}

export function StatsSummary() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    async function load() {
      try {
        const data = await getRegistrationStats()
        if (!cancelled) setStats(data)
      } catch {
        // non-fatal; cards show '—'
        if (!cancelled) setStats({ pending: null, verified: null, rejected: null, total: null })
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    load()
    return () => { cancelled = true }
  }, [])

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-gutter-sm sm:gap-gutter-md">
      <StatCard
        icon="schedule"
        iconCls="bg-primary/30 text-secondary"
        label="Pending"
        value={stats?.pending ?? null}
        loading={loading}
      />
      <StatCard
        icon="check_circle"
        iconCls="bg-success/20 text-success"
        label="Verified"
        value={stats?.verified ?? null}
        loading={loading}
      />
      <StatCard
        icon="cancel"
        iconCls="bg-error/20 text-error"
        label="Rejected"
        value={stats?.rejected ?? null}
        loading={loading}
      />
      <StatCard
        icon="people"
        iconCls="bg-tertiary-container text-on-tertiary-container"
        label="Total"
        value={stats?.total ?? null}
        loading={loading}
      />
    </div>
  )
}
