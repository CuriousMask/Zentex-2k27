import { SITE_CONFIG } from '../../data/siteConfig.js'
import { Button } from '../ui/Button.jsx'
import { Icon } from '../ui/Icon.jsx'
import { NoticeBanner } from '../ui/NoticeBanner.jsx'
import { TeamFormCard } from './TeamFormCard.jsx'

export function Step4TeamDetails({
  teamEvents,
  teams,
  leader,
  errorMessage,
  onChangeTeamName,
  onChangeTeamSize,
  onChangeMemberField,
  onChangePlayerField,
  onPrev,
  onNext,
}) {
  return (
    <section className="p-gutter-md sm:p-gutter-xl rounded-xl bg-surface-container border border-outline-variant flex flex-col gap-gutter-md sm:gap-gutter-lg">
      <div className="flex flex-col gap-gutter-xs">
        <span className="font-mono text-label-sm text-secondary uppercase">
          Step 04 // Team Member Details
        </span>
        <h2 className="font-headline text-headline-md text-on-surface">
          Build Your Team
        </h2>
        <p className="font-body text-body-md text-on-surface-variant">
          You are automatically assigned as Team Leader. Provide complete
          details for every required teammate from {SITE_CONFIG.collegeName}.
        </p>
      </div>

      {teamEvents.length === 0 ? (
        <div className="p-gutter-lg rounded-lg bg-surface-container-low border border-secondary/40 flex items-start gap-gutter-md">
          <Icon name="person" className="text-secondary text-headline-md shrink-0" />
          <div className="flex flex-col gap-gutter-xs">
            <h3 className="font-headline text-title-md text-on-surface">
              Individual Events Only — No Team Details Required
            </h3>
            <p className="font-body text-body-sm text-on-surface-variant">
              Your selected events are individual competitions. Proceed directly
              to review and confirm your registration.
            </p>
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-gutter-lg">
          {teamEvents.map((ev) => (
            <TeamFormCard
              key={ev.id}
              event={ev}
              team={teams[ev.id]}
              leader={leader}
              onChangeTeamName={onChangeTeamName}
              onChangeTeamSize={onChangeTeamSize}
              onChangeMemberField={onChangeMemberField}
              onChangePlayerField={onChangePlayerField}
            />
          ))}
        </div>
      )}

      {errorMessage && <NoticeBanner variant="error">{errorMessage}</NoticeBanner>}

      <div className="pt-gutter-md border-t border-outline-variant flex items-center justify-between">
        <button
          type="button"
          onClick={onPrev}
          className="inline-flex items-center gap-gutter-xs font-label text-label-lg text-on-surface-variant hover:text-secondary cursor-pointer"
        >
          <Icon name="arrow_back" className="text-title-md" />
          <span>Previous</span>
        </button>

        <Button
          variant="primary"
          onClick={onNext}
          className="px-gutter-xl py-gutter-md"
        >
          <span className="text-label-lg">Next: Review Registration</span>
          <Icon name="arrow_forward" className="text-title-md" />
        </Button>
      </div>
    </section>
  )
}
