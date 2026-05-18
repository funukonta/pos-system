import { useEffect, useState } from 'react'
import { formatCurrency } from '../utils/currency'
import { formatReceiptDate, formatTime } from '../utils/date'
import { getSettings } from '../utils/api'
import Modal from '../components/Modal'
import Button from '../components/Button'

const METHOD_LABEL = { cash: 'Tunai', qris: 'QRIS', transfer: 'Transfer', card: 'Kartu' }

export default function ReceiptModal({ open, order, onNewOrder }) {
  const [settings, setSettings] = useState(null)

  useEffect(() => {
    if (open) getSettings().then(setSettings).catch(() => {})
  }, [open])

  if (!order) return null

  const handlePrint = () => window.print()

  return (
    <Modal open={open} onClose={null} maxWidth="560px">
      {/* Paid indicator */}
      <div style={{ textAlign: 'center', marginBottom: 'var(--space-6)' }}>
        <div style={{
          width: 56, height: 56, borderRadius: 'var(--radius-full)',
          background: 'var(--color-success-bg)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          margin: '0 auto var(--space-3)', fontSize: 28,
        }}>✓</div>
        <p style={{ fontSize: 'var(--text-lg)', fontWeight: 'var(--weight-bold)', color: 'var(--color-success)' }}>Pembayaran Berhasil</p>
      </div>

      {/* Receipt body */}
      <div style={{
        border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)',
        padding: 'var(--space-5)', marginBottom: 'var(--space-6)',
        fontFamily: 'var(--font-mono)',
      }}>
        {/* Business info */}
        <div style={{ textAlign: 'center', marginBottom: 'var(--space-4)', borderBottom: '1px dashed var(--color-border)', paddingBottom: 'var(--space-4)' }}>
          <p style={{ fontFamily: 'var(--font-display)', fontWeight: 'var(--weight-bold)', fontSize: 'var(--text-lg)' }}>
            {settings?.name || 'KasirKu'}
          </p>
          {settings?.address && (
            <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-muted)', marginTop: 2 }}>{settings.address}</p>
          )}
        </div>

        {/* Meta */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-1)', marginBottom: 'var(--space-4)', fontSize: 'var(--text-sm)' }}>
          <span style={{ color: 'var(--color-muted)' }}>Order</span>
          <span style={{ textAlign: 'right', fontWeight: 'var(--weight-semibold)' }}>{order.order_number}</span>
          <span style={{ color: 'var(--color-muted)' }}>Tanggal</span>
          <span style={{ textAlign: 'right' }}>{formatReceiptDate(order.created_at)}</span>
          <span style={{ color: 'var(--color-muted)' }}>Waktu</span>
          <span style={{ textAlign: 'right' }}>{formatTime(order.created_at)}</span>
          <span style={{ color: 'var(--color-muted)' }}>Kasir</span>
          <span style={{ textAlign: 'right' }}>{order.cashier_name}</span>
          <span style={{ color: 'var(--color-muted)' }}>Tipe</span>
          <span style={{ textAlign: 'right', textTransform: 'capitalize' }}>
            {order.type === 'dine-in' ? `Dine-in${order.table_number ? ` · Meja ${order.table_number}` : ''}` : 'Takeaway'}
          </span>
        </div>

        {/* Items */}
        <div style={{ borderTop: '1px dashed var(--color-border)', paddingTop: 'var(--space-3)', marginBottom: 'var(--space-3)' }}>
          {order.items?.map((item, i) => (
            <div key={i} style={{ marginBottom: 'var(--space-2)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 'var(--text-sm)' }}>
                <span>{item.name}{item.quantity > 1 ? ` ×${item.quantity}` : ''}</span>
                <span>{formatCurrency(item.subtotal)}</span>
              </div>
              {item.note && (
                <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-muted)', marginTop: 2, paddingLeft: 'var(--space-2)' }}>
                  📝 {item.note}
                </p>
              )}
            </div>
          ))}
        </div>

        {/* Totals */}
        <div style={{ borderTop: '1px dashed var(--color-border)', paddingTop: 'var(--space-3)' }}>
          <ReceiptRow label="Subtotal" value={formatCurrency(order.subtotal)} />
          {order.discount_amount > 0 && (
            <ReceiptRow label={`Diskon${order.discount_reason ? ` (${order.discount_reason})` : ''}`} value={`− ${formatCurrency(order.discount_amount)}`} />
          )}
          <ReceiptRow label="Pajak (11%)" value={formatCurrency(order.tax_amount)} />
          <div style={{ height: 1, background: 'var(--color-border)', margin: '8px 0' }} />
          <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 'var(--weight-bold)', fontSize: 'var(--text-md)' }}>
            <span>TOTAL</span>
            <span>{formatCurrency(order.total)}</span>
          </div>
          <div style={{ height: 1, background: 'var(--color-border)', margin: '8px 0' }} />
          <ReceiptRow label={METHOD_LABEL[order.payment_method] || order.payment_method} value={formatCurrency(order.cash_received || order.total)} />
          {order.payment_method === 'cash' && order.change_amount > 0 && (
            <ReceiptRow label="Kembalian" value={formatCurrency(order.change_amount)} />
          )}
        </div>

        {/* Footer */}
        {settings?.receipt_footer && (
          <p style={{ textAlign: 'center', fontSize: 'var(--text-sm)', color: 'var(--color-muted)', marginTop: 'var(--space-5)', fontFamily: 'var(--font-body)' }}>
            {settings.receipt_footer}
          </p>
        )}
      </div>

      {/* Actions */}
      <div style={{ display: 'flex', gap: 'var(--space-3)' }}>
        <Button variant="secondary" onClick={handlePrint} style={{ flex: '0 0 auto' }}>🖨️ Cetak</Button>
        <Button variant="primary" fullWidth onClick={onNewOrder}>Pesanan Baru →</Button>
      </div>
    </Modal>
  )
}

function ReceiptRow({ label, value }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 'var(--text-sm)', marginBottom: 4 }}>
      <span style={{ color: 'var(--color-text-sub)' }}>{label}</span>
      <span>{value}</span>
    </div>
  )
}
