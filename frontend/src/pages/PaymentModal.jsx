import { useState } from 'react'
import { useCart } from '../contexts/CartContext'
import { useAuth } from '../contexts/AuthContext'
import { useToast } from '../contexts/ToastContext'
import { createOrder, payOrder, getSettings } from '../utils/api'
import { formatCurrency, parseCurrencyInput } from '../utils/currency'
import Modal from '../components/Modal'
import Button from '../components/Button'

const METHODS = [
  { id: 'cash',     label: 'Tunai',    icon: '💵' },
  { id: 'qris',     label: 'QRIS',     icon: '📱' },
  { id: 'transfer', label: 'Transfer', icon: '🏦' },
  { id: 'card',     label: 'Kartu',    icon: '💳' },
]

export default function PaymentModal({ open, onClose, onSuccess }) {
  const { user } = useAuth()
  const toast = useToast()
  const { items, orderType, tableNumber, discount, discountAmount, subtotal, tax, total, dispatch } = useCart()

  const [method,        setMethod]        = useState(null)
  const [cashReceived,  setCashReceived]  = useState('')
  const [confirmed,     setConfirmed]     = useState(false) // for QRIS/transfer/card
  const [loading,       setLoading]       = useState(false)
  const [qrisImage,     setQrisImage]     = useState(null)

  // Fetch QRIS image when modal opens and method is selected
  const handleSelectMethod = async m => {
    setMethod(m)
    setConfirmed(false)
    if (m === 'qris' && !qrisImage) {
      try {
        const s = await getSettings()
        setQrisImage(s.qris_image || null)
      } catch { /* ignore */ }
    }
  }

  const change = method === 'cash'
    ? parseCurrencyInput(cashReceived) - total
    : 0

  const canConfirm = (() => {
    if (!method) return false
    if (method === 'cash') return parseCurrencyInput(cashReceived) >= total
    return confirmed
  })()

  const handleConfirm = async () => {
    setLoading(true)
    try {
      const orderPayload = {
        type:            orderType,
        table_number:    tableNumber,
        discount_amount: discountAmount,
        discount_type:   discount?.type || '',
        discount_reason: discount?.reason || '',
        notes:           '',
        items: items.map(i => ({
          menu_item_id: i.id,
          name:         i.name,
          price:        i.price,
          quantity:     i.qty,
          note:         i.note || '',
        })),
      }
      const order = await createOrder(orderPayload)

      const payPayload = {
        payment_method: method,
        cash_received:  method === 'cash' ? parseCurrencyInput(cashReceived) : 0,
      }
      const paid = await payOrder(order.id, payPayload)

      // Reset state
      setMethod(null)
      setCashReceived('')
      setConfirmed(false)

      onSuccess(paid)
    } catch (err) {
      toast.error('Pembayaran gagal. Periksa koneksi dan coba lagi.')
    } finally {
      setLoading(false)
    }
  }

  const handleClose = () => {
    if (loading) return
    setMethod(null)
    setCashReceived('')
    setConfirmed(false)
    onClose()
  }

  return (
    <Modal open={open} onClose={handleClose} title="Pembayaran" maxWidth="480px">
      {/* Total */}
      <div style={{
        textAlign: 'center', marginBottom: 'var(--space-6)',
        padding: 'var(--space-4)', background: 'var(--color-brand-light)', borderRadius: 'var(--radius-lg)',
      }}>
        <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-muted)', marginBottom: 4 }}>Total Pembayaran</p>
        <p style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-3xl)', fontWeight: 'var(--weight-bold)', color: 'var(--color-text)' }}>
          {formatCurrency(total)}
        </p>
      </div>

      {/* Method grid */}
      <p style={{ fontSize: 'var(--text-sm)', fontWeight: 'var(--weight-medium)', color: 'var(--color-text-sub)', marginBottom: 'var(--space-3)' }}>
        Metode Pembayaran
      </p>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-2)', marginBottom: 'var(--space-5)' }}>
        {METHODS.map(m => (
          <button
            key={m.id}
            onClick={() => handleSelectMethod(m.id)}
            style={{
              height: '60px', borderRadius: 'var(--radius-md)', cursor: 'pointer',
              border: method === m.id ? '2px solid var(--color-brand)' : '1.5px solid var(--color-border)',
              background: method === m.id ? 'var(--color-brand-light)' : 'var(--color-surface)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 'var(--space-2)',
              fontFamily: 'var(--font-body)', fontSize: 'var(--text-base)', fontWeight: 'var(--weight-medium)',
              color: method === m.id ? 'var(--color-brand)' : 'var(--color-text)',
              transition: 'all 150ms',
            }}
          >
            <span style={{ fontSize: '20px' }}>{m.icon}</span>
            {m.label}
          </button>
        ))}
      </div>

      {/* Conditional UI */}
      {method === 'cash' && (
        <div style={{ marginBottom: 'var(--space-5)', animation: 'slideUp 150ms ease-out' }}>
          <label style={{ fontSize: 'var(--text-sm)', fontWeight: 'var(--weight-medium)', color: 'var(--color-text-sub)', display: 'block', marginBottom: 'var(--space-1)' }}>
            Uang diterima
          </label>
          <input
            type="number" placeholder="0"
            value={cashReceived}
            onChange={e => setCashReceived(e.target.value)}
            style={{
              width: '100%', height: '52px',
              border: '1.5px solid var(--color-border)', borderRadius: 'var(--radius-md)',
              padding: '0 var(--space-4)', fontSize: 'var(--text-lg)',
              fontFamily: 'var(--font-mono)', background: 'var(--color-surface)', outline: 'none',
            }}
          />
          {parseCurrencyInput(cashReceived) >= total && (
            <div style={{
              marginTop: 'var(--space-3)', padding: 'var(--space-3)',
              background: 'var(--color-success-bg)', borderRadius: 'var(--radius-md)',
              display: 'flex', justifyContent: 'space-between',
            }}>
              <span style={{ fontSize: 'var(--text-sm)', color: 'var(--color-success)', fontWeight: 'var(--weight-semibold)' }}>Kembalian</span>
              <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 'var(--weight-bold)', color: 'var(--color-success)' }}>
                {formatCurrency(change)}
              </span>
            </div>
          )}
        </div>
      )}

      {method === 'qris' && (
        <div style={{ textAlign: 'center', marginBottom: 'var(--space-5)', animation: 'slideUp 150ms ease-out' }}>
          {qrisImage ? (
            <img src={qrisImage} alt="QRIS" style={{ width: '200px', height: '200px', objectFit: 'contain', margin: '0 auto var(--space-3)', display: 'block' }} />
          ) : (
            <div style={{
              width: 200, height: 200, margin: '0 auto var(--space-3)',
              background: 'var(--color-skeleton)', borderRadius: 'var(--radius-lg)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: 'var(--color-muted)', fontSize: 'var(--text-sm)', flexDirection: 'column', gap: 8,
            }}>
              <span style={{ fontSize: 32 }}>📱</span>
              <span>Upload QRIS di Pengaturan</span>
            </div>
          )}
          <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-sub)', marginBottom: 'var(--space-3)' }}>
            Pelanggan scan dan input nominal secara manual di aplikasi mereka.
          </p>
          <button
            onClick={() => setConfirmed(true)}
            style={{
              width: '100%', height: '44px', borderRadius: 'var(--radius-md)', cursor: 'pointer',
              background: confirmed ? 'var(--color-success-bg)' : 'var(--color-bg)',
              border: '1.5px solid var(--color-border)',
              color: confirmed ? 'var(--color-success)' : 'var(--color-text)',
              fontFamily: 'var(--font-body)', fontSize: 'var(--text-base)', fontWeight: 'var(--weight-semibold)',
            }}
          >
            {confirmed ? '✓ Pembayaran Diterima' : 'Konfirmasi Pembayaran Diterima'}
          </button>
        </div>
      )}

      {(method === 'transfer' || method === 'card') && (
        <div style={{ marginBottom: 'var(--space-5)', animation: 'slideUp 150ms ease-out' }}>
          <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-sub)', marginBottom: 'var(--space-3)' }}>
            Konfirmasi setelah pembayaran diterima.
          </p>
          <button
            onClick={() => setConfirmed(true)}
            style={{
              width: '100%', height: '44px', borderRadius: 'var(--radius-md)', cursor: 'pointer',
              background: confirmed ? 'var(--color-success-bg)' : 'var(--color-bg)',
              border: '1.5px solid var(--color-border)',
              color: confirmed ? 'var(--color-success)' : 'var(--color-text)',
              fontFamily: 'var(--font-body)', fontSize: 'var(--text-base)', fontWeight: 'var(--weight-semibold)',
            }}
          >
            {confirmed ? '✓ Pembayaran Diterima' : 'Konfirmasi Pembayaran Diterima'}
          </button>
        </div>
      )}

      <Button variant="primary" fullWidth loading={loading} disabled={!canConfirm} onClick={handleConfirm}>
        Konfirmasi Pembayaran →
      </Button>
    </Modal>
  )
}
