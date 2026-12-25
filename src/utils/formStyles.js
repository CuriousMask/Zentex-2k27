export function getInputClasses(hasError = false, extra = '') {
  const borderClass = hasError ? 'border-error' : 'border-outline-variant'
  return `w-full rounded-md bg-surface-container-low border ${borderClass} text-on-surface placeholder:text-on-surface-variant/50 focus:border-secondary focus:ring-1 focus:ring-secondary font-body text-body-md px-gutter-md py-gutter-sm transition-colors duration-state-change ${extra}`.trim()
}
