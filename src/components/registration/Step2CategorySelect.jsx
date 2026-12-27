import { Button } from '../ui/Button.jsx'
import { Icon } from '../ui/Icon.jsx'
import { NoticeBanner } from '../ui/NoticeBanner.jsx'

export function Step2CategorySelect({
  categories,
  showError,
  onToggleCategory,
  onPrev,
  onNext,
}) {
  const techSelected = categories.includes('technical')
  const nonTechSelected = categories.includes('non-technical')

  return (
    <section className="p-gutter-md sm:p-gutter-xl rounded-xl bg-surface-container border border-outline-variant flex flex-col gap-gutter-md sm:gap-gutter-lg">
      <div className="flex flex-col gap-gutter-xs">
        <span className="font-mono text-label-sm text-secondary uppercase">
          Step 02 // Event Category
        </span>
        <h2 className="font-headline text-headline-md text-on-surface">
          Choose Your Event Category
        </h2>
        <p className="font-body text-body-md text-on-surface-variant">
          Select either category or both categories to unlock their competitions
          in the next step.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg">
        <button
          type="button"
          aria-pressed={techSelected}
          onClick={() => onToggleCategory('technical')}
          className={`p-gutter-lg rounded-xl border-2 text-left flex flex-col justify-between gap-gutter-md transition-colors duration-state-change cursor-pointer ${
            techSelected
              ? 'bg-primary/25 border-secondary'
              : 'bg-surface-container-low border-outline-variant hover:border-secondary'
          }`}
        >
          <div className="flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between">
              <span className="font-mono text-label-sm text-secondary uppercase">
                Category 01
              </span>
              <Icon
                name={techSelected ? 'check_circle' : 'radio_button_unchecked'}
                className={`text-headline-md ${
                  techSelected ? 'text-secondary' : 'text-on-surface-variant'
                }`}
              />
            </div>
            <h3 className="font-headline text-title-lg text-on-surface">
              TECHNICAL EVENTS
            </h3>
            <p className="font-body text-body-sm text-on-surface-variant">
              IDEA2WEB, CODECRAFT, DIGITAL ESCAPE ROOM, and NEWSNOVA.
            </p>
          </div>
          <span className="font-mono text-label-sm text-secondary uppercase">
            4 Competitions
          </span>
        </button>

        <button
          type="button"
          aria-pressed={nonTechSelected}
          onClick={() => onToggleCategory('non-technical')}
          className={`p-gutter-lg rounded-xl border-2 text-left flex flex-col justify-between gap-gutter-md transition-colors duration-state-change cursor-pointer ${
            nonTechSelected
              ? 'bg-tertiary-container/40 border-secondary'
              : 'bg-surface-container-low border-outline-variant hover:border-secondary'
          }`}
        >
          <div className="flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between">
              <span className="font-mono text-label-sm text-on-tertiary-container uppercase">
                Category 02
              </span>
              <Icon
                name={nonTechSelected ? 'check_circle' : 'radio_button_unchecked'}
                className={`text-headline-md ${
                  nonTechSelected ? 'text-secondary' : 'text-on-surface-variant'
                }`}
              />
            </div>
            <h3 className="font-headline text-title-lg text-on-surface">
              NON-TECHNICAL EVENTS
            </h3>
            <p className="font-body text-body-sm text-on-surface-variant">
              PIXEL BLOOM, AD FUSION, MEMORY BLITZ, and CAMPUS CLASH (Free Fire
              Squad).
            </p>
          </div>
          <span className="font-mono text-label-sm text-on-tertiary-container uppercase">
            4 Competitions
          </span>
        </button>
      </div>

      {showError && (
        <NoticeBanner variant="error">
          Please select at least one event category to continue.
        </NoticeBanner>
      )}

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
          <span className="text-label-lg">Next: Choose Events</span>
          <Icon name="arrow_forward" className="text-title-md" />
        </Button>
      </div>
    </section>
  )
}
