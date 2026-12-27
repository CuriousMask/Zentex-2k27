import { useEffect, useRef, useState } from 'react'

/**
 * Confirm modal for Verify / Reject actions.
 * Accepts an optional note (max 500 characters).
 */
export function VerifyRejectModal({ action, studentName, onConfirm, onCancel }) {
  const [note, setNote] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const textareaRef = useRef(null)

  const isVerify = action === 'verify'
  const title = isVerify ? 'Verify Registration' : 'Reject Registration'
  const confirmLabel = isVerify ? 'Verify' : 'Reject'
  const confirmCls = isVerify
    ? 'bg-success/80 text-on-primary border-success/60 hover:bg-success'
    : 'bg-error/80 text-on-primary border-error/60 hover:bg-error'

  useEffect(() => {
    textareaRef.current?.focus()
  }, [])

  useEffect(() => {
    const handler = (event) => {
      if (event.key === 'Escape') onCancel()
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onCancel])

  const handleConfirm = async () => {
    if (note.length > 500) {
      setError('Note must be 500 characters or fewer.')
      return
    }
    setError('')
    setSubmitting(true)
    try {
      await onConfirm(action, note.trim() || undefined)
    } catch (err) {
      setError(err?.message ?? 'Action failed. Please try again.')
      setSubmitting(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-surface/80 backdrop-blur-sm flex items-center justify-center p-gutter-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      onClick={(e) => { if (e.target === e.currentTarget) onCancel() }}
    >
      <div className="w-full max-w-lg bg-surface-container border border-outline-variant rounded-xl p-gutter-xl flex flex-col gap-gutter-lg shadow-xl shadow-primary/20">
        <div className="flex items-start justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-mono text-label-sm text-secondary uppercase">
              Confirm Action
            </span>
            <h2 id="modal-title" className="font-headline text-headline-md text-on-surface">
              {title}
            </h2>
            {studentName && (
              <p className="font-body text-body-md text-on-surface-variant">
                {isVerify ? 'Verify' : 'Reject'} registration for{' '}
                <strong className="text-on-surface">{studentName}</strong>?
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close"
            className="w-9 h-9 flex items-center justify-center rounded-full bg-surface-container-low border border-outline-variant text-on-surface-variant hover:border-secondary hover:text-secondary transition-colors shrink-0"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              close
            </span>
          </button>
        </div>

        {/* Note textarea */}
        <label className="flex flex-col gap-gutter-xs">
          <div className="flex items-center justify-between">
            <span className="font-label text-label-lg text-on-surface">
              Verification Note{' '}
              <span className="text-on-surface-variant font-body text-body-sm">(optional)</span>
            </span>
            <span className={`font-mono text-label-sm tabular-nums ${note.length > 500 ? 'text-error' : 'text-on-surface-variant'}`}>
              {note.length}/500
            </span>
          </div>
          <textarea
            ref={textareaRef}
            value={note}
            onChange={(e) => {
              setNote(e.target.value)
              if (error) setError('')
            }}
            placeholder={
              isVerify
                ? 'e.g. Roster verified against college student list'
                : 'e.g. Duplicate squad member detected on another team'
            }
            rows={3}
            maxLength={500}
            className="w-full rounded-md bg-surface-container-low border border-outline-variant text-on-surface placeholder:text-on-surface-variant/50 focus:border-secondary focus:ring-1 focus:ring-secondary font-body text-body-md px-gutter-md py-gutter-sm transition-colors duration-state-change resize-none"
          />
        </label>

        {error && (
          <div
            role="alert"
            className="p-gutter-sm rounded-md border bg-error/15 border-error flex items-start gap-gutter-sm"
          >
            <span className="material-symbols-outlined text-title-md text-error shrink-0 mt-0.5" aria-hidden="true">
              error
            </span>
            <span className="font-body text-body-sm text-on-surface">{error}</span>
          </div>
        )}

        <div className="flex gap-gutter-md justify-end">
          <button
            type="button"
            onClick={onCancel}
            disabled={submitting}
            className="px-gutter-lg py-gutter-sm rounded-full border border-outline-variant font-label text-label-lg text-on-surface-variant hover:border-secondary hover:text-secondary transition-colors disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={submitting || note.length > 500}
            className={`px-gutter-lg py-gutter-sm rounded-full border font-label text-label-lg text-on-primary transition-colors duration-state-change active:scale-95 disabled:opacity-50 disabled:pointer-events-none ${confirmCls}`}
          >
            {submitting ? (
              <span className="flex items-center gap-gutter-xs">
                <span className="material-symbols-outlined text-title-md animate-spin" aria-hidden="true">
                  progress_activity
                </span>
                Processing…
              </span>
            ) : (
              confirmLabel
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
