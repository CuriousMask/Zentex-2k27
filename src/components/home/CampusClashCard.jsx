import { Link } from 'react-router-dom'
import campusClashImg from '../../assets/images/campus-clash.png'
import { Button } from '../ui/Button.jsx'
import { Icon } from '../ui/Icon.jsx'
import { NoticeBanner } from '../ui/NoticeBanner.jsx'

export function CampusClashCard({ event }) {
  return (
    <article className="rounded-xl overflow-hidden bg-surface-container border border-tertiary/60 grid grid-cols-1 lg:grid-cols-12 items-stretch relative">
      <div className="h-1.5 w-full bg-gradient-to-r from-tertiary to-secondary lg:col-span-12" />

      <div className="lg:col-span-5 relative min-h-64 bg-surface">
        <img
          src={campusClashImg}
          alt="ZENTEX 2K27 Campus Clash Garena Free Fire Arena visual"
          className="w-full h-full object-cover"
        />
      </div>

      <div className="lg:col-span-7 p-gutter-xl flex flex-col justify-between gap-gutter-lg">
        <div className="flex flex-col gap-gutter-md">
          <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
            <span className="font-mono text-label-sm uppercase px-gutter-md py-gutter-xs rounded-full bg-tertiary-container text-on-tertiary-container border border-tertiary/50">
              {event.code} • {event.feeLabel}
            </span>
            <Icon name={event.icon} className="text-secondary text-headline-md" />
          </div>

          <h3 className="font-headline text-headline-md text-on-surface">
            {event.name}
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-md">
            <div className="p-gutter-md rounded-md bg-surface-container-low border border-outline-variant">
              <span className="font-mono text-label-sm text-secondary uppercase block mb-gutter-xs">
                Game Title &amp; Fee
              </span>
              <span className="font-body text-body-md text-on-surface">
                Garena Free Fire • {event.feeLabel}
              </span>
            </div>
            <div className="p-gutter-md rounded-md bg-surface-container-low border border-outline-variant">
              <span className="font-mono text-label-sm text-secondary uppercase block mb-gutter-xs">
                Squad Size &amp; Duration
              </span>
              <span className="font-body text-body-md text-on-surface">
                {event.participationLabel} • {event.duration}
              </span>
            </div>
            <div className="p-gutter-md rounded-md bg-surface-container-low border border-outline-variant">
              <span className="font-mono text-label-sm text-secondary uppercase block mb-gutter-xs">
                Venue
              </span>
              <span className="font-body text-body-md text-on-surface">
                {event.venue}
              </span>
            </div>
          </div>

          <p className="font-mono text-label-sm text-on-surface-variant">
            Participation Eligibility: {event.eligibleDepartmentsLabel} (
            {event.eligibleYearLabel})
          </p>

          {event.paymentNotice && (
            <NoticeBanner variant="info">{event.paymentNotice}</NoticeBanner>
          )}
        </div>

        <footer className="pt-gutter-md border-t border-outline-variant flex flex-wrap items-center justify-between gap-gutter-md">
          <Link
            to={`/events/${event.slug}`}
            className="inline-flex items-center gap-gutter-xs font-label text-label-lg text-secondary hover:text-on-surface transition-colors duration-state-change"
          >
            <span>Explore Details</span>
            <Icon name="arrow_forward" className="text-title-md" />
          </Link>
          <Button variant="primary" to={`/register?event=${event.slug}`}>
            <span className="text-label-lg">Register for Campus Clash</span>
          </Button>
        </footer>
      </div>
    </article>
  )
}
