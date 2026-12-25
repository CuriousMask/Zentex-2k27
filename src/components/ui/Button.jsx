import { Link } from 'react-router-dom'

const BASE_CLASSES =
  'inline-flex items-center justify-center gap-gutter-sm rounded-full font-label transition-all duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary active:scale-95 disabled:opacity-50 disabled:pointer-events-none cursor-pointer'

const VARIANT_CLASSES = {
  primary:
    'px-gutter-lg py-gutter-sm bg-primary text-on-primary border border-secondary/50 hover:bg-primary-container hover:border-secondary',
  secondary:
    'px-gutter-md sm:px-gutter-lg min-h-11 bg-surface-container text-on-surface border border-secondary/60 hover:bg-secondary hover:text-on-secondary',
  outline:
    'px-gutter-lg py-gutter-md bg-surface-container-low text-on-surface-variant border border-outline-variant hover:border-secondary hover:text-secondary',
  aqua:
    'px-gutter-xl py-gutter-md bg-secondary text-on-secondary border border-secondary hover:bg-soft-sky',
  icon:
    'w-11 h-11 p-0 bg-surface-container text-on-surface border border-outline-variant hover:border-secondary hover:text-secondary',
}

export function Button({
  variant = 'primary',
  to,
  href,
  type = 'button',
  className = '',
  children,
  ...props
}) {
  const classes = `${BASE_CLASSES} ${VARIANT_CLASSES[variant] ?? VARIANT_CLASSES.primary} ${className}`.trim()

  if (to) {
    return (
      <Link to={to} className={classes} {...props}>
        {children}
      </Link>
    )
  }

  if (href) {
    return (
      <a href={href} className={classes} {...props}>
        {children}
      </a>
    )
  }

  return (
    <button type={type} className={classes} {...props}>
      {children}
    </button>
  )
}
