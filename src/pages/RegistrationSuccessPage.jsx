import { useLocation } from 'react-router-dom'
import { PageLayout } from '../components/layout/PageLayout.jsx'
import { Badge } from '../components/ui/Badge.jsx'
import { Button } from '../components/ui/Button.jsx'
import { Icon } from '../components/ui/Icon.jsx'
import { NoticeBanner } from '../components/ui/NoticeBanner.jsx'
import { SITE_CONFIG } from '../data/siteConfig.js'
import {
  CAMPUS_CLASH_WHATSAPP_URL,
  shouldShowCampusClashWhatsAppInvite,
} from '../utils/campusClashInvite.js'

/**
 * Campus Clash WhatsApp group invitation block.
 * Rendered ONLY on the successful Campus Clash registration confirmation.
 */
function CampusClashWhatsAppInvite() {
  return (
    <div className="p-gutter-md rounded-xl bg-[#25D366]/10 border border-[#25D366]/50 flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
      <div className="flex items-start gap-gutter-sm min-w-0">
        <span
          className="material-symbols-outlined text-title-lg text-[#25D366] shrink-0 mt-0.5"
          aria-hidden="true"
        >
          forum
        </span>
        <p className="font-body text-body-sm text-on-surface text-pretty">
          Join the official Campus Clash WhatsApp group for event updates and
          announcements.
        </p>
      </div>
      <a
        href={CAMPUS_CLASH_WHATSAPP_URL}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Join the official Campus Clash WhatsApp group (opens in a new tab)"
        className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-sm rounded-full font-label text-label-lg bg-[#25D366] text-[#0A041B] border border-[#1da851] hover:bg-[#1da851] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary active:scale-95 transition-all duration-state-change ease-state-change w-full sm:w-auto shrink-0"
      >
        <span className="material-symbols-outlined text-title-md" aria-hidden="true">
          open_in_new
        </span>
        <span className="whitespace-nowrap">
          Join Campus Clash WhatsApp Group
        </span>
      </a>
    </div>
  )
}

export function RegistrationSuccessPage() {
  const location = useLocation()
  /**
   * The backend returns { registrationId, status: 'pending' }.
   * We carry that + local event context through navigation state.
   */
  const registration = location.state?.registration

  if (!registration?.registrationId) {
    return (
      <PageLayout navMode="inner" backTo="/">
        <section className="max-w-3xl mx-auto px-gutter-lg py-section-lg flex flex-col items-center text-center gap-gutter-lg">
          <Badge variant="status">Registration Confirmation</Badge>
          <h1 className="font-display text-display-lg-mobile md:text-display-lg text-on-surface">
            No Active Submission Found
          </h1>
          <p className="font-body text-body-lg text-on-surface-variant max-w-prose">
            Please complete the student registration form to view your
            confirmation summary.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-gutter-md">
            <Button variant="primary" to={SITE_CONFIG.routes.register}>
              <Icon name="bolt" className="text-title-md" />
              <span>Go to Registration</span>
            </Button>
            <Button variant="outline" to={SITE_CONFIG.routes.home}>
              <span>Back to Homepage</span>
            </Button>
          </div>
        </section>
      </PageLayout>
    )
  }

  const { registrationId, status } = registration
  // Reads eventIds from both the navigation-state root and the registration
  // object, so the invitation appears regardless of where the sender attached
  // them. Status is intentionally NOT consulted: 'pending' submissions show
  // the invitation; admin verification is independent.
  const registeredCampusClash = shouldShowCampusClashWhatsAppInvite(
    location.state,
  )

  return (
    <PageLayout navMode="inner" backTo="/">
      <div className="max-w-3xl mx-auto px-gutter-md sm:px-gutter-lg py-gutter-lg sm:py-section-sm">
        <section className="p-gutter-md sm:p-gutter-xl rounded-xl bg-gradient-to-br from-primary/30 via-surface-container to-surface-container border border-secondary flex flex-col gap-gutter-md sm:gap-gutter-lg">
          <div className="flex items-center gap-gutter-md">
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-secondary to-primary text-on-secondary flex items-center justify-center shrink-0 shadow-lg shadow-secondary/30">
              <Icon name="task_alt" className="text-headline-lg" />
            </div>
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-mono text-label-sm text-secondary uppercase">
                Confirmed // ZENTEX 2K27
              </span>
              <h1 className="font-headline text-headline-md md:text-headline-lg text-on-surface">
                REGISTRATION SUBMITTED!
              </h1>
              <p className="font-body text-body-md text-on-surface-variant">
                Your registration has been received and is pending verification by the
                symposium administrators.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            <div className="p-gutter-md rounded-md bg-surface-container-low border border-outline-variant">
              <span className="font-mono text-label-sm text-secondary uppercase block mb-gutter-xs">
                Registration ID
              </span>
              <span className="font-mono text-body-sm text-on-surface break-all">
                {registrationId}
              </span>
            </div>
            <div className="p-gutter-md rounded-md bg-surface-container-low border border-outline-variant">
              <span className="font-mono text-label-sm text-secondary uppercase block mb-gutter-xs">
                Status
              </span>
              <span className="font-headline text-title-md text-on-surface capitalize">
                {status}
              </span>
            </div>
          </div>

          <NoticeBanner variant="info">
            <strong>What happens next:</strong> Your registration is pending manual
            verification by the {SITE_CONFIG.collegeName} symposium team. Please
            save your Registration ID above for reference.
          </NoticeBanner>

          <NoticeBanner variant="offline-fee">
            <strong>Offline Payment Reminder:</strong>{' '}
            {SITE_CONFIG.paymentPolicy}
          </NoticeBanner>

          {registeredCampusClash && <CampusClashWhatsAppInvite />}

          <div className="pt-gutter-md border-t border-outline-variant flex flex-wrap items-center justify-end gap-gutter-md">
            <Button variant="primary" to={SITE_CONFIG.routes.home}>
              <span className="text-label-lg">Back to Homepage</span>
            </Button>
          </div>
        </section>
      </div>
    </PageLayout>
  )
}
