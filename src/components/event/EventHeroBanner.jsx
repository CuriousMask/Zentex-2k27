import adFusionImg from '../../assets/images/events/ad-fusion.jpg'
import campusClashImg from '../../assets/images/events/campus-clash.jpg'
import codecraftImg from '../../assets/images/events/codecraft.jpg'
import digitalEscapeRoomImg from '../../assets/images/events/digital-escape-room.jpg'
import idea2webImg from '../../assets/images/events/idea2web.jpg'
import memoryBlitzImg from '../../assets/images/events/memory-blitz.jpg'
import newsnovaImg from '../../assets/images/events/newsnova.jpg'
import pixelBloomImg from '../../assets/images/events/pixel-bloom.jpg'
import { SITE_CONFIG } from '../../data/siteConfig.js'
import { Badge } from '../ui/Badge.jsx'
import { Button } from '../ui/Button.jsx'
import { Icon } from '../ui/Icon.jsx'
import { NoticeBanner } from '../ui/NoticeBanner.jsx'

const EVENT_IMAGES = {
  idea2web: idea2webImg,
  codecraft: codecraftImg,
  'digital-escape-room': digitalEscapeRoomImg,
  newsnova: newsnovaImg,
  'pixel-bloom': pixelBloomImg,
  'ad-fusion': adFusionImg,
  'memory-blitz': memoryBlitzImg,
  'campus-clash': campusClashImg,
}

export function EventHeroBanner({ event }) {
  const isViolet = event.accent === 'violet'
  const borderClass = isViolet ? 'border-tertiary/50' : 'border-secondary/40'
  const badgeVariant = isViolet ? 'nontech' : 'tech'
  const backTo =
    event.category === 'technical'
      ? '/#technical-events'
      : '/#non-technical-events'

  const firstTelemetryLabel = event.software ? 'Software & Format' : 'Team Size'
  const firstTelemetryValue = event.software
    ? `${event.software} • ${event.participationLabel}`
    : event.participationLabel

  return (
    <section
      className={`rounded-xl overflow-hidden bg-surface-container border ${borderClass} grid grid-cols-1 lg:grid-cols-12 items-stretch`}
    >
      <div className="lg:col-span-7 p-gutter-xl flex flex-col justify-between gap-gutter-lg">
        <div className="flex flex-col gap-gutter-md">
          <div className="flex flex-wrap items-center gap-gutter-sm">
            <Badge variant={badgeVariant}>{event.code}</Badge>
            <span className="font-mono text-label-sm text-on-surface-variant uppercase">
              {SITE_CONFIG.dateFull}
            </span>
          </div>

          <h1 className="font-display text-display-lg-mobile md:text-display-lg text-on-surface text-balance">
            {event.name}
          </h1>

          {event.tagline && (
            <p className="font-headline text-title-lg text-secondary text-balance">
              {event.tagline}
            </p>
          )}

          <p className="font-body text-body-lg text-on-surface-variant max-w-prose text-pretty">
            {event.description}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md pt-gutter-md border-t border-outline-variant">
          <div className="p-gutter-md rounded-lg bg-surface-container-low border border-outline-variant flex flex-col gap-gutter-xs">
            <span className="font-mono text-label-sm text-secondary uppercase">
              {firstTelemetryLabel}
            </span>
            <span className="font-headline text-title-md text-on-surface">
              {firstTelemetryValue}
            </span>
          </div>

          <div className="p-gutter-md rounded-lg bg-surface-container-low border border-outline-variant flex flex-col gap-gutter-xs">
            <span className="font-mono text-label-sm text-secondary uppercase">
              Duration
            </span>
            <span className="font-headline text-title-md text-on-surface">
              {event.duration}
            </span>
          </div>

          <div className="p-gutter-md rounded-lg bg-surface-container-low border border-outline-variant flex flex-col gap-gutter-xs">
            <span className="font-mono text-label-sm text-secondary uppercase">
              Event Venue
            </span>
            <span className="font-headline text-title-md text-on-surface text-balance">
              {event.venue}
            </span>
          </div>

          <div className="p-gutter-md rounded-lg bg-surface-container-low border border-secondary/40 flex flex-col gap-gutter-xs">
            <span className="font-mono text-label-sm text-secondary uppercase">
              Registration Fee
            </span>
            <span className="font-display text-title-md text-secondary tabular-nums">
              {event.feeLabel}
            </span>
          </div>
        </div>

        <div className="p-gutter-md rounded-lg bg-surface-container-low border border-secondary/30 grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-mono text-label-sm text-secondary uppercase">
              Eligible Departments
            </span>
            <span className="font-body text-body-md text-on-surface">
              {event.eligibleDepartmentsLabel}
            </span>
          </div>
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-mono text-label-sm text-secondary uppercase">
              Eligible Year
            </span>
            <span className="font-body text-body-md text-on-surface">
              {event.eligibleYearLabel}
            </span>
          </div>
        </div>

        <NoticeBanner variant="info">
          {event.paymentNotice ?? SITE_CONFIG.paymentPolicy}
        </NoticeBanner>

        <div className="flex flex-wrap items-center gap-gutter-md">
          <Button
            variant="primary"
            to={`/register?event=${event.slug}`}
            className="px-gutter-xl py-gutter-md"
          >
            <span className="text-label-lg">Register Now</span>
            <Icon name="bolt" className="text-title-md" />
          </Button>

          <Button variant="outline" to={backTo}>
            <Icon name="arrow_back" className="text-title-md" />
            <span className="text-label-lg">Back to Events</span>
          </Button>
        </div>
      </div>

      <div className="lg:col-span-5 relative min-h-72 bg-surface">
        <img
          src={EVENT_IMAGES[event.slug]}
          alt={`${event.name} Event Visual`}
          className="w-full h-full object-cover"
        />
      </div>
    </section>
  )
}
