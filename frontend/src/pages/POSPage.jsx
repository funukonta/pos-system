import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { useCart } from '../contexts/CartContext'
import { useToast } from '../contexts/ToastContext'
import MenuPanel from './MenuPanel'
import CartPanel from './CartPanel'
import PaymentModal from './PaymentModal'
import ReceiptModal from './ReceiptModal'
import { ConfirmDialog } from '../components/Modal'

function useIsTablet() {
  const [ok, setOk] = useState(() => window.innerWidth >= 768)
  useEffect(() => {
    const h = () => setOk(window.innerWidth >= 768)
    window.addEventListener('resize', h)
    return () => window.removeEventListener('resize', h)
  }, [])
  return ok
}

export default function POSPage() {
  const { user, logout } = useAuth()
  const { items, dispatch } = useCart()
  const toast = useToast()
  const navigate = useNavigate()
  const isTablet = useIsTablet()

  const [activeTab,     setActiveTab]     = useState('menu')  // phone only
  const [paymentOpen,   setPaymentOpen]   = useState(false)
  const [receiptOpen,   setReceiptOpen]   = useState(false)
  const [completedOrder,setCompletedOrder]= useState(null)

  // Warn on browser tab close / refresh if cart has items
  useEffect(() => {
    const handler = e => {
      if (items.length > 0) {
        e.preventDefault()
        e.returnValue = ''
      }
    }
    window.addEventListener('beforeunload', handler)
    return () => window.removeEventListener('beforeunload', handler)
  }, [items.length])

  const handlePaymentSuccess = order => {
    setCompletedOrder(order)
    setPaymentOpen(false)
    setReceiptOpen(true)
  }

  const handleNewOrder = () => {
    dispatch({ type: 'CLEAR' })
    setReceiptOpen(false)
    setCompletedOrder(null)
    setActiveTab('menu')
  }

  const handleLogout = () => { logout(); navigate('/login', { replace: true }) }

  const cartCount = items.reduce((s, i) => s + i.qty, 0)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', background: 'var(--color-bg)' }}>
      {/* ── Header ── */}
      <header style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '0 var(--space-5)',
        height: '56px',
        background: 'var(--color-surface)',
        borderBottom: '1px solid var(--color-border)',
        boxShadow: 'var(--shadow-sm)',
        flexShrink: 0,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
          <span style={{ fontSize: '22px' }}>🏪</span>
          <span style={{ fontFamily: 'var(--font-display)', fontWeight: 'var(--weight-bold)', fontSize: 'var(--text-md)' }}>
            KasirKu
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)' }}>
          <button
            onClick={() => navigate('/pos/history')}
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-text-sub)', fontSize: 'var(--text-sm)', fontWeight: 'var(--weight-medium)' }}
          >
            📋 Riwayat
          </button>
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', cursor: 'pointer' }} onClick={handleLogout}>
            <div style={{
              width: 32, height: 32, borderRadius: 'var(--radius-full)',
              background: 'var(--color-brand-light)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 'var(--text-sm)', fontWeight: 'var(--weight-semibold)', color: 'var(--color-brand)',
            }}>
              {user?.name?.[0] || 'C'}
            </div>
            <span style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-sub)' }}>{user?.name}</span>
          </div>
        </div>
      </header>

      {/* ── Body ── */}
      {isTablet ? (
        // Tablet: side-by-side 60/40
        <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
          <div style={{ flex: '0 0 60%', overflowY: 'auto', borderRight: '1px solid var(--color-border)' }}>
            <MenuPanel />
          </div>
          <div style={{ flex: '0 0 40%', display: 'flex', flexDirection: 'column' }}>
            <CartPanel onPayNow={() => setPaymentOpen(true)} />
          </div>
        </div>
      ) : (
        // Phone: bottom tab navigation
        <>
          <div style={{ flex: 1, overflow: 'hidden' }}>
            {activeTab === 'menu'
              ? <div style={{ height: '100%', overflowY: 'auto' }}><MenuPanel /></div>
              : <CartPanel onPayNow={() => setPaymentOpen(true)} />
            }
          </div>
          <div style={{
            display: 'flex', borderTop: '1px solid var(--color-border)',
            background: 'var(--color-surface)', flexShrink: 0,
          }}>
            {[
              { id: 'menu', label: 'Menu', icon: '🍽️' },
              { id: 'cart', label: `Keranjang${cartCount > 0 ? ` (${cartCount})` : ''}`, icon: '🛒' },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                style={{
                  flex: 1, padding: 'var(--space-3)',
                  display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4,
                  background: 'none', border: 'none', cursor: 'pointer',
                  color: activeTab === tab.id ? 'var(--color-brand)' : 'var(--color-muted)',
                  fontWeight: activeTab === tab.id ? 'var(--weight-semibold)' : 'var(--weight-regular)',
                  fontSize: 'var(--text-xs)', transition: 'color 150ms',
                }}
              >
                <span style={{ fontSize: '20px' }}>{tab.icon}</span>
                <span>{tab.label}</span>
              </button>
            ))}
          </div>
        </>
      )}

      {/* ── Modals ── */}
      <PaymentModal open={paymentOpen} onClose={() => setPaymentOpen(false)} onSuccess={handlePaymentSuccess} />
      <ReceiptModal open={receiptOpen} order={completedOrder} onNewOrder={handleNewOrder} />

      {/* (in-app navigation guard removed — browser warns on tab close when cart has items) */}
    </div>
  )
}
