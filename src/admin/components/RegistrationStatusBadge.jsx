const STATUS_STYLES = {
  pending: {
    cls: 'bg-primary/25 text-on-primary-container border-secondary/50',
    icon: 'schedule',
    label: 'Pending',
  },
  verified: {
    cls: 'bg-success/15 text-success border-success/50',
    icon: 'check_circle',
    label: 'Verified',
  },
  rejected: {
    cls: 'bg-error/15 text-error border-error/60',
    icon: 'cancel',
    label: 'Rejected',
  },
}

export function RegistrationStatusBadge({ status, showIcon = true, className = '' }) {
  const style = STATUS_STYLES[status] ?? STATUS_STYLES.pending
  return (
    <span
      className={`inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full border font-mono text-label-sm uppercase ${style.cls} ${className}`.trim()}
    >
      {showIcon && (
        <span
          className="material-symbols-outlined text-body-sm leading-none"
          aria-hidden="true"
        >
          {style.icon}
        </span>
      )}
      {style.label}
    </span>
  )
}
