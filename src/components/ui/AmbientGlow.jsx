const COLOR_MAP = {
  primary: 'bg-primary/25',
  secondary: 'bg-secondary/15',
  tertiary: 'bg-tertiary/15',
}

export function AmbientGlow({
  color = 'primary',
  className = '',
}) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute rounded-full blur-3xl ${COLOR_MAP[color] ?? COLOR_MAP.primary} ${className}`.trim()}
    />
  )
}
