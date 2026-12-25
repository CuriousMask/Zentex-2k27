import { Link } from 'react-router-dom'
import { Icon } from '../ui/Icon.jsx'

const SURFACE_CLASSES = {
  gradient:
    'bg-gradient-to-br from-primary/35 via-surface-container to-surface-container border-secondary/40 hover:border-secondary',
  'primary-border':
    'bg-surface-container border-primary/50 hover:border-secondary',
  'surface-low':
    'bg-surface-container-low border-outline-variant hover:border-secondary',
  'top-bar':
    'bg-surface-container border-outline-variant hover:border-secondary relative overflow-hidden',
  nontech:
    'bg-surface-container border-outline-variant hover:border-tertiary',
  'nontech-cyan':
    'bg-surface-container border-outline-variant hover:border-secondary',
}

export function EventCard({ event, variant = 'surface-low', compact = false }) {
  const spanClass =
    event.homeSpan === 7
      ? 'md:col-span-7'
      : event.homeSpan === 5
        ? 'md:col-span-5'
        : ''

  const padClass = compact ? 'p-gutter-lg' : 'p-gutter-xl'
  const titleClass = compact ? 'text-title-lg' : 'text-headline-md'
  const iconSizeClass = compact ? 'text-title-lg' : 'text-headline-md'
  const isViolet = event.accent === 'violet'
  const badgeTextClass = isViolet ? 'text-on-tertiary-container' : 'text-secondary'
  const iconColorClass = isViolet ? 'text-on-tertiary-container' : 'text-secondary'

  const footerMeta =
    event.category === 'technical'
      ? `${event.participationLabel} • ${event.duration} • ${event.venue} • ${event.feeLabel}`
      : `${event.duration} • ${event.venue} • ${event.feeLabel}`

  return (
    <article
      className={`${spanClass} flex flex-col justify-between gap-gutter-lg ${padClass} rounded-xl border hover:-translate-y-1 transition-transform duration-card-hover ease-card-hover ${
        SURFACE_CLASSES[variant] ?? SURFACE_CLASSES['surface-low']
      }`.trim()}
    >
      {variant === 'top-bar' && (
        <div className="h-1 w-full bg-gradient-to-r from-primary to-secondary absolute top-0 left-0" />
      )}

      <div className="flex flex-col gap-gutter-md">
        <div className="flex items-center justify-between gap-gutter-sm">
          {compact ? (
            <span className={`font-mono text-label-sm ${badgeTextClass} uppercase`}>
              {event.code} • {event.feeLabel}
            </span>
          ) : (
            <span className="font-mono text-label-sm text-secondary uppercase px-gutter-md py-gutter-xs rounded-full bg-secondary-container border border-secondary/30">
              {event.code} • {event.feeLabel}
            </span>
          )}
          <Icon name={event.icon} className={`${iconColorClass} ${iconSizeClass}`} />
        </div>

        <h3 className={`font-headline ${titleClass} text-on-surface`}>
          {event.name}
        </h3>

        <p className="font-body text-body-md text-on-surface-variant max-w-prose">
          {event.cardSummary}
        </p>

        <p className="font-mono text-label-sm text-on-surface-variant">
          Eligible: {event.eligibleDepartmentsLabel} ({event.eligibleYearLabel})
        </p>
      </div>

      <footer className="pt-gutter-md border-t border-outline-variant flex items-center justify-between gap-gutter-sm">
        <span className="font-mono text-label-sm text-soft-sky uppercase">
          {footerMeta}
        </span>
        <Link
          to={`/events/${event.slug}`}
          className="inline-flex items-center gap-gutter-xs font-label text-label-lg text-secondary hover:text-on-surface transition-colors duration-state-change shrink-0"
        >
          <span>Explore Details</span>
          <Icon name="arrow_forward" className="text-title-md" />
        </Link>
      </footer>
    </article>
  )
}
