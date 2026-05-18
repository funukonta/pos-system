import { Component } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './contexts/AuthContext'
import { ToastProvider } from './contexts/ToastContext'
import { CartProvider } from './contexts/CartContext'
import AdminLayout from './components/AdminLayout'
import LoginPage from './pages/LoginPage'
import POSPage from './pages/POSPage'
import OrderHistoryPage from './pages/OrderHistoryPage'
import DashboardPage from './pages/admin/DashboardPage'
import ReportsPage from './pages/admin/ReportsPage'
import MenuManagementPage from './pages/admin/MenuManagementPage'
import StaffPage from './pages/admin/StaffPage'
import SettingsPage from './pages/admin/SettingsPage'

function ProtectedRoute({ children, roles }) {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  if (roles && !roles.includes(user.role)) {
    const isAdmin = user.role !== 'cashier'
    return <Navigate to={isAdmin ? '/admin' : '/pos'} replace />
  }
  return children
}

function AppRoutes() {
  const { user } = useAuth()
  const defaultRedirect = user
    ? user.role === 'cashier' ? '/pos' : '/admin'
    : '/login'

  return (
    <Routes>
      <Route
        path="/login"
        element={user ? <Navigate to={defaultRedirect} replace /> : <LoginPage />}
      />

      {/* Cashier POS */}
      <Route
        path="/pos"
        element={
          <ProtectedRoute roles={['cashier', 'tenant_admin', 'super_admin']}>
            <CartProvider>
              <POSPage />
            </CartProvider>
          </ProtectedRoute>
        }
      />
      <Route
        path="/pos/history"
        element={
          <ProtectedRoute roles={['cashier', 'tenant_admin', 'super_admin']}>
            <OrderHistoryPage />
          </ProtectedRoute>
        }
      />

      {/* Admin */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute roles={['tenant_admin', 'super_admin']}>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<DashboardPage />} />
        <Route path="reports" element={<ReportsPage />} />
        <Route path="menu" element={<MenuManagementPage />} />
        <Route path="staff" element={<StaffPage />} />
        <Route path="settings" element={<SettingsPage />} />
      </Route>

      <Route path="/" element={<Navigate to={defaultRedirect} replace />} />
      <Route path="*" element={<Navigate to={defaultRedirect} replace />} />
    </Routes>
  )
}

class ErrorBoundary extends Component {
  state = { error: null }
  static getDerivedStateFromError(error) { return { error } }
  render() {
    if (this.state.error) {
      return (
        <div style={{ padding: 32, fontFamily: 'monospace', background: '#FEE2E2', minHeight: '100dvh' }}>
          <h2 style={{ color: '#DC2626', marginBottom: 16 }}>⚠️ Terjadi kesalahan</h2>
          <pre style={{ fontSize: 13, whiteSpace: 'pre-wrap', color: '#7F1D1D' }}>
            {this.state.error.message}
            {this.state.error.stack}
          </pre>
          <button onClick={() => this.setState({ error: null })} style={{ marginTop: 16, padding: '8px 16px', cursor: 'pointer' }}>Coba lagi</button>
        </div>
      )
    }
    return this.props.children
  }
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <ToastProvider>
          <AppRoutes />
        </ToastProvider>
      </AuthProvider>
    </ErrorBoundary>
  )
}
