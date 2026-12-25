import { Link } from 'react-router-dom'
import adFusionImg from '../../assets/images/events/ad-fusion.jpg'
import campusClashImg from '../../assets/images/events/campus-clash.jpg'
import codecraftImg from '../../assets/images/events/codecraft.jpg'
import digitalEscapeRoomImg from '../../assets/images/events/digital-escape-room.jpg'
import idea2webImg from '../../assets/images/events/idea2web.jpg'
import memoryBlitzImg from '../../assets/images/events/memory-blitz.jpg'
import newsnovaImg from '../../assets/images/events/newsnova.jpg'
import pixelBloomImg from '../../assets/images/events/pixel-bloom.jpg'
import { Icon } from '../ui/Icon.jsx'

const EVENT_CARD_IMAGES = {
  idea2web: idea2webImg,
  codecraft: codecraftImg,
  'digital-escape-room': digitalEscapeRoomImg,
  newsnova: newsnovaImg,
  'pixel-bloom': pixelBloomImg,
  'ad-fusion': adFusionImg,
  'memory-blitz': memoryBlitzImg,
  'campus-clash': campusClashImg,
}

export function EventCard({ event, sequenceNumber }) {
  const bgImage = EVENT_CARD_IMAGES[event.slug]
  const isViolet = event.accent === 'violet'
  const borderClass = isViolet
    ? 'border-outline-variant hover:border-tertiary'
    : 'border-outline-variant hover:border-secondary'
  const numberClass = isViolet ? 'text-on-tertiary-container' : 'text-secondary'

  return (
    <article
      className={`relative overflow-hidden flex flex-col justify-between gap-gutter-sm sm:gap-gutter-md p-gutter-md sm:p-gutter-lg rounded-xl bg-surface-container border ${borderClass} hover:-translate-y-1 transition-transform duration-card-hover ease-card-hover`}
    >
      {bgImage && (
        <>
          <img
            src={bgImage}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-25"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-surface-container via-surface-container/85 to-surface-container/65"
          />
        </>
      )}

      <div className="relative z-10 flex flex-col gap-gutter-xs sm:gap-gutter-sm">
        <span
          className={`font-mono text-label-sm ${numberClass} uppercase tabular-nums`}
        >
          {sequenceNumber}
        </span>

        <h3 className="font-headline text-title-md sm:text-title-lg text-on-surface leading-snug">
          {event.name}
        </h3>

        <p className="font-body text-body-sm sm:text-body-md text-on-surface-variant line-clamp-2">
          {event.cardSummary}
        </p>
      </div>

      <footer className="relative z-10 pt-gutter-sm border-t border-outline-variant">
        <Link
          to={`/events/${event.slug}`}
          className="inline-flex items-center gap-gutter-xs font-label text-body-sm sm:text-label-lg text-secondary hover:text-on-surface transition-colors duration-state-change"
        >
          <span>Explore Details</span>
          <Icon name="arrow_forward" className="text-body-md sm:text-title-md" />
        </Link>
      </footer>
    </article>
  )
}
