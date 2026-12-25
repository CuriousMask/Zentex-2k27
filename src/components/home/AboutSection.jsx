import aboutSculptureImg from '../../assets/images/about-sculpture.jpg'
import { SITE_CONFIG } from '../../data/siteConfig.js'
import { Icon } from '../ui/Icon.jsx'

export function AboutSection() {
  return (
    <section
      id="about"
      className="relative overflow-hidden py-gutter-xl sm:py-section-sm lg:py-section-lg bg-surface-container-low border-b border-outline-variant"
    >
      {/* Integrated overlapping sphere artwork */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 lg:inset-y-0 lg:left-0 lg:w-1/2 z-0 overflow-hidden"
      >
        <img
          src={aboutSculptureImg}
          alt=""
          className="w-full h-full object-cover opacity-25 lg:opacity-45"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-surface-container-low/40 via-surface-container-low/80 to-surface-container-low" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-gutter-md sm:px-gutter-lg flex flex-col lg:items-end">
        <div className="w-full lg:w-7/12 flex flex-col gap-gutter-md sm:gap-gutter-lg">
          <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-mono text-label-sm text-secondary uppercase">
                About The Symposium
              </span>
              <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface text-balance">
                ABOUT ZENTEX 2K27
              </h2>
            </div>

            <div className="px-gutter-md py-gutter-sm rounded-lg bg-primary/90 border border-secondary/40 text-on-primary">
              <p className="font-mono text-[10px] sm:text-label-sm uppercase text-soft-sky">
                {SITE_CONFIG.themeYear}
              </p>
              <p className="font-headline text-title-md text-on-primary">
                {SITE_CONFIG.themeTitle}
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-gutter-sm sm:gap-gutter-md max-w-prose">
            <p className="font-body text-body-md sm:text-body-lg text-on-surface-variant text-pretty">
              ZENTEX 2K27 is a celebration of technology, creativity and
              innovation, bringing together talented minds to explore ideas and
              showcase their abilities.
            </p>
            <p className="font-body text-body-sm sm:text-body-md text-on-surface-variant text-pretty">
              Organised by the {SITE_CONFIG.departmentName}, it offers an
              exciting platform to demonstrate technical skills, creative
              thinking, problem-solving and teamwork through eight engaging
              events.
            </p>
            <p className="font-body text-body-md sm:text-body-lg text-on-surface font-bold text-pretty">
              <strong>
                ZENTEX 2K27 — Where Every Idea Has Potential and Every Talent
                Deserves a Stage.
              </strong>
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm sm:gap-gutter-md pt-gutter-xs">
            <article className="flex flex-col gap-gutter-xs p-gutter-md sm:p-gutter-lg rounded-lg bg-surface-container/90 backdrop-blur-sm border border-outline-variant">
              <Icon name="account_balance" className="text-secondary text-title-lg" />
              <h3 className="font-headline text-title-md text-on-surface">
                {SITE_CONFIG.collegeName}
              </h3>
              <p className="font-body text-body-sm text-on-surface-variant">
                Committed to academic excellence, digital transformation, and
                nurturing next-generation technology leaders.
              </p>
            </article>

            <article className="flex flex-col gap-gutter-xs p-gutter-md sm:p-gutter-lg rounded-lg bg-surface-container/90 backdrop-blur-sm border border-outline-variant">
              <Icon name="memory" className="text-secondary text-title-lg" />
              <h3 className="font-headline text-title-md text-on-surface">
                {SITE_CONFIG.departmentName}
              </h3>
              <p className="font-body text-body-sm text-on-surface-variant">
                Organizing ZENTEX 2K27 to bridge foundational computer science
                and computer application with modern software, AI, and creative
                problem solving.
              </p>
            </article>
          </div>
        </div>
      </div>
    </section>
  )
}
