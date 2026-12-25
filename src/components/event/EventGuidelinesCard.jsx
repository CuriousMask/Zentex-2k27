import { Icon } from '../ui/Icon.jsx'

export function EventGuidelinesCard({ event }) {
  return (
    <section className="lg:col-span-7 p-gutter-xl rounded-xl bg-surface-container border border-outline-variant flex flex-col gap-gutter-lg">
      <div className="flex items-center justify-between border-b border-outline-variant pb-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <span className="font-mono text-label-sm text-secondary uppercase">
            Official Guidelines
          </span>
          <h2 className="font-headline text-headline-md text-on-surface">
            {event.guidelinesTitle ?? 'Rules and Regulations'}
          </h2>
        </div>
        <Icon
          name={event.guidelinesIcon ?? 'gavel'}
          className="text-secondary text-headline-md"
        />
      </div>

      <ul className="flex flex-col gap-gutter-md">
        {event.rules.map((rule, index) => (
          <li
            key={rule}
            className="p-gutter-md rounded-lg bg-surface-container-low border border-outline-variant flex items-start gap-gutter-sm"
          >
            <span className="font-mono text-label-sm text-secondary uppercase mt-0.5 shrink-0">
              {String(index + 1).padStart(2, '0')}
            </span>
            <span className="font-body text-body-md text-on-surface-variant">
              {rule}
            </span>
          </li>
        ))}
      </ul>

      {event.levels && (
        <div className="pt-gutter-md border-t border-outline-variant flex flex-col gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-mono text-label-sm text-secondary uppercase">
              5 Sequential Levels
            </span>
            <h3 className="font-headline text-title-lg text-on-surface">
              Game Levels
            </h3>
          </div>
          <ol className="flex flex-col gap-gutter-xs font-body text-body-sm text-on-surface-variant list-decimal list-inside">
            {event.levels.map((lvl) => (
              <li key={lvl}>{lvl}</li>
            ))}
          </ol>
        </div>
      )}

      {event.procedure && (
        <div className="pt-gutter-md border-t border-outline-variant flex flex-col gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-mono text-label-sm text-secondary uppercase">
              How It Works
            </span>
            <h3 className="font-headline text-title-lg text-on-surface">
              Event Procedure
            </h3>
          </div>
          <ul className="flex flex-col gap-gutter-xs font-body text-body-sm text-on-surface-variant list-disc list-inside">
            {event.procedure.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ul>
        </div>
      )}

      {event.topics && (
        <div className="pt-gutter-md border-t border-outline-variant flex flex-col gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-mono text-label-sm text-secondary uppercase">
              Presentation Topics
            </span>
            <h3 className="font-headline text-title-lg text-on-surface">
              {event.topics.instruction}
            </h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
            {event.topics.groups.map((group) => (
              <div
                key={group.label}
                className="p-gutter-md rounded-lg bg-surface-container-low border border-secondary/30 flex flex-col gap-gutter-xs"
              >
                <span className="font-mono text-label-sm text-secondary uppercase">
                  {group.label}
                </span>
                <ol
                  start={group.start}
                  className="flex flex-col gap-gutter-xs font-body text-body-sm text-on-surface-variant list-decimal list-inside"
                >
                  {group.items.map((topic) => (
                    <li key={topic}>{topic}</li>
                  ))}
                </ol>
              </div>
            ))}
          </div>
        </div>
      )}

      {event.mandatoryPptContent && (
        <div className="pt-gutter-md border-t border-outline-variant flex flex-col gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-mono text-label-sm text-secondary uppercase">
              Slide Structure
            </span>
            <h3 className="font-headline text-title-lg text-on-surface">
              Mandatory PPT Content ({event.mandatoryPptContent.length} Items)
            </h3>
          </div>
          <ol className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-xs font-body text-body-sm text-on-surface-variant list-decimal list-inside">
            {event.mandatoryPptContent.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ol>
        </div>
      )}
    </section>
  )
}
