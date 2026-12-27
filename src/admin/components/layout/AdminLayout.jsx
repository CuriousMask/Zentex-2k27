import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { AdminSidebar } from './AdminSidebar.jsx'
import { AdminTopBar } from './AdminTopBar.jsx'

const AdminPageTitleContext = createContext(null)

/**
 * Lets page components set the top-bar title without prop-drilling.
 * Usage in a page: useAdminPageTitle('Registrations')
 */
export function useAdminPageTitle(title) {
  const setTitle = useContext(AdminPageTitleContext)
  useEffect(() => {
    setTitle?.(title)
    return () => setTitle?.('')
  }, [title, setTitle])
}

/**
 * AdminLayout — full-height sidebar + content shell.
 * On desktop (≥lg): permanent visible sidebar.
 * On mobile/tablet: hamburger button reveals an overlay drawer.
 */
export function AdminLayout({ children }) {
  const [pageTitle, setPageTitle] = useState('')
  const [drawerOpen, setDrawerOpen] = useState(false)

  const openDrawer = useCallback(() => setDrawerOpen(true), [])
  const closeDrawer = useCallback(() => setDrawerOpen(false), [])

  // Close drawer on Escape key.
  useEffect(() => {
    if (!drawerOpen) return
    const handler = (event) => {
      if (event.key === 'Escape') closeDrawer()
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [drawerOpen, closeDrawer])

  return (
    <AdminPageTitleContext.Provider value={setPageTitle}>
      <div className="min-h-screen bg-surface flex">
        {/* Desktop sidebar — always visible ≥lg */}
        <div className="hidden lg:flex lg:w-72 lg:shrink-0 lg:flex-col">
          <div className="sticky top-0 h-screen overflow-hidden">
            <AdminSidebar />
          </div>
        </div>

        {/* Mobile drawer overlay */}
        {drawerOpen && (
          <div className="lg:hidden fixed inset-0 z-40 flex">
            {/* Backdrop */}
            <div
              className="absolute inset-0 bg-surface/70 backdrop-blur-sm"
              aria-hidden="true"
              onClick={closeDrawer}
            />
            {/* Drawer panel */}
            <div className="relative z-50 w-72 h-full flex flex-col">
              <AdminSidebar onClose={closeDrawer} />
            </div>
          </div>
        )}

        {/* Main content */}
        <div className="flex-1 flex flex-col min-w-0">
          <AdminTopBar title={pageTitle} onMenuOpen={openDrawer} />
          <main className="flex-1 overflow-auto">
            {children}
          </main>
        </div>
      </div>
    </AdminPageTitleContext.Provider>
  )
}
