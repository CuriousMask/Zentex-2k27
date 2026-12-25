export function Icon({ name, className = '', label, ...props }) {
  return (
    <span
      className={`material-symbols-outlined ${className}`.trim()}
      aria-hidden={label ? undefined : 'true'}
      aria-label={label}
      role={label ? 'img' : undefined}
      {...props}
    >
      {name}
    </span>
  )
}
