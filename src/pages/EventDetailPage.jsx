import { useParams } from 'react-router-dom'
import { EventCoordinatorsCard } from '../components/event/EventCoordinatorsCard.jsx'
import { EventEvaluationCard } from '../components/event/EventEvaluationCard.jsx'
import { EventGuidelinesCard } from '../components/event/EventGuidelinesCard.jsx'
import { EventHeroBanner } from '../components/event/EventHeroBanner.jsx'
import { PageLayout } from '../components/layout/PageLayout.jsx'
import { Badge } from '../components/ui/Badge.jsx'
import { Button } from '../components/ui/Button.jsx'
import { Icon } from '../components/ui/Icon.jsx'
import { getEventBySlug } from '../data/events.js'
import { SITE_CONFIG } from '../data/siteConfig.js'

export function EventDetailPage() {
  const { slug } = useParams()
  const event = getEventBySlug(slug)

  if (!event) {
    return (
      <PageLayout navMode="inner" backTo="/#technical-events">
        <section className="max-w-4xl mx-auto px-gutter-lg py-section-lg flex flex-col items-center text-center gap-gutter-lg">
          <Badge variant="nontech">404 // Event Not Found</Badge>
          <h1 className="font-display text-display-lg-mobile md:text-display-lg text-on-surface">
            Event Not Found
          </h1>
          <p className="font-body text-body-lg text-on-surface-variant max-w-prose">
            The requested ZENTEX 2K27 event could not be found. Please return to
            the events list.
          </p>
          <Button variant="primary" to={SITE_CONFIG.routes.home}>
            <Icon name="home" className="text-title-md" />
            <span>Back to Homepage</span>
          </Button>
        </section>
      </PageLayout>
    )
  }

  const backTo =
    event.category === 'technical'
      ? '/#technical-events'
      : '/#non-technical-events'
  const activeSection =
    event.category === 'technical'
      ? '#technical-events'
      : '#non-technical-events'

  return (
    <PageLayout
      navMode="inner"
      activeSection={activeSection}
      backTo={backTo}
    >
      <div className="max-w-7xl mx-auto px-gutter-md sm:px-gutter-lg py-gutter-lg sm:py-section-sm flex flex-col gap-gutter-lg sm:gap-gutter-xl">
        <EventHeroBanner event={event} />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg sm:gap-gutter-xl items-start">
          <EventGuidelinesCard
            event={event}
            fullWidth={event.slug === 'campus-clash'}
          />
          {event.slug !== 'campus-clash' && <EventEvaluationCard event={event} />}
        </div>

        <EventCoordinatorsCard coordinators={event.coordinators} />
      </div>
    </PageLayout>
  )
}
