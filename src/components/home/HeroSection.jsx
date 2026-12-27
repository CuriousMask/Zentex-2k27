import { SITE_CONFIG } from '../../data/siteConfig.js'
import { AmbientGlow } from '../ui/AmbientGlow.jsx'
import { Badge } from '../ui/Badge.jsx'
import { Button } from '../ui/Button.jsx'
import { Icon } from '../ui/Icon.jsx'
import { OrbitalVisual } from './OrbitalVisual.jsx'

export function HeroSection({ onRegisterClick }) {
  return (
    <section
      id="home"
      className="relative overflow-hidden bg-gradient-to-b from-surface via-surface-container-low to-surface border-b border-outline-variant"
    >
      <AmbientGlow color="primary" className="-top-24 -left-24 w-96 h-96" />
      <AmbientGlow color="secondary" className="top-12 right-0 w-96 h-96" />
      <AmbientGlow color="tertiary" className="bottom-0 left-1/3 w-80 h-80" />

      <OrbitalVisual />

      <div className="max-w-7xl mx-auto px-gutter-md sm:px-gutter-lg py-gutter-xl sm:py-section-sm lg:py-section-lg relative z-10">
        <div className="max-w-2xl flex flex-col items-start gap-gutter-lg">
          <div className="flex flex-wrap items-center gap-gutter-sm">
            <Badge variant="status" dot className="tabular-nums">
              {SITE_CONFIG.dateFull}
            </Badge>
            <span className="font-mono text-label-sm text-on-surface-variant uppercase">
              {SITE_CONFIG.departmentName}
            </span>
          </div>

          <div className="flex flex-col gap-gutter-md">
            <h1 className="font-display text-display-xl-mobile md:text-display-xl text-on-surface text-balance">
              {SITE_CONFIG.brandName}{' '}
              <span className="text-secondary">{SITE_CONFIG.edition}</span>
            </h1>
            <p className="font-headline text-headline-md text-soft-sky text-balance">
              {SITE_CONFIG.tagline}
            </p>
            <p className="font-body text-body-lg text-on-surface-variant max-w-prose text-pretty">
              A flagship technology and innovation symposium hosted by{' '}
              {SITE_CONFIG.collegeName} — uniting coders, creators, strategists,
              and competitors on one futuristic stage.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-gutter-md pt-gutter-sm">
            <Button
              variant="primary"
              onClick={onRegisterClick}
              className="px-gutter-xl py-gutter-md"
            >
              <span className="text-label-lg">Register Now</span>
              <Icon name="bolt" className="text-title-md" />
            </Button>

            <Button
              variant="secondary"
              href="#technical-events"
              className="px-gutter-xl py-gutter-md"
            >
              <span className="text-label-lg">Explore Events</span>
              <Icon name="arrow_downward" className="text-title-md" />
            </Button>
          </div>

          <div className="grid grid-cols-3 gap-gutter-sm sm:gap-gutter-lg pt-gutter-md sm:pt-gutter-lg border-t border-outline-variant w-full max-w-lg">
            <div className="flex flex-col gap-gutter-xs min-w-0">
              <span className="font-display text-headline-md text-secondary tabular-nums">
                04
              </span>
              <span className="font-mono text-label-sm text-on-surface-variant uppercase leading-snug break-words">
                Technical
              </span>
            </div>
            <div className="flex flex-col gap-gutter-xs min-w-0">
              <span className="font-display text-headline-md text-on-surface tabular-nums">
                04
              </span>
              <span className="font-mono text-label-sm text-on-surface-variant uppercase leading-snug break-words">
                Non-Tech + Campus Clash
              </span>
            </div>
            <div className="flex flex-col gap-gutter-xs min-w-0">
              <span className="font-display text-headline-md text-tertiary tabular-nums">
                TOP 3
              </span>
              <span className="font-mono text-label-sm text-on-surface-variant uppercase leading-snug break-words">
                Medals &amp; Certs
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
