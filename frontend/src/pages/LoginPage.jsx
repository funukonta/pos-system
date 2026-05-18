import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import Button from '../components/Button'
import Input from '../components/Input'

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()

  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [loading,  setLoading]  = useState(false)
  const [error,    setError]    = useState('')

  const handleSubmit = async e => {
    e.preventDefault()
    if (!username || !password) return
    setLoading(true)
    setError('')
    try {
      const user = await login(username, password)
      navigate(user.role === 'cashier' ? '/pos' : '/admin', { replace: true })
    } catch (err) {
      setError(err.message || 'Username atau password salah')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{
      minHeight: '100dvh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: 'var(--space-4)', background: 'var(--color-bg)',
    }}>
      <div style={{
        width: '100%', maxWidth: '400px',
        background: 'var(--color-surface)',
        borderRadius: 'var(--radius-xl)',
        padding: 'var(--space-10)',
        boxShadow: 'var(--shadow-lg)',
      }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 'var(--space-8)' }}>
          <span style={{ fontSize: 56, display: 'block', marginBottom: 'var(--space-3)' }}>🏪</span>
          <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 'var(--weight-bold)', fontSize: 'var(--text-2xl)', color: 'var(--color-text)' }}>
            KasirKu
          </h1>
          <p style={{ color: 'var(--color-muted)', fontSize: 'var(--text-sm)', marginTop: 'var(--space-1)' }}>
            Point of Sale System
          </p>
        </div>

        <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-lg)', fontWeight: 'var(--weight-bold)', marginBottom: 'var(--space-6)' }}>
          Selamat datang kembali
        </h2>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          <Input
            label="Username"
            placeholder="Masukkan username"
            value={username}
            onChange={e => setUsername(e.target.value)}
            disabled={loading}
            autoComplete="username"
          />
          <Input
            label="Password"
            type="password"
            placeholder="Masukkan password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            disabled={loading}
            error={error}
            autoComplete="current-password"
          />
          <Button
            type="submit" fullWidth loading={loading}
            disabled={!username || !password}
            style={{ marginTop: 'var(--space-2)' }}
          >
            Login
          </Button>
        </form>

        {/* Demo hint */}
        <div style={{
          marginTop: 'var(--space-8)', padding: 'var(--space-3)',
          background: 'var(--color-brand-light)', borderRadius: 'var(--radius-md)',
          fontSize: 'var(--text-xs)', color: 'var(--color-text-sub)',
          lineHeight: 1.6,
        }}>
          <p style={{ fontWeight: 'var(--weight-semibold)', color: 'var(--color-text)', marginBottom: 2 }}>Demo credentials:</p>
          <p>Admin: <code>admin</code> / <code>admin123</code></p>
          <p>Kasir: <code>cashier</code> / <code>cashier123</code></p>
        </div>
      </div>
    </div>
  )
}
