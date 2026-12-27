import { SITE_CONFIG } from '../../data/siteConfig.js'
import { Button } from '../ui/Button.jsx'
import { Icon } from '../ui/Icon.jsx'
import { NoticeBanner } from '../ui/NoticeBanner.jsx'

export function Step5Review({
  student,
  selectedEvents,
  teamEvents,
  teams,
  agreed,
  submitting,
  errorMessage,
  onToggleAgree,
  onJumpStep,
  onPrev,
  onSubmit,
}) {
  const totalFee = selectedEvents.reduce((sum, ev) => sum + (ev.feeAmount || 0), 0)

  return (
    <section className="p-gutter-md sm:p-gutter-xl rounded-xl bg-surface-container border border-outline-variant flex flex-col gap-gutter-md sm:gap-gutter-lg">
      <div className="flex flex-col gap-gutter-xs">
        <span className="font-mono text-label-sm text-secondary uppercase">
          Step 05 // Review and Confirm
        </span>
        <h2 className="font-headline text-headline-md text-on-surface">
          Review Your Registration
        </h2>
        <p className="font-body text-body-md text-on-surface-variant">
          Verify your student details, selected events, and team rosters before
          submitting.
        </p>
      </div>

      <div className="p-gutter-lg rounded-lg bg-surface-container-low border border-outline-variant flex flex-col gap-gutter-md">
        <div className="flex items-center justify-between">
          <span className="font-mono text-label-sm text-secondary uppercase">
            Student Details
          </span>
          <button
            type="button"
            onClick={() => onJumpStep(1)}
            className="font-label text-label-sm text-secondary hover:underline cursor-pointer"
          >
            Edit Student Info
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
          {[
            ['Full Name', student.name],
            ['Register Number', student.regno],
            ['Department', student.department],
            ['Academic Year', student.year],
            ['Mobile Number', student.phone],
            ['College Email', student.email],
          ].map(([k, v]) => (
            <div key={k} className="flex flex-col">
              <span className="font-mono text-label-sm text-on-surface-variant uppercase">
                {k}
              </span>
              <span className="font-body text-body-md text-on-surface">{v}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="p-gutter-lg rounded-lg bg-surface-container-low border border-outline-variant flex flex-col gap-gutter-md">
        <div className="flex items-center justify-between">
          <span className="font-mono text-label-sm text-secondary uppercase">
            Selected Events
          </span>
          <button
            type="button"
            onClick={() => onJumpStep(3)}
            className="font-label text-label-sm text-secondary hover:underline cursor-pointer"
          >
            Edit Events
          </button>
        </div>

        <div className="flex flex-col gap-gutter-sm">
          {selectedEvents.map((ev) => (
            <div
              key={ev.id}
              className="flex flex-wrap items-center justify-between gap-gutter-sm p-gutter-sm rounded-md bg-surface-container border border-outline-variant"
            >
              <span className="font-headline text-title-md text-on-surface">
                {ev.name}
              </span>
              <span className="font-mono text-label-sm text-secondary uppercase">
                {ev.category === 'technical' ? 'Technical' : 'Non-Technical'} •{' '}
                {ev.participationLabel} • {ev.feeLabel}
              </span>
            </div>
          ))}
          <div className="pt-gutter-sm border-t border-outline-variant flex items-center justify-between">
            <span className="font-headline text-title-md text-on-surface">
              Total Applicable Offline Fee
            </span>
            <span className="font-display text-title-lg text-secondary tabular-nums">
              ₹{totalFee}
            </span>
          </div>
        </div>
      </div>

      {teamEvents.length > 0 && (
        <div className="p-gutter-lg rounded-lg bg-surface-container-low border border-outline-variant flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between">
            <span className="font-mono text-label-sm text-secondary uppercase">
              Team Details
            </span>
            <button
              type="button"
              onClick={() => onJumpStep(4)}
              className="font-label text-label-sm text-secondary hover:underline cursor-pointer"
            >
              Edit Teams
            </button>
          </div>

          <div className="flex flex-col gap-gutter-md">
            {teamEvents.map((ev) => {
              const team = teams[ev.id]
              return (
                <div
                  key={ev.id}
                  className="p-gutter-md rounded-md bg-surface-container border border-outline-variant flex flex-col gap-gutter-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-gutter-xs">
                    <span className="font-headline text-title-md text-secondary">
                      {ev.name}
                    </span>
                    <span className="font-mono text-label-sm text-on-surface">
                      Team: {team.teamName}
                    </span>
                  </div>
                  <ul className="flex flex-col gap-gutter-xs">
                    {ev.customTeamForm === 'campus-clash' ? (
                      (team.players || []).map((p, i) => (
                        <li
                          key={`${ev.id}-player-${i}`}
                          className="font-body text-body-sm text-on-surface-variant"
                        >
                          Player {i + 1}: {p.name} • IGN: {p.inGameName} • UID:{' '}
                          {p.uid}
                        </li>
                      ))
                    ) : (
                      <>
                        <li className="font-body text-body-sm text-on-surface">
                          1. {student.name} ({student.regno}) — Team Leader
                        </li>
                        {team.members.slice(1, team.memberCount).map((m, i) => (
                          <li
                            key={`${ev.id}-${m.regno}-${i}`}
                            className="font-body text-body-sm text-on-surface-variant"
                          >
                            {i + 2}. {m.name} ({m.regno}) — {m.department},{' '}
                            {m.year}
                          </li>
                        ))}
                      </>
                    )}
                  </ul>
                </div>
              )
            })}
          </div>
        </div>
      )}

      <NoticeBanner variant="offline-fee">
        <strong>Offline Payment Policy:</strong> {SITE_CONFIG.paymentPolicy}
      </NoticeBanner>

      <label className="p-gutter-md rounded-md bg-surface-container-low border border-outline-variant flex items-start gap-gutter-sm cursor-pointer">
        <input
          type="checkbox"
          checked={agreed}
          onChange={(e) => onToggleAgree(e.target.checked)}
          className="mt-1 rounded border-outline-variant bg-surface text-primary focus:ring-secondary"
        />
        <span className="font-body text-body-sm text-on-surface">
          I confirm that the information provided above is accurate and that I
          agree to follow the rules and regulations of the selected events.{' '}
          <span className="text-secondary">*</span>
        </span>
      </label>

      {errorMessage && <NoticeBanner variant="error">{errorMessage}</NoticeBanner>}

      <div className="pt-gutter-md border-t border-outline-variant flex flex-wrap items-center justify-between gap-gutter-md">
        <button
          type="button"
          onClick={onPrev}
          className="inline-flex items-center gap-gutter-xs font-label text-label-lg text-on-surface-variant hover:text-secondary cursor-pointer"
        >
          <Icon name="arrow_back" className="text-title-md" />
          <span>Previous</span>
        </button>

        <Button
          variant="aqua"
          disabled={submitting}
          onClick={onSubmit}
          className="px-gutter-xl py-gutter-md"
        >
          <span className="text-label-lg">
            {submitting ? 'SUBMITTING...' : 'SUBMIT REGISTRATION'}
          </span>
          <Icon name="check_circle" className="text-title-md" />
        </Button>
      </div>
    </section>
  )
}
