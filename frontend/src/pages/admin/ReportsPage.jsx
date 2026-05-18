import { useState, useEffect, useCallback } from 'react'
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from 'recharts'
import { getDailySummary, getShiftReport, getTrend, getPaymentBreakdown, getBestSellers } from '../../utils/api'
import { formatCurrency } from '../../utils/currency'
import { toISODate } from '../../utils/date'
import { SkeletonBlock } from '../../components/Skeleton'
import EmptyState from '../../components/EmptyState'
import Button from '../../components/Button'

const TABS = ['Ringkasan Harian', 'Shift Report', 'Tren Revenue', 'Metode Bayar', 'Best Sellers']
const PIE_COLORS = ['#D97706', '#0284C7', '#16A34A', '#7C3AED']

export default function ReportsPage() {
  const today = toISODate()
  const monthAgo = toISODate(new Date(Date.now() - 30 * 86400000))

  const [tab,     setTab]     = useState(0)
  const [from,    setFrom]    = useState(monthAgo)
  const [to,      setTo]      = useState(today)
  const [period,  setPeriod]  = useState('weekly')
  const [data,    setData]    = useState(null)
  const [loading, setLoading] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    setData(null)
    try {
      let result
      if (tab === 0) result = await getDailySummary(from, to)
      else if (tab === 1) result = await getShiftReport()
      else if (tab === 2) result = await getTrend(period)
      else if (tab === 3) result = await getPaymentBreakdown(from, to)
      else if (tab === 4) result = await getBestSellers(from, to)
      setData(result)
    } catch { setData([]) }
    finally { setLoading(false) }
  }, [tab, from, to, period])

  useEffect(() => { load() }, [load])

  const exportCSV = () => {
    if (!data || !data.length) return
    const keys = Object.keys(data[0])
    const rows = [keys.join(','), ...data.map(r => keys.map(k => r[k]).join(','))].join('\n')
    const blob = new Blob([rows], { type: 'text/csv' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `kasirku-report-${TABS[tab].toLowerCase().replace(/\s/g, '-')}.csv`
    a.click()
  }

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 'var(--space-6)' }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-xl)', fontWeight: 'var(--weight-bold)' }}>Laporan</h1>
        <Button variant="secondary" onClick={exportCSV} disabled={!data?.length}>Export CSV ↓</Button>
      </div>

      {/* Tab row */}
      <div style={{ display: 'flex', gap: 'var(--space-2)', marginBottom: 'var(--space-5)', overflowX: 'auto' }}>
        {TABS.map((t, i) => (
          <button
            key={i}
            onClick={() => setTab(i)}
            style={{
              height: '40px', padding: '0 var(--space-4)',
              borderRadius: 'var(--radius-full)', border: 'none',
              background: tab === i ? 'var(--color-brand)' : 'var(--color-surface)',
              color: tab === i ? '#fff' : 'var(--color-text-sub)',
              fontFamily: 'var(--font-body)', fontWeight: tab === i ? 'var(--weight-semibold)' : 'var(--weight-regular)',
              fontSize: 'var(--text-sm)', cursor: 'pointer', whiteSpace: 'nowrap',
              boxShadow: 'var(--shadow-sm)',
            }}
          >{t}</button>
        ))}
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 'var(--space-3)', alignItems: 'center', marginBottom: 'var(--space-6)', flexWrap: 'wrap' }}>
        {tab !== 1 && tab !== 2 && (
          <>
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
              <label style={{ fontSize: 'var(--text-sm)', color: 'var(--color-muted)' }}>Dari:</label>
              <input type="date" value={from} onChange={e => setFrom(e.target.value)}
                style={dateInputStyle} />
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
              <label style={{ fontSize: 'var(--text-sm)', color: 'var(--color-muted)' }}>Sampai:</label>
              <input type="date" value={to} onChange={e => setTo(e.target.value)}
                style={dateInputStyle} />
            </div>
          </>
        )}
        {tab === 2 && (
          <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
            {['weekly', 'monthly'].map(p => (
              <button key={p} onClick={() => setPeriod(p)} style={{
                height: '36px', padding: '0 var(--space-3)',
                border: '1.5px solid var(--color-border)', borderRadius: 'var(--radius-md)',
                background: period === p ? 'var(--color-brand)' : 'var(--color-surface)',
                color: period === p ? '#fff' : 'var(--color-text)',
                fontSize: 'var(--text-sm)', cursor: 'pointer',
              }}>
                {p === 'weekly' ? 'Mingguan' : 'Bulanan'}
              </button>
            ))}
          </div>
        )}
        <Button variant="secondary" onClick={load} style={{ height: '36px', fontSize: 'var(--text-sm)' }}>Terapkan</Button>
      </div>

      {/* Content */}
      <div style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-lg)', padding: 'var(--space-5)', boxShadow: 'var(--shadow-sm)' }}>
        {loading ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
            {Array.from({ length: 5 }).map((_, i) => <SkeletonBlock key={i} height="40px" />)}
          </div>
        ) : !data || data.length === 0 ? (
          <EmptyState icon="📊" title="Tidak ada data" subtitle="Tidak ada data untuk periode ini." />
        ) : tab === 0 ? (
          <DailySummaryTab data={data} />
        ) : tab === 1 ? (
          <ShiftTab data={data} />
        ) : tab === 2 ? (
          <TrendTab data={data.data || data} />
        ) : tab === 3 ? (
          <PaymentTab data={data} />
        ) : (
          <BestSellersTab data={data} />
        )}
      </div>
    </div>
  )
}

// ─── Sub-tables ────────────────────────────────────────────────────────────────

function DailySummaryTab({ data }) {
  return (
    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 'var(--text-sm)' }}>
      <thead>
        <tr style={{ borderBottom: '2px solid var(--color-border)' }}>
          {['Tanggal', 'Jumlah Pesanan', 'Revenue', 'Rata-rata'].map(h => (
            <th key={h} style={thStyle}>{h}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {data.map((row, i) => (
          <tr key={i} style={{ borderBottom: '1px solid var(--color-border)' }}>
            <td style={tdStyle}>{row.date}</td>
            <td style={tdStyle}>{row.order_count}</td>
            <td style={{ ...tdStyle, fontFamily: 'var(--font-mono)', fontWeight: 'var(--weight-semibold)' }}>{formatCurrency(row.revenue)}</td>
            <td style={{ ...tdStyle, fontFamily: 'var(--font-mono)' }}>{formatCurrency(row.avg_order)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

function ShiftTab({ data }) {
  return (
    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 'var(--text-sm)' }}>
      <thead>
        <tr style={{ borderBottom: '2px solid var(--color-border)' }}>
          {['Kasir', 'Pesanan', 'Total Penjualan', 'Diskon', 'Void'].map(h => (
            <th key={h} style={thStyle}>{h}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {data.map((r, i) => (
          <tr key={i} style={{ borderBottom: '1px solid var(--color-border)' }}>
            <td style={tdStyle}>{r.cashier_name}</td>
            <td style={tdStyle}>{r.order_count}</td>
            <td style={{ ...tdStyle, fontFamily: 'var(--font-mono)', fontWeight: 'var(--weight-semibold)' }}>{formatCurrency(r.sales)}</td>
            <td style={{ ...tdStyle, fontFamily: 'var(--font-mono)', color: 'var(--color-success)' }}>− {formatCurrency(r.discounts)}</td>
            <td style={{ ...tdStyle, color: r.voids > 0 ? 'var(--color-danger)' : 'var(--color-text)' }}>{r.voids}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

function TrendTab({ data }) {
  return (
    <div style={{ height: '300px' }}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="brandGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%"  stopColor="#D97706" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#D97706" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#E5E0D8" />
          <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#9C8F7E' }} />
          <YAxis tickFormatter={v => `${(v/1000).toFixed(0)}k`} tick={{ fontSize: 12, fill: '#9C8F7E' }} />
          <Tooltip formatter={v => formatCurrency(v)} />
          <Area type="monotone" dataKey="revenue" stroke="#D97706" strokeWidth={2} fill="url(#brandGrad)" dot={{ fill: '#D97706', r: 4 }} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}

function PaymentTab({ data }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-8)', alignItems: 'center' }}>
      <div style={{ height: '240px' }}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={data} dataKey="total" nameKey="name" cx="50%" cy="50%" innerRadius={60} outerRadius={100} label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
              {data.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
            </Pie>
            <Tooltip formatter={v => formatCurrency(v)} />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 'var(--text-sm)' }}>
        <thead>
          <tr style={{ borderBottom: '2px solid var(--color-border)' }}>
            {['Metode', 'Transaksi', 'Total'].map(h => <th key={h} style={thStyle}>{h}</th>)}
          </tr>
        </thead>
        <tbody>
          {data.map((r, i) => (
            <tr key={i} style={{ borderBottom: '1px solid var(--color-border)' }}>
              <td style={tdStyle}><span style={{ color: PIE_COLORS[i % 4] }}>■</span> {r.name}</td>
              <td style={tdStyle}>{r.count}</td>
              <td style={{ ...tdStyle, fontFamily: 'var(--font-mono)', fontWeight: 'var(--weight-semibold)' }}>{formatCurrency(r.total)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function BestSellersTab({ data }) {
  const max = data[0]?.qty || 1
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
      {data.map((it, i) => (
        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)' }}>
          <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--color-muted)', minWidth: 24, textAlign: 'right' }}>{i + 1}</span>
          <span style={{ flex: 1, fontWeight: 'var(--weight-medium)', fontSize: 'var(--text-sm)' }}>{it.name}</span>
          <div style={{ width: '120px', height: '8px', background: 'var(--color-bg)', borderRadius: 4, overflow: 'hidden' }}>
            <div style={{ width: `${(it.qty / max) * 100}%`, height: '100%', background: 'var(--color-brand)', borderRadius: 4 }} />
          </div>
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-sm)', color: 'var(--color-muted)', minWidth: 40 }}>{it.qty}x</span>
          <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 'var(--weight-semibold)', fontSize: 'var(--text-sm)', minWidth: 90, textAlign: 'right' }}>{formatCurrency(it.revenue)}</span>
        </div>
      ))}
    </div>
  )
}

const thStyle = { padding: '8px 12px', textAlign: 'left', fontWeight: 'var(--weight-semibold)', color: 'var(--color-text-sub)', fontSize: 'var(--text-xs)', textTransform: 'uppercase', letterSpacing: '0.05em' }
const tdStyle = { padding: '10px 12px', color: 'var(--color-text)', fontSize: 'var(--text-sm)' }
const dateInputStyle = { height: '36px', padding: '0 10px', border: '1.5px solid var(--color-border)', borderRadius: 'var(--radius-md)', fontSize: 'var(--text-sm)', fontFamily: 'var(--font-body)', background: 'var(--color-surface)', outline: 'none', cursor: 'pointer' }
