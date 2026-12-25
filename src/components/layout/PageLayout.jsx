import { Footer } from './Footer.jsx'
import { Navbar } from './Navbar.jsx'
import { ScrollManager } from './ScrollManager.jsx'

export function PageLayout({
  navMode = 'inner',
  activeSection = '',
  backTo = '/#technical-events',
  onRegisterClick,
  mainClassName = 'bg-gradient-to-b from-surface via-surface-container-low to-surface',
  children,
}) {
  return (
    <div className="min-h-screen flex flex-col relative overflow-x-clip bg-surface text-on-surface">
      <ScrollManager />
      <Navbar
        mode={navMode}
        activeSection={activeSection}
        backTo={backTo}
        onRegisterClick={onRegisterClick}
      />
      <main className={`flex-1 ${mainClassName}`.trim()}>{children}</main>
      <Footer />
    </div>
  )
}
