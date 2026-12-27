import actingImg from '../../assets/images/fun-acting-dubbing.png'
import dancingImg from '../../assets/images/fun-dancing.png'
import doodleImg from '../../assets/images/fun-doodle-art.png'
import songFestImg from '../../assets/images/fun-song-fest.png'
import { FUN_EVENTS } from '../../data/funEvents.js'
import { AmbientGlow } from '../ui/AmbientGlow.jsx'

const FUN_IMAGES = {
  'doodle-art': doodleImg,
  'acting-funny-dubbing': actingImg,
  dancing: dancingImg,
  'song-fest': songFestImg,
}

export function FunEventsSection() {
  return (
    <section
      id="fun-events"
      className="relative overflow-hidden py-gutter-xl sm:py-section-sm lg:py-section-lg bg-gradient-to-b from-surface via-primary/15 to-surface border-b border-outline-variant"
    >
      <AmbientGlow color="primary" className="-top-24 -left-24 w-80 h-80" />
      <AmbientGlow color="secondary" className="-bottom-24 -right-24 w-80 h-80" />

      <div className="relative z-10 max-w-7xl mx-auto px-gutter-md sm:px-gutter-lg flex flex-col gap-gutter-lg sm:gap-gutter-xl">
        <div className="flex flex-col items-center text-center gap-gutter-sm">
          <span className="font-mono text-label-sm text-secondary uppercase tracking-wider">
            UNLEASH YOUR FUN SIDE!
          </span>
          <h2 className="font-display text-headline-lg-mobile md:text-display-lg text-on-surface text-balance">
            FUN <span className="text-secondary">EVENTS</span>
          </h2>
          <p className="font-body text-body-lg text-on-surface-variant max-w-xl text-pretty">
            A little creativity, a lot of energy and endless entertainment!
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-gutter-md lg:gap-gutter-lg items-stretch">
          {FUN_EVENTS.map((item) => (
            <article
              key={item.id}
              className="group relative aspect-[3/4] rounded-xl overflow-hidden bg-surface-container border border-secondary/35 hover:border-secondary shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/40 hover:-translate-y-1 transition-all duration-card-hover ease-card-hover"
            >
              <img
                src={FUN_IMAGES[item.id]}
                alt={item.alt}
                className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-surface via-surface/35 to-transparent pointer-events-none"
              />
              <div className="absolute inset-x-0 bottom-0 p-gutter-md sm:p-gutter-lg">
                <h3 className="font-headline text-title-md sm:text-title-lg text-on-surface text-balance">
                  {item.title}
                </h3>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
