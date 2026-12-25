import { Icon } from '../ui/Icon.jsx'

export function EventCoordinatorsCard({ coordinators }) {
  return (
    <section className="p-gutter-xl rounded-xl bg-surface-container border border-outline-variant flex flex-col gap-gutter-md">
      <div className="flex items-center justify-between border-b border-outline-variant pb-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <span className="font-mono text-label-sm text-secondary uppercase">
            Point of Contact
          </span>
          <h2 className="font-headline text-title-lg text-on-surface">
            EVENT COORDINATORS
          </h2>
        </div>
        <Icon name="support_agent" className="text-secondary text-title-lg" />
      </div>

      <div className="flex flex-col gap-gutter-sm">
        {coordinators.map((coord) => (
          <div
            key={`${coord.name}-${coord.department}`}
            className="p-gutter-md rounded-lg bg-surface-container-low border border-outline-variant flex items-center justify-between gap-gutter-sm"
          >
            <span className="font-headline text-title-md text-on-surface">
              {coord.name}
            </span>
            <span className="px-gutter-sm py-gutter-xs rounded-full bg-secondary-container text-on-secondary-container border border-secondary/30 font-mono text-label-sm uppercase">
              ({coord.department})
            </span>
          </div>
        ))}
      </div>
    </section>
  )
}
