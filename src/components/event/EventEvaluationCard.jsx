import { Icon } from '../ui/Icon.jsx'

export function EventEvaluationCard({ event }) {
  return (
    <section className="p-gutter-xl rounded-xl bg-surface-container border border-outline-variant flex flex-col gap-gutter-md">
      <div className="flex items-center justify-between border-b border-outline-variant pb-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <span className="font-mono text-label-sm text-secondary uppercase">
            Evaluation
          </span>
          <h2 className="font-headline text-title-lg text-on-surface">
            {event.evaluationTitle ?? 'Judging & Marks'}
          </h2>
        </div>
        <Icon
          name={event.evaluationIcon ?? 'fact_check'}
          className="text-secondary text-title-lg"
        />
      </div>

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
    </section>
  )
}
