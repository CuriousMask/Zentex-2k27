import { Link } from 'react-router-dom'
import zentexLogo from '../../assets/images/zentex-logo.webp.png'
import { SITE_CONFIG } from '../../data/siteConfig.js'

export function BrandLogo({
  size = 'md',
  showDate = true,
  linked = true,
  className = '',
}) {
  const sizeClass = size === 'sm' ? 'w-8 h-8' : 'w-9 h-9'
  const titleClass = size === 'sm' ? 'text-title-lg' : 'text-title-md tracking-tight'

  const content = (
    <span className={`flex items-center gap-gutter-sm group ${className}`.trim()}>
      <img
        src={zentexLogo}
        alt="ZENTEX 2K27 Official Logo"
        className={`${sizeClass} object-contain shrink-0`}
      />
      <span className="flex flex-col">
        <span className={`font-display ${titleClass} text-on-surface`}>
          {SITE_CONFIG.brandName}{' '}
          <span className="text-secondary">{SITE_CONFIG.edition}</span>
        </span>
        {showDate && (
          <span className="font-mono text-label-sm text-on-surface-variant">
            {SITE_CONFIG.dateShort}
          </span>
        )}
      </span>
    </span>
  )

  if (!linked) return content

  return (
    <Link
      to="/#home"
      className="rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary"
    >
      {content}
    </Link>
  )
}
