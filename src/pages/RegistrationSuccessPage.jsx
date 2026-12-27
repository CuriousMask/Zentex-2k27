import { useLocation } from 'react-router-dom'
import { PageLayout } from '../components/layout/PageLayout.jsx'
import { Badge } from '../components/ui/Badge.jsx'
import { Button } from '../components/ui/Button.jsx'
import { Icon } from '../components/ui/Icon.jsx'
import { NoticeBanner } from '../components/ui/NoticeBanner.jsx'
import { SITE_CONFIG } from '../data/siteConfig.js'

export function RegistrationSuccessPage() {
  const location = useLocation()
  const registration = location.state?.registration

  if (!registration?.payload) {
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

  const { payload } = registration
  const teamEvents = payload.events.filter((ev) => ev.team)

  return (
    <PageLayout navMode="inner" backTo="/">
      <div className="max-w-5xl mx-auto px-gutter-md sm:px-gutter-lg py-gutter-lg sm:py-section-sm">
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
                REGISTRATION SUCCESSFUL!
              </h1>
              <p className="font-body text-body-md text-on-surface-variant">
                Congratulations! Your journey to ZENTEX 2K27 has officially
                begun.
              </p>
            </div>
          </div>

          <NoticeBanner variant="info">
            <strong>Frontend Preview Mode:</strong> This confirmation reflects
            your local form submission. Backend database storage and college
            student roster verification will be connected in the backend phase.
          </NoticeBanner>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            <div className="p-gutter-md rounded-md bg-surface-container-low border border-outline-variant">
              <span className="font-mono text-label-sm text-secondary uppercase block mb-gutter-xs">
                Student Name
              </span>
              <span className="font-headline text-title-md text-on-surface">
                {payload.student.name} ({payload.student.regno})
              </span>
            </div>
            <div className="p-gutter-md rounded-md bg-surface-container-low border border-outline-variant">
              <span className="font-mono text-label-sm text-secondary uppercase block mb-gutter-xs">
                Total Offline Fee
              </span>
              <span className="font-display text-title-md text-secondary tabular-nums">
                ₹{payload.totalOfflineFee}
              </span>
            </div>
          </div>

          <div className="p-gutter-md rounded-md bg-surface-container-low border border-outline-variant flex flex-col gap-gutter-xs">
            <span className="font-mono text-label-sm text-secondary uppercase">
              Selected Events
            </span>
            <div className="flex flex-col gap-gutter-xs">
              {payload.events.map((ev) => (
                <span
                  key={ev.id}
                  className="font-body text-body-md text-on-surface"
                >
                  • {ev.name} ({ev.feeLabel})
                </span>
              ))}
            </div>
          </div>

          {teamEvents.length > 0 && (
            <div className="p-gutter-md rounded-md bg-surface-container-low border border-outline-variant flex flex-col gap-gutter-sm">
              <span className="font-mono text-label-sm text-secondary uppercase">
                Team Details
              </span>
              <div className="flex flex-col gap-gutter-sm">
                {teamEvents.map((ev) => (
                  <div
                    key={ev.id}
                    className="font-body text-body-sm text-on-surface-variant flex flex-col gap-gutter-xs"
                  >
                    <div>
                      <strong className="text-on-surface">{ev.name}</strong> —
                      Team: {ev.team.teamName}
                      {ev.team.leader ? ` (Leader: ${ev.team.leader.name})` : ''}
                    </div>
                    {ev.team.players && (
                      <ul className="pl-gutter-md flex flex-col gap-gutter-xs">
                        {ev.team.players.map((p, i) => (
                          <li key={`${ev.id}-p-${i}`}>
                            Player {i + 1}: {p.name} • IGN: {p.inGameName} •
                            UID: {p.uid}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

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
