import { Icon } from '../ui/Icon.jsx'

const EVENTS_WITHOUT_OFFICIAL_CRITERIA = new Set(['campus-clash'])

export function EventEvaluationCard({ event }) {
  const hasOfficialJudgingCriteria = !EVENTS_WITHOUT_OFFICIAL_CRITERIA.has(
    event.slug,
  )

  return (
    <section className="lg:col-span-5 p-gutter-md sm:p-gutter-xl rounded-xl bg-surface-container border border-outline-variant flex flex-col gap-gutter-md">
      <div className="flex items-center justify-between border-b border-outline-variant pb-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <span className="font-mono text-label-sm text-secondary uppercase">
            Evaluation
          </span>
          <h2 className="font-headline text-title-lg text-on-surface">
            Judging Criteria
          </h2>
        </div>
        <Icon name="fact_check" className="text-secondary text-title-lg" />
      </div>

      {hasOfficialJudgingCriteria && event.evaluationItems?.length > 0 ? (
        <div className="flex flex-col gap-gutter-sm">
          {event.evaluationItems.map((item) => (
            <div
              key={item.label}
              className="p-gutter-md rounded-lg bg-surface-container-low border border-outline-variant flex items-center justify-between gap-gutter-sm"
            >
              <span className="font-body text-body-md text-on-surface-variant">
                {item.label}
              </span>
              <span className="font-mono text-label-sm text-secondary uppercase tabular-nums shrink-0">
                {item.value}
              </span>
            </div>
          ))}

          {event.evaluationTotal && (
            <div className="p-gutter-md rounded-lg bg-secondary-container/40 border border-secondary/40 flex items-center justify-between gap-gutter-sm">
              <span className="font-headline text-title-md text-on-surface">
                Total Marks
              </span>
              <span className="font-mono text-label-lg text-secondary uppercase tabular-nums shrink-0">
                {event.evaluationTotal}
              </span>
            </div>
          )}
        </div>
      ) : (
        <div className="p-gutter-md rounded-lg bg-surface-container-low border border-outline-variant">
          <p className="font-body text-body-md text-on-surface-variant">
            Judging criteria have not yet been provided by the organizers.
          </p>
        </div>
      )}
    </section>
  )
}
