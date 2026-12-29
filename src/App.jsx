import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { PageLayout } from './components/layout/PageLayout.jsx'
import { Badge } from './components/ui/Badge.jsx'
import { Button } from './components/ui/Button.jsx'
import { Icon } from './components/ui/Icon.jsx'
import { SITE_CONFIG } from './data/siteConfig.js'
import { EventDetailPage } from './pages/EventDetailPage.jsx'
import { HomePage } from './pages/HomePage.jsx'
import { RegistrationPage } from './pages/RegistrationPage.jsx'
import { RegistrationSuccessPage } from './pages/RegistrationSuccessPage.jsx'
import { AdminAuthProvider } from './admin/contexts/AdminAuthContext.jsx'
import { RequireAdminAuth } from './admin/components/RequireAdminAuth.jsx'
import { AdminLayout } from './admin/components/layout/AdminLayout.jsx'
import { AdminLoginPage } from './admin/pages/AdminLoginPage.jsx'
import { AdminRegistrationsPage } from './admin/pages/AdminRegistrationsPage.jsx'
import { AdminRegistrationDetailPage } from './admin/pages/AdminRegistrationDetailPage.jsx'
import { AdminExportPage } from './admin/pages/AdminExportPage.jsx'
import { AdminManagementPage } from './admin/pages/AdminManagementPage.jsx'

function NotFoundPage() {
  return (
    <PageLayout navMode="inner" backTo={SITE_CONFIG.routes.home}>
      <section className="max-w-4xl mx-auto px-gutter-lg py-section-lg flex flex-col items-center text-center gap-gutter-lg">
        <Badge variant="nontech">404 // Not Found</Badge>
        <h1 className="font-display text-display-lg-mobile md:text-display-lg text-on-surface text-balance">
          Page Not Found
        </h1>
        <p className="font-body text-body-lg text-on-surface-variant max-w-prose">
          The requested page could not be found.
        </p>
        <Button variant="primary" to={SITE_CONFIG.routes.home}>
          <Icon name="home" className="text-title-md" />
          <span>Back to Homepage</span>
        </Button>
      </section>
    </PageLayout>
  )
}

function AdminRoutes() {
  return (
    <Routes>
      <Route path="login" element={<AdminLoginPage />} />
      <Route
        path="*"
        element={
          <RequireAdminAuth>
            <AdminLayout>
              <Routes>
                <Route index element={<Navigate to="registrations" replace />} />
                <Route path="registrations" element={<AdminRegistrationsPage />} />
                <Route path="registrations/:id" element={<AdminRegistrationDetailPage />} />
                <Route path="export" element={<AdminExportPage />} />
                <Route path="admins" element={<AdminManagementPage />} />
              </Routes>
            </AdminLayout>
          </RequireAdminAuth>
        }
      />
    </Routes>
  )
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path={SITE_CONFIG.routes.home} element={<HomePage />} />
        <Route
          path={SITE_CONFIG.routes.eventDetail}
          element={<EventDetailPage />}
        />
        <Route path={SITE_CONFIG.routes.register} element={<RegistrationPage />} />
        <Route path={SITE_CONFIG.routes.registerSuccess}
          element={<RegistrationSuccessPage />}
        />
        <Route path="*" element={<NotFoundPage />} />

        {/* Admin section — wrapped in one AdminAuthProvider so login and
            dashboard share the same session context. */}
        <Route
          path="/admin/*"
          element={
            <AdminAuthProvider>
              <AdminRoutes />
            </AdminAuthProvider>
          }
        />
      </Routes>
    </BrowserRouter>
  )
}

export default App
