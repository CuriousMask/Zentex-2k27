import { Icon } from './Icon.jsx'

const VARIANT_STYLES = {
  info: {
    container: 'bg-primary/25 border-secondary/50',
    icon: 'info',
    iconClass: 'text-secondary',
  },
  error: {
    container: 'bg-error/15 border-error',
    icon: 'error',
    iconClass: 'text-error',
  },
  'offline-fee': {
    container: 'bg-tertiary-container/35 border-tertiary/60',
    icon: 'payments',
    iconClass: 'text-on-tertiary-container',
  },
}

export function NoticeBanner({
  variant = 'info',
  icon,
  className = '',
  children,
  ...props
}) {
  const style = VARIANT_STYLES[variant] ?? VARIANT_STYLES.info
  return (
    <div
      className={`p-gutter-md rounded-md border flex items-start gap-gutter-sm ${style.container} ${className}`.trim()}
      {...props}
    >
      <Icon
        name={icon ?? style.icon}
        className={`text-title-lg shrink-0 mt-0.5 ${style.iconClass}`}
      />
      <div className="font-body text-body-sm text-on-surface text-pretty">
        {children}
      </div>
    </div>
  )
}
