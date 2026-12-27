import { SITE_CONFIG } from '../../data/siteConfig.js'

export function SummaryRail({ student, categories, selectedEvents }) {
  const studentDisplay = student.name
    ? `${student.name}${student.regno ? ` (${student.regno})` : ''}`
    : student.regno
      ? `ID: ${student.regno}`
      : 'Pending student details'

  const catLabels = []
  if (categories.includes('technical')) catLabels.push('Technical')
  if (categories.includes('non-technical')) catLabels.push('Non-Technical')

  const totalFee = selectedEvents.reduce((sum, ev) => sum + (ev.feeAmount || 0), 0)

  return (
    <aside className="lg:col-span-4 p-gutter-md sm:p-gutter-xl rounded-xl bg-surface-container border border-outline-variant flex flex-col gap-gutter-md sm:gap-gutter-lg lg:sticky lg:top-24">
      <div className="flex items-center justify-between pb-gutter-md border-b border-outline-variant">
        <h3 className="font-headline text-title-lg text-on-surface">
          Registration Summary
        </h3>
        <span className="font-mono text-label-sm text-secondary uppercase">
          Live
        </span>
      </div>

      <div className="flex flex-col gap-gutter-md">
        <div className="flex flex-col gap-gutter-xs">
          <span className="font-mono text-label-sm text-on-surface-variant uppercase">
            Student
          </span>
          <span className="font-body text-body-md text-on-surface">
            {studentDisplay}
          </span>
        </div>

        <div className="flex flex-col gap-gutter-xs">
          <span className="font-mono text-label-sm text-on-surface-variant uppercase">
            Categories
          </span>
          <span className="font-headline text-title-md text-secondary">
            {catLabels.length > 0 ? catLabels.join(' & ') : 'None selected'}
          </span>
        </div>

        <div className="flex flex-col gap-gutter-xs">
          <span className="font-mono text-label-sm text-on-surface-variant uppercase">
            Selected Events
          </span>
          <span className="font-body text-body-md text-on-surface-variant">
            {selectedEvents.length > 0
              ? selectedEvents.map((e) => e.name).join(', ')
              : 'None selected'}
          </span>
        </div>

        <div className="pt-gutter-sm border-t border-outline-variant flex items-center justify-between">
          <span className="font-mono text-label-sm text-on-surface-variant uppercase">
            Total Offline Fee
          </span>
          <span className="font-display text-title-lg text-secondary tabular-nums">
            ₹{totalFee}
          </span>
        </div>
      </div>

      <div className="p-gutter-md rounded-md bg-surface-container-low border border-outline-variant flex flex-col gap-gutter-xs">
        <span className="font-mono text-label-sm text-secondary uppercase">
          Eligibility &amp; Fee Policy
        </span>
        <p className="font-body text-body-sm text-on-surface-variant">
          {SITE_CONFIG.eligibilityPolicy} {SITE_CONFIG.paymentPolicy}
        </p>
      </div>
    </aside>
  )
}
