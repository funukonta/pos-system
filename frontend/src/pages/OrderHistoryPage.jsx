import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { useToast } from '../contexts/ToastContext'
import { getOrders, voidOrder } from '../utils/api'
import { formatCurrency } from '../utils/currency'
import { formatTableDate, formatTime } from '../utils/date'
import Badge from '../components/Badge'
import { SkeletonRow } from '../components/Skeleton'
import EmptyState from '../components/EmptyState'
import ReceiptModal from './ReceiptModal'
import { ConfirmDialog } from '../components/Modal'

export default function OrderHistoryPage() {
  const { user } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()
  const isAdmin = user?.role !== 'cashier'

  const [orders,      setOrders]      = useState([])
  const [loading,     setLoading]     = useState(true)
  const [filter,      setFilter]      = useState('all')
  const [search,      setSearch]      = useState('')
  const [viewOrder,   setViewOrder]   = useState(null)
  const [voidTarget,  setVoidTarget]  = useState(null)
  const [voidLoading, setVoidLoading] = useState(false)

  const load = () => {
    setLoading(true)
    getOrders(!isAdmin)
      .then(setOrders)
      .catch(() => toast.error('Gagal memuat riwayat pesanan.'))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const displayed = orders.filter(o => {
    if (filter !== 'all' && o.status !== filter) return false
    if (search) {
      const q = search.toLowerCase()
      return o.order_number.toLowerCase().includes(q) ||
        o.items?.some(i => i.name.toLowerCase().includes(q))
    }
    return true
  })

  const handleVoid = async () => {
    if (!voidTarget) return
    setVoidLoading(true)
    try {
      const updated = await voidOrder(voidTarget.id)
      setOrders(prev => prev.map(o => o.id === updated.id ? updated : o))
      setVoidTarget(null)
      toast.success(`Pesanan ${voidTarget.order_number} berhasil di-void.`)
    } catch {
      toast.error('Gagal mem-void pesanan.')
    } finally {
      setVoidLoading(false)
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100dvh', background: 'var(--color-bg)' }}>
      {/* Header */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 'var(--space-4)',
        padding: 'var(--space-4) var(--space-5)',
        background: 'var(--color-surface)', borderBottom: '1px solid var(--color-border)',
        flexShrink: 0,
      }}>
        <button onClick={() => navigate('/pos')}
          style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 'var(--text-lg)', color: 'var(--color-text-sub)' }}>
          ← Kembali
        </button>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-lg)', fontWeight: 'var(--weight-bold)' }}>
          Pesanan Hari Ini
        </h1>
      </div>

      {/* Filters */}
      <div style={{
        display: 'flex', gap: 'var(--space-3)', padding: 'var(--space-4) var(--space-5)',
        background: 'var(--color-surface)', borderBottom: '1px solid var(--color-border)',
        flexShrink: 0, flexWrap: 'wrap',
      }}>
        <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
          {['all', 'paid', 'void'].map(f => (
            <button key={f} onClick={() => setFilter(f)} style={{
              height: '36px', padding: '0 var(--space-3)', borderRadius: 'var(--radius-full)',
              border: '1.5px solid var(--color-border)',
              background: filter === f ? 'var(--color-brand)' : 'var(--color-surface)',
              color: filter === f ? '#fff' : 'var(--color-text)',
              fontSize: 'var(--text-sm)', fontWeight: 'var(--weight-medium)',
              cursor: 'pointer', textTransform: 'capitalize',
            }}>
              {f === 'all' ? 'Semua' : f === 'paid' ? 'Lunas' : 'Void'}
            </button>
          ))}
        </div>
        <input
          placeholder="Cari no. pesanan atau nama item..."
          value={search} onChange={e => setSearch(e.target.value)}
          style={{
            flex: 1, minWidth: '200px', height: '36px',
            border: '1.5px solid var(--color-border)', borderRadius: 'var(--radius-md)',
            padding: '0 var(--space-3)', fontSize: 'var(--text-sm)',
            fontFamily: 'var(--font-body)', background: 'var(--color-surface)', outline: 'none',
          }}
        />
      </div>

      {/* List */}
      <div style={{ flex: 1, overflowY: 'auto' }}>
        {loading ? (
          Array.from({ length: 5 }).map((_, i) => <SkeletonRow key={i} />)
        ) : displayed.length === 0 ? (
          <EmptyState icon="🧾" title="Belum ada pesanan" subtitle={filter !== 'all' ? 'Coba ubah filter.' : 'Belum ada pesanan hari ini.'} />
        ) : (
          displayed.map(order => (
            <div key={order.id} style={{
              display: 'flex', alignItems: 'center', gap: 'var(--space-4)',
              padding: 'var(--space-4) var(--space-5)',
              borderBottom: '1px solid var(--color-border)',
              background: 'var(--color-surface)',
              marginBottom: 2,
            }}>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', marginBottom: 4 }}>
                  <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 'var(--weight-bold)', fontSize: 'var(--text-md)' }}>
                    {order.order_number}
                  </span>
                  <Badge type={order.type} />
                  {order.table_number && (
                    <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-muted)' }}>Meja {order.table_number}</span>
                  )}
                </div>
                <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-muted)' }}>
                  {formatTime(order.created_at)} · {order.cashier_name} · {order.payment_method?.toUpperCase() || '—'}
                </p>
              </div>
              <div style={{ textAlign: 'right' }}>
                <p style={{ fontFamily: 'var(--font-mono)', fontWeight: 'var(--weight-bold)', fontSize: 'var(--text-md)' }}>
                  {formatCurrency(order.total)}
                </p>
                <Badge type={order.status} label={order.status === 'paid' ? 'Lunas' : order.status === 'void' ? 'Void' : 'Pending'} />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
                <button
                  onClick={() => setViewOrder(order)}
                  style={{
                    height: '36px', padding: '0 var(--space-3)',
                    border: '1.5px solid var(--color-border)', borderRadius: 'var(--radius-md)',
                    background: 'var(--color-surface)', cursor: 'pointer',
                    fontSize: 'var(--text-sm)', fontWeight: 'var(--weight-medium)',
                    color: 'var(--color-text)',
                  }}
                >
                  Lihat
                </button>
                {isAdmin && order.status === 'paid' && (
                  <button
                    onClick={() => setVoidTarget(order)}
                    style={{
                      height: '36px', padding: '0 var(--space-3)',
                      border: '1.5px solid var(--color-danger-bg)', borderRadius: 'var(--radius-md)',
                      background: 'var(--color-danger-bg)', cursor: 'pointer',
                      fontSize: 'var(--text-sm)', fontWeight: 'var(--weight-medium)',
                      color: 'var(--color-danger)',
                    }}
                  >
                    Void
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Receipt view modal */}
      <ReceiptModal open={!!viewOrder} order={viewOrder} onNewOrder={() => setViewOrder(null)} />

      {/* Void confirm */}
      <ConfirmDialog
        open={!!voidTarget}
        title={`Void pesanan ${voidTarget?.order_number}?`}
        message="Pesanan akan ditandai sebagai void dan tercatat di laporan."
        confirmLabel="Void"
        loading={voidLoading}
        onClose={() => setVoidTarget(null)}
        onConfirm={handleVoid}
      />
    </div>
  )
}
