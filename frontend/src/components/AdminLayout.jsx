import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

const NAV = [
  { label: 'Dashboard', icon: '📊', to: '/admin',          end: true },
  { label: 'Laporan',   icon: '📈', to: '/admin/reports'            },
  { label: 'Menu',      icon: '🍽️', to: '/admin/menu'               },
  { label: 'Staff',     icon: '👥', to: '/admin/staff'              },
  { label: 'Pengaturan',icon: '⚙️', to: '/admin/settings'           },
]

export default function AdminLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => { logout(); navigate('/login', { replace: true }) }

  return (
    <div style={{ display: 'flex', height: '100vh', background: 'var(--color-bg)' }}>
      {/* ── Sidebar ── */}
      <aside style={{
        width: '220px', flexShrink: 0,
        background: 'var(--color-surface)',
        borderRight: '1px solid var(--color-border)',
        display: 'flex', flexDirection: 'column',
        padding: 'var(--space-6) 0',
      }}>
        {/* Logo */}
        <div style={{ padding: '0 var(--space-5)', marginBottom: 'var(--space-8)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
            <span style={{ fontSize: '28px' }}>🏪</span>
            <div>
              <p style={{ fontFamily: 'var(--font-display)', fontWeight: 'var(--weight-bold)', fontSize: 'var(--text-md)', lineHeight: 1.2 }}>KasirKu</p>
              <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-muted)' }}>POS System</p>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, padding: '0 var(--space-3)' }}>
          {NAV.map(item => (
            <NavLink
              key={item.to} to={item.to} end={item.end}
              style={({ isActive }) => ({
                display: 'flex', alignItems: 'center', gap: 'var(--space-3)',
                padding: 'var(--space-3)',
                borderRadius: 'var(--radius-md)',
                marginBottom: 'var(--space-1)',
                color: isActive ? 'var(--color-brand)' : 'var(--color-text-sub)',
                background: isActive ? 'var(--color-brand-light)' : 'transparent',
                fontWeight: isActive ? 'var(--weight-semibold)' : 'var(--weight-regular)',
                fontSize: 'var(--text-base)',
                textDecoration: 'none',
                transition: 'all 120ms',
              })}
            >
              <span>{item.icon}</span><span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        {/* User + Logout */}
        <div style={{ borderTop: '1px solid var(--color-border)', padding: 'var(--space-4) var(--space-3) 0', marginTop: 'var(--space-4)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', padding: 'var(--space-2) var(--space-3)', marginBottom: 'var(--space-2)' }}>
            <div style={{
              width: 32, height: 32, borderRadius: 'var(--radius-full)',
              background: 'var(--color-brand-light)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 'var(--text-sm)', fontWeight: 'var(--weight-semibold)', color: 'var(--color-brand)',
            }}>
              {user?.name?.[0] || 'A'}
            </div>
            <div>
              <p style={{ fontSize: 'var(--text-sm)', fontWeight: 'var(--weight-medium)' }}>{user?.name}</p>
              <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-muted)', textTransform: 'capitalize' }}>Admin</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            style={{
              display: 'flex', alignItems: 'center', gap: 'var(--space-2)',
              width: '100%', padding: 'var(--space-2) var(--space-3)',
              borderRadius: 'var(--radius-md)',
              color: 'var(--color-danger)',
              fontSize: 'var(--text-sm)', fontWeight: 'var(--weight-medium)',
              cursor: 'pointer', border: 'none', background: 'none',
            }}
          >
            <span>🚪</span><span>Logout</span>
          </button>
        </div>
      </aside>

      {/* ── Main ── */}
      <main style={{ flex: 1, overflowY: 'auto', padding: 'var(--space-8)' }}>
        <Outlet />
      </main>
    </div>
  )
}
