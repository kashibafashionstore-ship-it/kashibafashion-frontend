import { HashRouter, Navigate, Route, Routes } from 'react-router-dom'
import AuthPage from './pages/AuthPage'
import { getUser } from './api'
import BillingPage from './pages/BillingPage'
import DashboardPage from './pages/DashboardPage'
import SettingsPage from './pages/SettingsPage'

// HashRouter keeps URLs like /#/dashboard so refresh works on any static host.
export default function App() {
  const user = getUser()
  if (!user) return <AuthPage />
  const admin = user.role === 'admin'
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<BillingPage />} />
        <Route path="/dashboard" element={admin ? <DashboardPage /> : <Navigate to="/" replace />} />
        <Route path="/settings" element={admin ? <SettingsPage /> : <Navigate to="/" replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </HashRouter>
  )
}
