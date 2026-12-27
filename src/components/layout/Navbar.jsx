import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { SITE_CONFIG } from '../../data/siteConfig.js'
import { Button } from '../ui/Button.jsx'
import { Icon } from '../ui/Icon.jsx'
import { BrandLogo } from './BrandLogo.jsx'

export function Navbar({
  mode = 'home',
  activeSection = '',
  backTo = '/#technical-events',
  onRegisterClick,
}) {
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    if (!menuOpen) return undefined
    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setMenuOpen(false)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [menuOpen])

  const closeMenu = () => setMenuOpen(false)

  return (
    <header className="sticky top-0 z-50 bg-surface/85 backdrop-blur-md border-b border-outline-variant">
      <div className="max-w-7xl mx-auto px-gutter-md sm:px-gutter-lg py-gutter-sm sm:py-gutter-md flex items-center justify-between gap-gutter-sm sm:gap-gutter-md min-w-0">
        <BrandLogo size="md" showDate />

        <nav
          aria-label="Primary Navigation"
          className="hidden lg:flex items-center gap-gutter-lg"
        >
          {SITE_CONFIG.navLinks.map((link) => {
            const isActive = activeSection
              ? activeSection === link.hash
              : mode === 'home' && link.hash === '#home'
            return (
              <Link
                key={link.hash}
                to={link.to}
                className={`font-label text-label-lg transition-colors duration-state-change ${
                  isActive
                    ? 'text-on-surface hover:text-secondary'
                    : 'text-on-surface-variant hover:text-secondary'
                }`}
              >
                {link.label}
              </Link>
            )
          })}
        </nav>

        <div className="flex items-center gap-gutter-sm shrink-0">
          {mode === 'home' ? (
            onRegisterClick ? (
              <Button
                variant="primary"
                onClick={onRegisterClick}
                className="px-gutter-sm sm:px-gutter-lg"
              >
                <span className="text-body-sm sm:text-label-lg whitespace-nowrap">
                  Register Now
                </span>
              </Button>
            ) : (
              <Button
                variant="primary"
                to={SITE_CONFIG.routes.register}
                className="px-gutter-sm sm:px-gutter-lg"
              >
                <span className="text-body-sm sm:text-label-lg whitespace-nowrap">
                  Register Now
                </span>
              </Button>
            )
          ) : (
            <Button
              variant="secondary"
              to={backTo}
              aria-label="Back to events"
              className="px-gutter-sm sm:px-gutter-md"
            >
              <Icon name="arrow_back" className="text-title-md" />
              <span className="hidden min-[400px]:inline text-label-lg whitespace-nowrap">
                Back to Events
              </span>
            </Button>
          )}

          <Button
            variant="icon"
            className="lg:hidden"
            aria-label="Toggle navigation menu"
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            <Icon name={menuOpen ? 'close' : 'menu'} className="text-title-lg" />
          </Button>
        </div>
      </div>

      {menuOpen && (
        <div
          id="mobile-menu"
          className="lg:hidden border-t border-outline-variant bg-surface-container-low px-gutter-lg py-gutter-md"
        >
          <nav
            aria-label="Mobile Navigation"
            className="flex flex-col gap-gutter-md"
          >
            {SITE_CONFIG.navLinks.map((link) => {
              const isActive = activeSection
                ? activeSection === link.hash
                : mode === 'home' && link.hash === '#home'
              return (
                <Link
                  key={link.hash}
                  to={link.to}
                  onClick={closeMenu}
                  className={`py-gutter-xs font-label text-label-lg transition-colors duration-state-change ${
                    isActive
                      ? 'text-on-surface hover:text-secondary'
                      : 'text-on-surface-variant hover:text-secondary'
                  }`}
                >
                  {link.label}
                </Link>
              )
            })}
          </nav>
        </div>
      )}
    </header>
  )
}
