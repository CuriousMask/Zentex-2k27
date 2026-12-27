import chiefGuestImg from '../../assets/images/chief-guest-john-wesley.png'
import { AmbientGlow } from '../ui/AmbientGlow.jsx'
import { Badge } from '../ui/Badge.jsx'

export function ChiefGuestSection() {
  return (
    <section
      id="chief-guest"
      className="relative overflow-hidden py-gutter-xl sm:py-section-sm lg:py-section-lg bg-gradient-to-br from-surface via-primary/20 to-surface-container-low border-b border-outline-variant"
    >
      <AmbientGlow color="primary" className="-top-28 -left-28 w-96 h-96" />
      <AmbientGlow color="secondary" className="-bottom-24 right-0 w-80 h-80" />

      <div className="relative z-10 max-w-7xl mx-auto px-gutter-md sm:px-gutter-lg grid grid-cols-1 lg:grid-cols-12 gap-gutter-md lg:gap-gutter-xl items-center">
        {/* Compact side-by-side header on mobile (360px+), full 5-col portrait on desktop */}
        <div className="lg:col-span-5 grid grid-cols-12 lg:block gap-gutter-md items-center">
          <div className="col-span-6 min-[480px]:col-span-5 relative max-w-lg mx-auto w-full group">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-2 rounded-2xl bg-gradient-to-tr from-primary/40 via-secondary/25 to-tertiary/20 blur-xl opacity-80"
            />
            <div className="relative rounded-xl overflow-hidden border border-secondary/50 bg-surface-container shadow-xl shadow-primary/30 aspect-[6/5]">
              <img
                src={chiefGuestImg}
                alt="John Wesley Samuel — Founder, Nexgen Innovator Solutions"
                className="w-full h-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.02]"
              />
            </div>
          </div>

          <div className="col-span-6 min-[480px]:col-span-7 flex flex-col gap-gutter-xs lg:hidden">
            <span className="font-mono text-[10px] text-secondary uppercase tracking-wider">
              CHIEF GUEST &amp; SPONSOR
            </span>
            <h2 className="font-display text-title-lg sm:text-headline-lg-mobile text-on-surface leading-tight">
              JOHN WESLEY SAMUEL
            </h2>
            <p className="font-headline text-body-sm sm:text-title-md text-soft-sky">
              Founder – Nexgen Innovator Solutions
            </p>
            <div className="pt-gutter-xs">
              <Badge variant="tech" className="text-[10px]">
                OFFICIAL SPONSOR
              </Badge>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 flex flex-col gap-gutter-md lg:gap-gutter-lg">
          <div className="hidden lg:flex flex-col gap-gutter-sm">
            <div className="flex flex-wrap items-center gap-gutter-sm">
              <span className="font-mono text-label-sm text-secondary uppercase tracking-wider">
                CHIEF GUEST &amp; SPONSOR
              </span>
              <Badge variant="tech">OFFICIAL SPONSOR – ZENTEX 2K27</Badge>
            </div>

            <h2 className="font-display text-headline-lg-mobile md:text-display-lg text-on-surface text-balance">
              JOHN WESLEY SAMUEL
            </h2>

            <p className="font-headline text-title-lg text-soft-sky text-balance">
              Founder – Nexgen Innovator Solutions
            </p>
          </div>

          <div className="p-gutter-md sm:p-gutter-xl rounded-xl bg-surface-container/80 backdrop-blur-sm border border-secondary/30 shadow-lg shadow-primary/20 flex flex-col gap-gutter-sm sm:gap-gutter-md">
            <p className="font-body text-body-md sm:text-body-lg text-on-surface-variant max-w-prose text-pretty">
              We are honoured to welcome Mr. John Wesley Samuel, Founder of
              Nexgen Innovator Solutions, as the Chief Guest and Official Sponsor
              of ZENTEX 2K27.
            </p>
            <p className="font-body text-body-sm sm:text-body-md text-on-surface-variant max-w-prose text-pretty">
              His association with our symposium reflects a commitment to
              encouraging innovation, creativity and technological growth among
              students.
            </p>
            <p className="hidden sm:block font-body text-body-md text-on-surface-variant max-w-prose text-pretty">
              We are delighted to have his presence and support as we bring
              together young minds to explore technology, showcase their talents
              and celebrate innovation.
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
