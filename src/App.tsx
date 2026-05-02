import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AppProvider } from './context/AppContext'
import { AdminLayout } from './components/layout/AdminLayout'

import Login from './pages/admin/Login'
import Dashboard from './pages/admin/Dashboard'
import Schedule from './pages/admin/Schedule'
import Patients from './pages/admin/Patients'
import PatientProfile from './pages/admin/PatientProfile'
import Documentation from './pages/admin/Documentation'
import Billing from './pages/admin/Billing'
import Analytics from './pages/admin/Analytics'
import Telehealth from './pages/admin/Telehealth'
import Booking from './pages/public/Booking'

function RequireAuth({ children }: { children: React.ReactNode }) {
  const isAuth = localStorage.getItem('admin_auth') === '1'
  return isAuth ? <>{children}</> : <Navigate to="/admin/login" replace />
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          {/* Public */}
          <Route path="/" element={<Booking />} />

          {/* Admin login */}
          <Route path="/admin/login" element={<Login />} />

          {/* Admin (protected) */}
          <Route
            path="/admin"
            element={
              <RequireAuth>
                <AdminLayout>
                  <Dashboard />
                </AdminLayout>
              </RequireAuth>
            }
          />
          <Route
            path="/admin/schedule"
            element={
              <RequireAuth>
                <AdminLayout>
                  <Schedule />
                </AdminLayout>
              </RequireAuth>
            }
          />
          <Route
            path="/admin/patients"
            element={
              <RequireAuth>
                <AdminLayout>
                  <Patients />
                </AdminLayout>
              </RequireAuth>
            }
          />
          <Route
            path="/admin/patients/:id"
            element={
              <RequireAuth>
                <AdminLayout>
                  <PatientProfile />
                </AdminLayout>
              </RequireAuth>
            }
          />
          <Route
            path="/admin/documentation"
            element={
              <RequireAuth>
                <AdminLayout>
                  <Documentation />
                </AdminLayout>
              </RequireAuth>
            }
          />
          <Route
            path="/admin/billing"
            element={
              <RequireAuth>
                <AdminLayout>
                  <Billing />
                </AdminLayout>
              </RequireAuth>
            }
          />
          <Route
            path="/admin/analytics"
            element={
              <RequireAuth>
                <AdminLayout>
                  <Analytics />
                </AdminLayout>
              </RequireAuth>
            }
          />
          <Route
            path="/admin/telehealth"
            element={
              <RequireAuth>
                <AdminLayout>
                  <Telehealth />
                </AdminLayout>
              </RequireAuth>
            }
          />

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AppProvider>
  )
}
