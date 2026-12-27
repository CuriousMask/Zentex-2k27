import { TECHNICAL_EVENTS } from '../../data/events.js'
import { EventCard } from './EventCard.jsx'

export function TechnicalEventsSection() {
  return (
    <section
      id="technical-events"
      className="py-gutter-xl sm:py-section-sm lg:py-section-lg bg-surface border-b border-outline-variant"
    >
      <div className="max-w-7xl mx-auto px-gutter-md sm:px-gutter-lg flex flex-col gap-gutter-lg sm:gap-gutter-xl">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-sm">
            <span className="font-mono text-label-sm text-secondary uppercase">
              04 Core Competitions
            </span>
            <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
              Technical Events
            </h2>
          </div>
          <p className="font-body text-body-md text-on-surface-variant max-w-md text-pretty">
            Four distinct technical arenas crafted to challenge logic,
            architecture, and rapid execution.
          </p>
        </div>

        <div className="grid grid-cols-1 min-[420px]:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-gutter-sm sm:gap-gutter-lg items-stretch">
          {TECHNICAL_EVENTS.map((event, index) => (
            <EventCard
              key={event.id}
              event={event}
              sequenceNumber={String(index + 1).padStart(2, '0')}
            />
          ))}
        </div>
      </div>
    </section>
  )
}
