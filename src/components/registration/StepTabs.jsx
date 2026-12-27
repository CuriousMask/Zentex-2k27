const STEPS = [
  { step: 1, code: 'Step 01', label: 'Student Info' },
  { step: 2, code: 'Step 02', label: 'Event Category' },
  { step: 3, code: 'Step 03', label: 'Event Selection' },
  { step: 4, code: 'Step 04', label: 'Team Details' },
  { step: 5, code: 'Step 05', label: 'Review & Confirm' },
]

export function StepTabs({ currentStep, onSelectStep }) {
  return (
    <nav
      aria-label="Registration Steps"
      className="grid grid-cols-2 min-[480px]:grid-cols-3 lg:grid-cols-5 gap-gutter-sm"
    >
      {STEPS.map((item) => {
        const isActive = item.step === currentStep
        return (
          <button
            key={item.step}
            type="button"
            onClick={() => onSelectStep(item.step)}
            aria-current={isActive ? 'step' : undefined}
            className={`p-gutter-md rounded-lg border text-left flex flex-col gap-gutter-xs transition-colors duration-state-change cursor-pointer ${
              isActive
                ? 'bg-primary text-on-primary border-secondary/60'
                : 'bg-surface-container text-on-surface-variant border-outline-variant hover:border-secondary'
            }`}
          >
            <span className="font-mono text-label-sm uppercase">{item.code}</span>
            <span className="font-label text-label-lg">{item.label}</span>
          </button>
        )
      })}
    </nav>
  )
}
