import { Icon } from '../ui/Icon.jsx'

export function EventGuidelinesCard({ event, fullWidth = false }) {
  const spanClass = fullWidth ? 'lg:col-span-12' : 'lg:col-span-7'

  return (
    <section
      className={`${spanClass} p-gutter-md sm:p-gutter-xl rounded-xl bg-surface-container border border-outline-variant flex flex-col gap-gutter-md sm:gap-gutter-lg`}
    >
      <div className="flex items-center justify-between border-b border-outline-variant pb-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <span className="font-mono text-label-sm text-secondary uppercase">
            Official Guidelines
          </span>
          <h2 className="font-headline text-headline-md text-on-surface">
            Rules &amp; Regulations
          </h2>
        </div>
        <Icon
          name={event.guidelinesIcon ?? 'gavel'}
          className="text-secondary text-headline-md"
        />
      </div>

      {event.eligibilityRulesText && event.gameRulesText ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
          <div className="p-gutter-md rounded-lg bg-surface-container-low border border-outline-variant flex flex-col gap-gutter-xs">
            <h3 className="font-headline text-title-md text-secondary">
              Eligibility Rules
            </h3>
            <p className="font-body text-body-md text-on-surface-variant text-pretty">
              {event.eligibilityRulesText}
            </p>
          </div>
          <div className="p-gutter-md rounded-lg bg-surface-container-low border border-outline-variant flex flex-col gap-gutter-xs">
            <h3 className="font-headline text-title-md text-secondary">
              Game Rules &amp; Regulations
            </h3>
            <p className="font-body text-body-md text-on-surface-variant text-pretty">
              {event.gameRulesText}
            </p>
          </div>
        </div>
      ) : (
        <ul className="flex flex-col gap-gutter-xs sm:gap-gutter-sm">
          {event.rules.map((rule, index) => (
            <li
              key={rule}
              className="p-gutter-sm sm:p-gutter-md rounded-lg bg-surface-container-low border border-outline-variant flex items-start gap-gutter-sm"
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
      )}
    </section>
  )
}
