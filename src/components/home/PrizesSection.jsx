import { SITE_CONFIG } from '../../data/siteConfig.js'
import { Icon } from '../ui/Icon.jsx'

export function PrizesSection() {
  return (
    <section
      id="prizes"
      className="py-gutter-xl sm:py-section-sm lg:py-section-lg bg-surface-container-low border-b border-outline-variant"
    >
      <div className="max-w-7xl mx-auto px-gutter-md sm:px-gutter-lg flex flex-col gap-gutter-md sm:gap-gutter-xl">
        <div className="flex flex-col items-center text-center gap-gutter-xs sm:gap-gutter-sm">
          <span className="font-mono text-label-sm text-secondary uppercase">
            Honors &amp; Awards
          </span>
          <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface">
            Prizes and Recognition
          </h2>
          <p className="hidden sm:block font-body text-body-md text-on-surface-variant max-w-xl text-pretty">
            Excellence on the ZENTEX 2K27 stage is rewarded with official podium
            medals and verified participation credentials.
          </p>
        </div>

        {/* Compact Mobile 3-Medal Row */}
        <div className="grid grid-cols-3 gap-gutter-sm md:hidden">
          <article className="flex flex-col items-center text-center gap-gutter-xs p-gutter-sm rounded-xl bg-gradient-to-b from-primary/40 to-surface-container border border-secondary">
            <div className="w-10 h-10 rounded-full bg-secondary text-on-secondary flex items-center justify-center">
              <Icon name="trophy" className="text-title-lg" />
            </div>
            <span className="font-mono text-[10px] text-secondary uppercase">
              1st Place
            </span>
            <h3 className="font-headline text-title-md text-on-surface leading-tight">
              Gold Medal
            </h3>
          </article>

          <article className="flex flex-col items-center text-center gap-gutter-xs p-gutter-sm rounded-xl bg-surface-container border border-outline-variant">
            <div className="w-10 h-10 rounded-full bg-secondary-container border border-secondary/50 flex items-center justify-center text-secondary">
              <Icon name="workspace_premium" className="text-title-lg" />
            </div>
            <span className="font-mono text-[10px] text-soft-sky uppercase">
              2nd Place
            </span>
            <h3 className="font-headline text-title-md text-on-surface leading-tight">
              Silver Medal
            </h3>
          </article>

          <article className="flex flex-col items-center text-center gap-gutter-xs p-gutter-sm rounded-xl bg-surface-container border border-outline-variant">
            <div className="w-10 h-10 rounded-full bg-tertiary-container border border-tertiary/50 flex items-center justify-center text-tertiary">
              <Icon name="military_tech" className="text-title-lg" />
            </div>
            <span className="font-mono text-[10px] text-soft-sky uppercase">
              3rd Place
            </span>
            <h3 className="font-headline text-title-md text-on-surface leading-tight">
              Bronze Medal
            </h3>
          </article>
        </div>

        {/* Desktop Podium Cards */}
        <div className="hidden md:grid md:grid-cols-3 gap-gutter-lg items-stretch">
          <article className="flex flex-col items-center text-center gap-gutter-md p-gutter-xl rounded-xl bg-surface-container border border-outline-variant md:mt-gutter-lg">
            <div className="w-14 h-14 rounded-full bg-secondary-container border border-secondary/50 flex items-center justify-center text-secondary">
              <Icon name="workspace_premium" className="text-headline-md" />
            </div>
            <span className="font-mono text-label-sm text-soft-sky uppercase">
              2nd Place
            </span>
            <h3 className="font-headline text-title-lg text-on-surface">
              Silver Medal
            </h3>
            <p className="font-body text-body-md text-on-surface-variant">
              Awarded to the runner-up across Technical and Non-Technical
              competitions.
            </p>
          </article>

          <article className="flex flex-col items-center text-center gap-gutter-md p-gutter-xl rounded-xl bg-gradient-to-b from-primary/40 to-surface-container border border-secondary">
            <div className="w-16 h-16 rounded-full bg-secondary text-on-secondary flex items-center justify-center">
              <Icon name="trophy" className="text-headline-lg" />
            </div>
            <span className="font-mono text-label-sm text-secondary uppercase">
              1st Place // Champion
            </span>
            <h3 className="font-headline text-headline-md text-on-surface">
              Gold Medal
            </h3>
            <p className="font-body text-body-md text-on-surface-variant">
              Highest distinction awarded to the top-performing winner of each
              event.
            </p>
          </article>

          <article className="flex flex-col items-center text-center gap-gutter-md p-gutter-xl rounded-xl bg-surface-container border border-outline-variant md:mt-gutter-lg">
            <div className="w-14 h-14 rounded-full bg-tertiary-container border border-tertiary/50 flex items-center justify-center text-tertiary">
              <Icon name="military_tech" className="text-headline-md" />
            </div>
            <span className="font-mono text-label-sm text-soft-sky uppercase">
              3rd Place
            </span>
            <h3 className="font-headline text-title-lg text-on-surface">
              Bronze Medal
            </h3>
            <p className="font-body text-body-md text-on-surface-variant">
              Awarded to the third-place finalist for standout performance.
            </p>
          </article>
        </div>

        {/* Certificate for All Participants */}
        <div className="p-gutter-md sm:p-gutter-xl rounded-xl bg-primary/25 border border-secondary/40 flex flex-col sm:flex-row items-center justify-between gap-gutter-sm sm:gap-gutter-lg">
          <div className="flex items-center gap-gutter-sm sm:gap-gutter-md">
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-secondary-container text-secondary flex items-center justify-center shrink-0">
              <Icon name="verified" className="text-title-md sm:text-title-lg" />
            </div>
            <div className="flex flex-col gap-gutter-xs">
              <h3 className="font-headline text-title-md sm:text-title-lg text-on-surface">
                Certificate for All Participants
              </h3>
              <p className="hidden sm:block font-body text-body-md text-on-surface-variant">
                Every verified participant receives an official ZENTEX 2K27
                participation certificate from {SITE_CONFIG.collegeName}.
              </p>
            </div>
          </div>
          <span className="font-mono text-[10px] sm:text-label-sm text-secondary uppercase shrink-0">
            Verified Credential
          </span>
        </div>
      </div>
    </section>
  )
}
