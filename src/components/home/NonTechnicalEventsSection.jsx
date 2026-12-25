import { NON_TECHNICAL_EVENTS } from '../../data/events.js'
import { CampusClashCard } from './CampusClashCard.jsx'
import { EventCard } from './EventCard.jsx'

export function NonTechnicalEventsSection() {
  const standardEvents = NON_TECHNICAL_EVENTS.filter((ev) => !ev.isFeatured)
  const campusClash = NON_TECHNICAL_EVENTS.find((ev) => ev.isFeatured)

  return (
    <section
      id="non-technical-events"
      className="py-section-sm lg:py-section-lg bg-surface-container-low border-b border-outline-variant"
    >
      <div className="max-w-7xl mx-auto px-gutter-lg flex flex-col gap-gutter-xl">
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

        <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
          {standardEvents.map((event) => (
            <EventCard
              key={event.id}
              event={event}
              variant={event.accent === 'cyan' ? 'nontech-cyan' : 'nontech'}
              compact
            />
          ))}
        </div>

        {campusClash && <CampusClashCard event={campusClash} />}
      </div>
    </section>
  )
}
