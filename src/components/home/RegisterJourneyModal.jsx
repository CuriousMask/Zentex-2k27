import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { SITE_CONFIG } from '../../data/siteConfig.js'
import { Icon } from '../ui/Icon.jsx'

export function RegisterJourneyModal({ open, onClose }) {
  useEffect(() => {
    if (!open) return undefined
    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        onClose()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [open, onClose])

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 bg-surface/85 backdrop-blur-md flex items-center justify-center p-gutter-md sm:p-gutter-lg"
      role="dialog"
      aria-modal="true"
      aria-labelledby="register-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="w-full max-w-xl max-h-[85svh] overflow-y-auto rounded-xl bg-surface-container border border-secondary/50 p-gutter-md sm:p-gutter-xl flex flex-col gap-gutter-md sm:gap-gutter-lg">
        <div className="flex items-start justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-mono text-label-sm text-secondary uppercase">
              ZENTEX 2K27 Registration
            </span>
            <h3
              id="register-modal-title"
              className="font-headline text-headline-md text-on-surface"
            >
              Choose Registration Journey
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close registration modal"
            className="w-10 h-10 rounded-full bg-surface-container-low border border-outline-variant text-on-surface hover:border-secondary hover:text-secondary flex items-center justify-center cursor-pointer transition-colors duration-state-change"
          >
            <Icon name="close" className="text-title-md" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
          <Link
            to="/register?category=technical"
            onClick={onClose}
            className="p-gutter-lg rounded-lg bg-surface-container-low border border-primary/60 hover:border-secondary flex flex-col gap-gutter-sm transition-colors duration-state-change"
          >
            <span className="font-mono text-label-sm text-secondary uppercase">
              Journey 01
            </span>
            <h4 className="font-headline text-title-lg text-on-surface">
              Technical Events
            </h4>
            <p className="font-body text-body-sm text-on-surface-variant">
              IDEA2WEB, CODECRAFT, DIGITAL ESCAPE ROOM, and NEWSNOVA.
            </p>
          </Link>

          <Link
            to="/register?category=non-technical"
            onClick={onClose}
            className="p-gutter-lg rounded-lg bg-surface-container-low border border-tertiary/60 hover:border-secondary flex flex-col gap-gutter-sm transition-colors duration-state-change"
          >
            <span className="font-mono text-label-sm text-on-tertiary-container uppercase">
              Journey 02
            </span>
            <h4 className="font-headline text-title-lg text-on-surface">
              Non-Technical Events
            </h4>
            <p className="font-body text-body-sm text-on-surface-variant">
              PIXEL BLOOM, AD FUSION, MEMORY BLITZ, and CAMPUS CLASH (Garena
              Free Fire).
            </p>
          </Link>
        </div>

        <p className="font-body text-body-sm text-on-surface-variant">
          {SITE_CONFIG.paymentPolicy}
        </p>
      </div>
    </div>
  )
}
