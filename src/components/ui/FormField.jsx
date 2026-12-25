export function FormField({
  id,
  label,
  required = false,
  error,
  className = '',
  children,
}) {
  return (
    <label htmlFor={id} className={`flex flex-col gap-gutter-xs ${className}`.trim()}>
      <span className="font-label text-label-lg text-on-surface">
        {label} {required && <span className="text-secondary">*</span>}
      </span>
      {children}
      {error && (
        <span className="font-body text-body-sm text-error" role="alert">
          {error}
        </span>
      )}
    </label>
  )
}
