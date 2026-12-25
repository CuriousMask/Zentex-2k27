const VARIANT_CLASSES = {
  status:
    'bg-secondary-container text-on-secondary-container border-secondary/40',
  tech:
    'bg-secondary-container text-on-secondary-container border-secondary/40',
  nontech:
    'bg-tertiary-container text-on-tertiary-container border-tertiary/50',
  'primary-pill':
    'bg-primary/25 text-on-primary-container border-primary/50',
  neutral:
    'bg-surface-container text-secondary border-outline-variant',
}

export function Badge({
  variant = 'tech',
  dot = false,
  className = '',
  children,
  ...props
}) {
  return (
    <span
      className={`inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full border font-mono text-label-sm uppercase ${VARIANT_CLASSES[variant] ?? VARIANT_CLASSES.tech} ${className}`.trim()}
      {...props}
    >
      {dot && (
        <span
          className="w-2 h-2 rounded-full bg-secondary shrink-0"
          aria-hidden="true"
        />
      )}
      {children}
    </span>
  )
}
