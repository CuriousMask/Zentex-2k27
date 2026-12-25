import { SITE_CONFIG } from '../../data/siteConfig.js'
import { Icon } from '../ui/Icon.jsx'
import { BrandLogo } from './BrandLogo.jsx'

function SocialIcon({ id }) {
  if (id === 'instagram') {
    return (
      <svg
        className="w-4 h-4 shrink-0"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
        <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
      </svg>
    )
  }

  return (
    <svg
      className="w-4 h-4 shrink-0"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect x="2" y="9" width="4" height="12" />
      <circle cx="4" cy="4" r="2" />
    </svg>
  )
}

export function Footer() {
  return (
    <footer className="bg-surface-container-low border-t border-outline-variant py-gutter-xl sm:py-section-sm">
      <div className="max-w-7xl mx-auto px-gutter-md sm:px-gutter-lg flex flex-col gap-gutter-lg sm:gap-gutter-xl">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-gutter-lg sm:gap-gutter-xl">
          <div className="md:col-span-5 flex flex-col gap-gutter-sm sm:gap-gutter-md">
            <BrandLogo size="sm" showDate={false} linked={false} />
            <p className="font-body text-body-sm sm:text-body-md text-on-surface-variant max-w-sm">
              {SITE_CONFIG.tagline} — hosted by the {SITE_CONFIG.departmentName},{' '}
              {SITE_CONFIG.collegeName}.
            </p>
            <span className="font-mono text-label-sm text-secondary uppercase">
              Event Date: {SITE_CONFIG.dateFull}
            </span>
          </div>

          <div className="grid grid-cols-1 min-[360px]:grid-cols-2 md:contents gap-gutter-md">
            <div className="md:col-span-4 flex flex-col gap-gutter-xs sm:gap-gutter-sm">
              <h3 className="font-headline text-title-md text-on-surface">
                Contact Information
              </h3>
              <div className="flex flex-col gap-gutter-xs">
                {SITE_CONFIG.contacts.map((contact) => (
                  <a
                    key={contact.phone}
                    href={`tel:+91${contact.phone.replace(/\s+/g, '')}`}
                    className="inline-flex items-center gap-gutter-xs font-body text-body-sm text-on-surface-variant hover:text-secondary transition-colors duration-state-change"
                  >
                    <Icon name="call" className="text-body-md text-secondary shrink-0" />
                    <span>{contact.display}</span>
                  </a>
                ))}
              </div>
              <p className="font-body text-body-sm text-on-surface-variant">
                Campus: {SITE_CONFIG.collegeName}
              </p>
            </div>

            <div className="md:col-span-3 flex flex-col gap-gutter-xs sm:gap-gutter-sm">
              <h3 className="font-headline text-title-md text-on-surface">
                Connect
              </h3>
              <div className="flex flex-col gap-gutter-xs">
                {SITE_CONFIG.socialLinks.map((social) => (
                  <a
                    key={social.id}
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-gutter-xs font-body text-body-sm text-on-surface-variant hover:text-secondary transition-colors duration-state-change"
                  >
                    <SocialIcon id={social.id} />
                    <span>{social.label}</span>
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="pt-gutter-md sm:pt-gutter-lg border-t border-outline-variant flex flex-col sm:flex-row items-center justify-between gap-gutter-xs sm:gap-gutter-sm text-center sm:text-left">
          <span className="font-mono text-[10px] sm:text-label-sm text-on-surface-variant">
            {SITE_CONFIG.departmentShort}
          </span>
          <span className="font-body text-body-sm text-on-surface-variant">
            {SITE_CONFIG.dateFull}
          </span>
        </div>
      </div>
    </footer>
  )
}
