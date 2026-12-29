import { useLocation } from 'react-router-dom'
import { PageLayout } from '../components/layout/PageLayout.jsx'
import { Badge } from '../components/ui/Badge.jsx'
import { Button } from '../components/ui/Button.jsx'
import { Icon } from '../components/ui/Icon.jsx'
import { NoticeBanner } from '../components/ui/NoticeBanner.jsx'
import { SITE_CONFIG } from '../data/siteConfig.js'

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
