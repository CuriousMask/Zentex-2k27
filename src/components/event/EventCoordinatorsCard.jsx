import { Icon } from '../ui/Icon.jsx'

export function EventCoordinatorsCard({ coordinators }) {
  const list = coordinators ?? []

  return (
    <section className="p-gutter-md sm:p-gutter-xl rounded-xl bg-surface-container border border-outline-variant flex flex-col gap-gutter-md sm:gap-gutter-lg">
      <div className="flex items-center justify-between border-b border-outline-variant pb-gutter-md">
        <div className="flex flex-col gap-gutter-xs min-w-0">
          <span className="font-mono text-label-sm text-secondary uppercase">
            Point of Contact
          </span>
          <h2 className="font-headline text-title-lg text-on-surface">
            EVENT COORDINATORS
          </h2>
        </div>
        <Icon name="support_agent" className="text-secondary text-title-lg shrink-0" />
      </div>

      {list.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-sm">
          {list.map((coord) => (
            <div
              key={`${coord.name}-${coord.department}`}
              className="p-gutter-md rounded-lg bg-surface-container-low border border-outline-variant flex flex-wrap items-center justify-between gap-gutter-sm min-w-0"
            >
              <span className="font-headline text-title-md text-on-surface break-words">
                {coord.name}
              </span>
              <span className="px-gutter-sm py-gutter-xs rounded-full bg-secondary-container text-on-secondary-container border border-secondary/30 font-mono text-label-sm uppercase break-words text-center">
                ({coord.department})
              </span>
            </div>
          ))}
        </div>
      ) : (
        <div className="p-gutter-md rounded-lg bg-surface-container-low border border-outline-variant">
          <p className="font-body text-body-md text-on-surface-variant">
            Coordinator details will be announced by the organizers.
          </p>
        </div>
      )}
    </section>
  )
}
