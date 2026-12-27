/**
 * AdminTopBar — displayed above page content on mobile to show the page title
 * and a hamburger to open the sidebar drawer.
 */
export function AdminTopBar({ title, onMenuOpen }) {
  return (
    <header className="lg:hidden sticky top-0 z-30 bg-surface-container-low/90 backdrop-blur-sm border-b border-outline-variant px-gutter-md py-gutter-sm flex items-center gap-gutter-md">
      <button
        type="button"
        onClick={onMenuOpen}
        aria-label="Open navigation menu"
        className="w-10 h-10 flex items-center justify-center rounded-lg text-on-surface-variant hover:text-secondary hover:bg-surface-container transition-colors shrink-0"
      >
        <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
          menu
        </span>
      </button>
      {title && (
        <h1 className="font-display text-title-md text-on-surface truncate">
          {title}
        </h1>
      )}
    </header>
  )
}
