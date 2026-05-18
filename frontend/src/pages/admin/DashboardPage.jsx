import { useState, useEffect } from 'react'
import { useAuth } from '../../contexts/AuthContext'
import { getDashboard } from '../../utils/api'
import { formatCurrency } from '../../utils/currency'
import { formatTime, formatTableDate, greeting } from '../../utils/date'
import { SkeletonKPI, SkeletonRow } from '../../components/Skeleton'
import Badge from '../../components/Badge'
import EmptyState from '../../components/EmptyState'

export default function DashboardPage() {
  const { user } = useAuth()
  const [data,    setData]    = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getDashboard().then(setData).finally(() => setLoading(false))
  }, [])

  return (
    <div>
      <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-xl)', fontWeight: 'var(--weight-bold)', marginBottom: 'var(--space-2)' }}>
        {greeting(user?.name || 'Admin')}
      </h1>
      <p style={{ color: 'var(--color-muted)', fontSize: 'var(--text-sm)', marginBottom: 'var(--space-8)' }}>
        {new Date().toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
      </p>

      {/* KPI Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 'var(--space-4)', marginBottom: 'var(--space-8)' }}>
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => <SkeletonKPI key={i} />)
        ) : data ? (
          <>
            <KPICard
              icon="💰" label="Revenue Hari Ini"
              value={formatCurrency(data.revenue)}
              sub={data.vs_yesterday !== 0
                ? `${data.vs_yesterday > 0 ? '↑' : '↓'} ${Math.abs(data.vs_yesterday)}% vs kemarin`
                : '— vs kemarin'}
              subColor={data.vs_yesterday >= 0 ? 'var(--color-success)' : 'var(--color-danger)'}
            />
            <KPICard icon="📦" label="Jumlah Pesanan" value={`${data.order_count}`} sub="hari ini" />
            <KPICard icon="📊" label="Rata-rata Pesanan" value={formatCurrency(data.avg_order)} sub="per transaksi" />
            <KPICard
              icon="📈" label="vs Kemarin"
              value={`${data.vs_yesterday > 0 ? '+' : ''}${data.vs_yesterday}%`}
              sub="perubahan revenue"
              subColor={data.vs_yesterday >= 0 ? 'var(--color-success)' : 'var(--color-danger)'}
            />
          </>
        ) : null}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-6)' }}>
        {/* Top sellers */}
        <div style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-lg)', padding: 'var(--space-5)', boxShadow: 'var(--shadow-sm)' }}>
          <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 'var(--weight-bold)', fontSize: 'var(--text-md)', marginBottom: 'var(--space-4)' }}>
            🏆 Penjualan Terbaik Hari Ini
          </h2>
          {loading ? (
            Array.from({ length: 3 }).map((_, i) => <SkeletonRow key={i} />)
          ) : !data?.top_items?.length ? (
            <EmptyState icon="📋" title="Belum ada data" subtitle="Belum ada transaksi hari ini." />
          ) : (
            data.top_items.map((it, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', padding: 'var(--space-2) 0', borderBottom: i < data.top_items.length - 1 ? '1px solid var(--color-border)' : 'none' }}>
                <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 'var(--weight-bold)', color: 'var(--color-muted)', minWidth: 20 }}>{i + 1}.</span>
                <span style={{ flex: 1, fontWeight: 'var(--weight-medium)', fontSize: 'var(--text-sm)' }}>{it.name}</span>
                <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-muted)' }}>{it.qty} porsi</span>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-sm)', fontWeight: 'var(--weight-semibold)' }}>{formatCurrency(it.revenue)}</span>
              </div>
            ))
          )}
        </div>

        {/* Recent orders */}
        <div style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-lg)', padding: 'var(--space-5)', boxShadow: 'var(--shadow-sm)' }}>
          <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 'var(--weight-bold)', fontSize: 'var(--text-md)', marginBottom: 'var(--space-4)' }}>
            🧾 Pesanan Terakhir
          </h2>
          {loading ? (
            Array.from({ length: 5 }).map((_, i) => <SkeletonRow key={i} />)
          ) : !data?.recent_orders?.length ? (
            <EmptyState icon="📋" title="Belum ada pesanan" />
          ) : (
            data.recent_orders.map(o => (
              <div key={o.id} style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', padding: 'var(--space-2) 0', borderBottom: '1px solid var(--color-border)' }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', gap: 'var(--space-2)', alignItems: 'center', marginBottom: 2 }}>
                    <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 'var(--weight-bold)', fontSize: 'var(--text-sm)' }}>{o.order_number}</span>
                    <Badge type={o.type} />
                  </div>
                  <span style={{ fontSize: 'var(--text-xs)', color: 'var(--color-muted)' }}>{formatTime(o.created_at)}</span>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <p style={{ fontFamily: 'var(--font-mono)', fontWeight: 'var(--weight-bold)', fontSize: 'var(--text-sm)' }}>{formatCurrency(o.total)}</p>
                  <Badge type={o.status} label={o.status === 'paid' ? 'Lunas' : o.status === 'void' ? 'Void' : 'Pending'} />
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}

function KPICard({ icon, label, value, sub, subColor = 'var(--color-muted)' }) {
  return (
    <div style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-lg)', padding: 'var(--space-5)', boxShadow: 'var(--shadow-sm)' }}>
      <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-muted)', marginBottom: 'var(--space-3)' }}>{icon} {label}</p>
      <p style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-2xl)', fontWeight: 'var(--weight-bold)', marginBottom: 'var(--space-2)' }}>{value}</p>
      <p style={{ fontSize: 'var(--text-sm)', color: subColor }}>{sub}</p>
    </div>
  )
}
