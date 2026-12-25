import aboutSculptureImg from '../../assets/images/about-sculpture.jpg'
import { SITE_CONFIG } from '../../data/siteConfig.js'
import { Icon } from '../ui/Icon.jsx'

export function AboutSection() {
  return (
    <section
      id="about"
      className="py-section-sm lg:py-section-lg bg-surface-container-low border-b border-outline-variant"
    >
      <div className="max-w-7xl mx-auto px-gutter-lg grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
        <div className="lg:col-span-5 relative">
          <div className="rounded-xl overflow-hidden border border-primary/50 bg-surface-container">
            <img
              src={aboutSculptureImg}
              alt="Abstract 3D technology and digital innovation sculpture"
              className="w-full h-72 lg:h-96 object-cover"
            />
          </div>
          <div className="mt-gutter-md p-gutter-lg rounded-lg bg-primary/90 border border-secondary/40 text-on-primary">
            <p className="font-mono text-label-sm uppercase text-soft-sky mb-gutter-xs">
              {SITE_CONFIG.themeYear}
            </p>
            <p className="font-headline text-title-lg text-on-primary">
              {SITE_CONFIG.themeTitle}
            </p>
          </div>
        </div>

        <div className="lg:col-span-7 flex flex-col gap-gutter-lg">
          <div className="flex flex-col gap-gutter-sm">
            <span className="font-mono text-label-sm text-secondary uppercase">
              About The Symposium
            </span>
            <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-surface text-balance">
              ABOUT ZENTEX 2K27
            </h2>
          </div>

          <div className="flex flex-col gap-gutter-md max-w-prose">
            <p className="font-body text-body-lg text-on-surface-variant text-pretty">
              ZENTEX 2K27 is a celebration of technology, creativity and
              innovation, bringing together talented minds to explore ideas and
              showcase their abilities.
            </p>
            <p className="font-body text-body-md text-on-surface-variant text-pretty">
              Organised by the {SITE_CONFIG.departmentName}, it offers an
              exciting platform to demonstrate technical skills, creative
              thinking, problem-solving and teamwork through eight engaging
              events.
            </p>
            <p className="font-body text-body-md text-on-surface-variant text-pretty">
              From coding and digital innovation to creative challenges and
              entertainment, ZENTEX is where talent meets opportunity.
            </p>
            <p className="font-body text-body-lg text-on-surface font-bold text-pretty">
              <strong>
                ZENTEX 2K27 — Where Every Idea Has Potential and Every Talent
                Deserves a Stage.
              </strong>
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md pt-gutter-sm">
            <article className="flex flex-col gap-gutter-sm p-gutter-lg rounded-lg bg-surface-container border border-outline-variant">
              <Icon name="account_balance" className="text-secondary text-title-lg" />
              <h3 className="font-headline text-title-md text-on-surface">
                {SITE_CONFIG.collegeName}
              </h3>
              <p className="font-body text-body-sm text-on-surface-variant">
                Committed to academic excellence, digital transformation, and
                nurturing next-generation technology leaders.
              </p>
            </article>

            <article className="flex flex-col gap-gutter-sm p-gutter-lg rounded-lg bg-surface-container border border-outline-variant">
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
