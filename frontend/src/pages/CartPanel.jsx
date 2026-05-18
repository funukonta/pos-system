import { useState } from 'react'
import { useCart } from '../contexts/CartContext'
import { formatCurrency } from '../utils/currency'
import { ConfirmDialog } from '../components/Modal'
import Button from '../components/Button'
import EmptyState from '../components/EmptyState'

export default function CartPanel({ onPayNow }) {
  const {
    items, orderType, tableNumber, discount,
    subtotal, discountAmount, tax, total,
    dispatch,
  } = useCart()

  const [discardOpen,    setDiscardOpen]    = useState(false)
  const [discountOpen,   setDiscountOpen]   = useState(false)
  const [discountType,   setDiscountType]   = useState('fixed')
  const [discountValue,  setDiscountValue]  = useState('')
  const [discountReason, setDiscountReason] = useState('')

  const handleApplyDiscount = () => {
    const amount = parseFloat(discountValue) || 0
    if (amount > 0) {
      dispatch({ type: 'SET_DISCOUNT', discount: { type: discountType, amount, reason: discountReason } })
    }
    setDiscountOpen(false)
    setDiscountValue('')
    setDiscountReason('')
  }

  const handleDiscard = () => {
    dispatch({ type: 'CLEAR' })
    setDiscardOpen(false)
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: 'var(--color-surface)' }}>
      {/* ── Header ── */}
      <div style={{ padding: 'var(--space-4)', borderBottom: '1px solid var(--color-border)', flexShrink: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 'var(--space-3)' }}>
          <span style={{ fontFamily: 'var(--font-display)', fontWeight: 'var(--weight-bold)', fontSize: 'var(--text-md)' }}>
            Pesanan Baru
          </span>
        </div>

        {/* Order type + table */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
          <select
            value={orderType}
            onChange={e => dispatch({ type: 'SET_TYPE', orderType: e.target.value })}
            style={{
              height: '36px', padding: '0 var(--space-3)',
              border: '1.5px solid var(--color-border)',
              borderRadius: 'var(--radius-md)', fontSize: 'var(--text-sm)',
              fontFamily: 'var(--font-body)', background: 'var(--color-surface)',
              cursor: 'pointer', color: 'var(--color-text)',
            }}
          >
            <option value="dine-in">Dine-in</option>
            <option value="takeaway">Takeaway</option>
          </select>

          {orderType === 'dine-in' && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', animation: 'slideLeft 150ms ease-out' }}>
              <span style={{ fontSize: 'var(--text-sm)', color: 'var(--color-muted)' }}>Meja:</span>
              <input
                type="text" placeholder="No."
                value={tableNumber}
                onChange={e => dispatch({ type: 'SET_TABLE', tableNumber: e.target.value })}
                style={{
                  width: '60px', height: '36px',
                  border: '1.5px solid var(--color-border)',
                  borderRadius: 'var(--radius-md)', fontSize: 'var(--text-sm)',
                  fontFamily: 'var(--font-body)', textAlign: 'center',
                  background: 'var(--color-surface)', outline: 'none',
                }}
              />
            </div>
          )}
        </div>
      </div>

      {/* ── Items ── */}
      <div style={{ flex: 1, overflowY: 'auto' }}>
        {items.length === 0 ? (
          <EmptyState icon="🛒" title="Belum ada item" subtitle="Ketuk menu untuk menambahkan ke pesanan." />
        ) : (
          items.map(item => <CartItem key={item.id} item={item} dispatch={dispatch} />)
        )}
      </div>

      {/* ── Footer ── */}
      <div style={{ flexShrink: 0, borderTop: '1px solid var(--color-border)', padding: 'var(--space-4)' }}>
        {/* Totals */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)', marginBottom: 'var(--space-4)' }}>
          <Row label="Subtotal" value={formatCurrency(subtotal)} />

          {discount ? (
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-sub)' }}>
                Diskon {discount.type === 'percent' ? `(${discount.amount}%)` : ''}
              </span>
              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-sm)', color: 'var(--color-success)' }}>
                  − {formatCurrency(discountAmount)}
                </span>
                <button onClick={() => dispatch({ type: 'CLEAR_DISCOUNT' })}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-muted)', fontSize: '16px' }}>×</button>
              </div>
            </div>
          ) : (
            <button
              onClick={() => setDiscountOpen(true)}
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-brand)', fontSize: 'var(--text-sm)', fontWeight: 'var(--weight-medium)', textAlign: 'left' }}
            >
              + Tambah diskon
            </button>
          )}

          <Row label="Pajak (11%)" value={formatCurrency(tax)} />
          <div style={{ height: 1, background: 'var(--color-border)', margin: '4px 0' }} />
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontWeight: 'var(--weight-bold)', fontSize: 'var(--text-md)' }}>TOTAL</span>
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-2xl)', fontWeight: 'var(--weight-bold)', color: 'var(--color-text)' }}>
              {formatCurrency(total)}
            </span>
          </div>
        </div>

        {/* Buttons */}
        <div style={{ display: 'flex', gap: 'var(--space-3)' }}>
          <Button
            variant="secondary"
            onClick={() => setDiscardOpen(true)}
            disabled={items.length === 0}
            style={{ flex: '0 0 auto' }}
          >
            Buang
          </Button>
          <Button
            variant="primary" fullWidth
            onClick={onPayNow}
            disabled={items.length === 0}
          >
            Bayar Sekarang →
          </Button>
        </div>
      </div>

      {/* Discard confirm */}
      <ConfirmDialog
        open={discardOpen}
        onClose={() => setDiscardOpen(false)}
        onConfirm={handleDiscard}
        title="Buang pesanan ini?"
        message="Semua item akan dihapus dan tidak dapat dikembalikan."
        confirmLabel="Buang"
      />

      {/* Discount form */}
      {discountOpen && (
        <div style={{
          position: 'fixed', inset: 0, background: 'var(--color-overlay)', backdropFilter: 'blur(2px)',
          display: 'flex', alignItems: 'flex-end', zIndex: 1000,
        }} onClick={() => setDiscountOpen(false)}>
          <div onClick={e => e.stopPropagation()} style={{
            width: '100%', background: 'var(--color-surface)',
            borderRadius: 'var(--radius-xl) var(--radius-xl) 0 0',
            padding: 'var(--space-6)',
            animation: 'slideUp 180ms ease-out',
          }}>
            <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 'var(--weight-bold)', marginBottom: 'var(--space-4)' }}>Tambah Diskon</h3>
            <div style={{ display: 'flex', gap: 'var(--space-3)', marginBottom: 'var(--space-3)' }}>
              {['fixed', 'percent'].map(t => (
                <button key={t} onClick={() => setDiscountType(t)} style={{
                  flex: 1, height: '40px', borderRadius: 'var(--radius-md)', cursor: 'pointer',
                  background: discountType === t ? 'var(--color-brand)' : 'var(--color-bg)',
                  color: discountType === t ? '#fff' : 'var(--color-text)',
                  border: '1.5px solid var(--color-border)', fontSize: 'var(--text-sm)',
                  fontWeight: 'var(--weight-medium)',
                }}>{t === 'fixed' ? 'Nominal (Rp)' : 'Persen (%)'}</button>
              ))}
            </div>
            <input
              type="number" placeholder={discountType === 'fixed' ? 'Jumlah diskon (Rp)' : 'Persentase (%)'}
              value={discountValue} onChange={e => setDiscountValue(e.target.value)}
              style={{
                width: '100%', height: '48px', marginBottom: 'var(--space-3)',
                border: '1.5px solid var(--color-border)', borderRadius: 'var(--radius-md)',
                padding: '0 var(--space-4)', fontSize: 'var(--text-base)', fontFamily: 'var(--font-body)',
                background: 'var(--color-surface)', outline: 'none',
              }}
            />
            <input
              type="text" placeholder="Alasan diskon (opsional)"
              value={discountReason} onChange={e => setDiscountReason(e.target.value)}
              style={{
                width: '100%', height: '48px', marginBottom: 'var(--space-4)',
                border: '1.5px solid var(--color-border)', borderRadius: 'var(--radius-md)',
                padding: '0 var(--space-4)', fontSize: 'var(--text-base)', fontFamily: 'var(--font-body)',
                background: 'var(--color-surface)', outline: 'none',
              }}
            />
            <div style={{ display: 'flex', gap: 'var(--space-3)' }}>
              <Button variant="secondary" onClick={() => setDiscountOpen(false)}>Batal</Button>
              <Button variant="primary" fullWidth onClick={handleApplyDiscount}>Terapkan</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function Row({ label, value }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <span style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-sub)' }}>{label}</span>
      <span style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-sm)', color: 'var(--color-text)' }}>{value}</span>
    </div>
  )
}

function CartItem({ item, dispatch }) {
  const [showNote, setShowNote] = useState(!!item.note)

  return (
    <div style={{ padding: 'var(--space-3) var(--space-4)', borderBottom: '1px solid var(--color-border)' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{ fontWeight: 'var(--weight-medium)', fontSize: 'var(--text-base)', flex: 1 }}>{item.name}</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
          <QtyBtn onClick={() => dispatch({ type: 'DEC', id: item.id })}>−</QtyBtn>
          <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 'var(--weight-semibold)', minWidth: '24px', textAlign: 'center' }}>{item.qty}</span>
          <QtyBtn onClick={() => dispatch({ type: 'INC', id: item.id })}>+</QtyBtn>
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-sm)', color: 'var(--color-text-sub)', minWidth: '60px', textAlign: 'right' }}>
            {formatCurrency(item.price * item.qty)}
          </span>
          <button onClick={() => dispatch({ type: 'REMOVE', id: item.id })}
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-danger)', fontSize: '16px', padding: '4px' }}>
            🗑
          </button>
        </div>
      </div>
      {showNote ? (
        <input
          value={item.note} placeholder="Catatan item..."
          onChange={e => dispatch({ type: 'SET_NOTE', id: item.id, note: e.target.value })}
          style={{
            width: '100%', height: '36px', marginTop: 'var(--space-2)',
            border: '1px solid var(--color-border)', borderRadius: 'var(--radius-md)',
            padding: '0 var(--space-3)', fontSize: 'var(--text-sm)',
            fontFamily: 'var(--font-body)', background: 'var(--color-bg)', outline: 'none',
          }}
        />
      ) : (
        <button onClick={() => setShowNote(true)}
          style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-muted)', fontSize: 'var(--text-xs)', marginTop: 4 }}>
          + Tambah catatan...
        </button>
      )}
    </div>
  )
}

function QtyBtn({ children, onClick }) {
  return (
    <button onClick={onClick} style={{
      width: '30px', height: '30px', borderRadius: 'var(--radius-sm)',
      border: '1px solid var(--color-border)', background: 'var(--color-bg)',
      cursor: 'pointer', fontSize: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center',
      color: 'var(--color-text)',
    }}>{children}</button>
  )
}
