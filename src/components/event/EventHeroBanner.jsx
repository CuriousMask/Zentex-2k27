import { SITE_CONFIG } from '../../data/siteConfig.js'
import { Badge } from '../ui/Badge.jsx'
import { Button } from '../ui/Button.jsx'
import { Icon } from '../ui/Icon.jsx'

export function EventHeroBanner({ event }) {
  const isViolet = event.accent === 'violet'
  const borderClass = isViolet ? 'border-tertiary/50' : 'border-secondary/40'
  const badgeVariant = isViolet ? 'nontech' : 'tech'
  const backTo =
    event.category === 'technical'
      ? '/#technical-events'
      : '/#non-technical-events'

  return (
    <section
      className={`rounded-xl bg-surface-container border ${borderClass} p-gutter-md sm:p-gutter-xl flex flex-col gap-gutter-md`}
    >
      <div className="flex flex-wrap items-center gap-gutter-sm">
        <Badge variant={badgeVariant}>{event.code}</Badge>
        <span className="font-mono text-label-sm text-on-surface-variant uppercase">
          {SITE_CONFIG.dateFull}
        </span>
      </div>

      <h1 className="font-display text-display-lg-mobile md:text-display-lg text-on-surface text-balance">
        {event.name}
      </h1>

      <div className="flex flex-wrap items-center gap-gutter-sm sm:gap-gutter-md pt-gutter-xs">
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
    </section>
  )
}
