import { NON_TECHNICAL_EVENTS } from '../../data/events.js'
import { EventCard } from './EventCard.jsx'

export function NonTechnicalEventsSection() {
  return (
    <section
      id="non-technical-events"
      className="py-gutter-xl sm:py-section-sm lg:py-section-lg bg-surface-container-low border-b border-outline-variant"
    >
      <div className="max-w-7xl mx-auto px-gutter-md sm:px-gutter-lg flex flex-col gap-gutter-lg sm:gap-gutter-xl">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-sm">
            <span className="font-mono text-label-sm text-on-tertiary-container uppercase">
              04 Creative &amp; Competitive Arenas
            </span>
            <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
              Non-Technical Events
            </h2>
          </div>
          <p className="font-body text-body-md text-on-surface-variant max-w-md text-pretty">
            Creativity, strategy, and our flagship Campus Clash championship —
            four non-technical events built for high energy.
          </p>
        </div>

        <div className="grid grid-cols-1 min-[420px]:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-gutter-sm sm:gap-gutter-lg items-stretch">
          {NON_TECHNICAL_EVENTS.map((event, index) => (
            <EventCard
              key={event.id}
              event={event}
              sequenceNumber={String(index + 5).padStart(2, '0')}
            />
          ))}
        </div>
      </div>
    </section>
  )
}
