import { isStudentEligibleForEvent, NON_TECHNICAL_EVENTS, TECHNICAL_EVENTS } from '../../data/events.js'
import { Button } from '../ui/Button.jsx'
import { Icon } from '../ui/Icon.jsx'
import { NoticeBanner } from '../ui/NoticeBanner.jsx'

function EventCheckboxCard({ event, selected, eligible, onToggle }) {
  const borderClass = !eligible
    ? 'border-outline-variant/60 bg-surface-container-low/50 opacity-65 cursor-not-allowed'
    : selected
      ? 'border-secondary bg-primary/25 cursor-pointer'
      : 'border-outline-variant bg-surface-container-low hover:border-secondary cursor-pointer'

  const iconName = !eligible
    ? 'block'
    : selected
      ? 'check_box'
      : 'check_box_outline_blank'

  const iconClass = !eligible
    ? 'text-error'
    : selected
      ? 'text-secondary'
      : 'text-on-surface-variant'

  return (
    <button
      type="button"
      disabled={!eligible}
      aria-pressed={selected}
      onClick={() => eligible && onToggle(event.id)}
      className={`p-gutter-lg rounded-lg border-2 text-left flex items-start gap-gutter-md transition-colors duration-state-change ${borderClass}`}
    >
      <Icon name={iconName} className={`${iconClass} text-title-lg shrink-0 mt-0.5`} />
      <div className="flex flex-col gap-gutter-xs flex-1">
        <div className="flex flex-wrap items-center justify-between gap-gutter-xs">
          <span className="font-mono text-label-sm text-secondary uppercase">
            {event.participationLabel}
          </span>
          <span className="font-mono text-label-sm text-secondary tabular-nums">
            Fee: {event.feeLabel}
          </span>
        </div>
        <span className="font-headline text-title-md text-on-surface">
          {event.name}
        </span>
        <span className="font-body text-body-sm text-on-surface-variant">
          {event.cardSummary}
        </span>
        <span className="font-mono text-label-sm text-soft-sky/80">
          Eligible: {event.eligibleDepartmentsLabel} ({event.eligibleYearLabel})
        </span>
        {!eligible && (
          <span className="font-body text-body-sm text-error">
            Not eligible for your selected department/academic year.
          </span>
        )}
      </div>
    </button>
  )
}

export function Step3EventSelect({
  student,
  categories,
  selectedEventIds,
  hasTeamEvents,
  showError,
  onToggleEvent,
  onPrev,
  onNext,
}) {
  const showTech = categories.includes('technical')
  const showNonTech = categories.includes('non-technical')

  return (
    <section className="p-gutter-md sm:p-gutter-xl rounded-xl bg-surface-container border border-outline-variant flex flex-col gap-gutter-md sm:gap-gutter-lg">
      <div className="flex flex-col gap-gutter-xs">
        <span className="font-mono text-label-sm text-secondary uppercase">
          Step 03 // Event Selection
        </span>
        <h2 className="font-headline text-headline-md text-on-surface">
          Choose Your Events
        </h2>
        <p className="font-body text-body-md text-on-surface-variant">
          Select one or more competitions from your chosen categories. Fun
          Events are not part of this registration portal.
        </p>
      </div>

      {showTech && (
        <div className="flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between border-b border-outline-variant pb-gutter-xs">
            <span className="font-mono text-label-sm text-secondary uppercase">
              Technical Events (4)
            </span>
            <span className="font-body text-body-sm text-on-surface-variant">
              Multi-select enabled
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
            {TECHNICAL_EVENTS.map((ev) => (
              <EventCheckboxCard
                key={ev.id}
                event={ev}
                selected={selectedEventIds.includes(ev.id)}
                eligible={isStudentEligibleForEvent(student, ev)}
                onToggle={onToggleEvent}
              />
            ))}
          </div>
        </div>
      )}

      {showNonTech && (
        <div className="flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between border-b border-outline-variant pb-gutter-xs">
            <span className="font-mono text-label-sm text-on-tertiary-container uppercase">
              Non-Technical Events (4)
            </span>
            <span className="font-body text-body-sm text-on-surface-variant">
              Includes Campus Clash Squad
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
            {NON_TECHNICAL_EVENTS.map((ev) => (
              <EventCheckboxCard
                key={ev.id}
                event={ev}
                selected={selectedEventIds.includes(ev.id)}
                eligible={isStudentEligibleForEvent(student, ev)}
                onToggle={onToggleEvent}
              />
            ))}
          </div>
        </div>
      )}

      {showError && (
        <NoticeBanner variant="error">
          Please select at least one eligible event before proceeding.
        </NoticeBanner>
      )}

      <div className="pt-gutter-md border-t border-outline-variant flex items-center justify-between">
        <button
          type="button"
          onClick={onPrev}
          className="inline-flex items-center gap-gutter-xs font-label text-label-lg text-on-surface-variant hover:text-secondary cursor-pointer"
        >
          <Icon name="arrow_back" className="text-title-md" />
          <span>Previous</span>
        </button>

        <Button
          variant="primary"
          onClick={onNext}
          className="px-gutter-xl py-gutter-md"
        >
          <span className="text-label-lg">
            {hasTeamEvents
              ? 'Next: Build Your Team'
              : 'Next: Review Registration'}
          </span>
          <Icon name="arrow_forward" className="text-title-md" />
        </Button>
      </div>
    </section>
  )
}
