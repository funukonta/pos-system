import { useState, useEffect, useRef } from 'react'
import { useCart } from '../contexts/CartContext'
import { getCategories, getMenuItems } from '../utils/api'
import { formatCurrency } from '../utils/currency'
import { SkeletonCard } from '../components/Skeleton'
import EmptyState from '../components/EmptyState'

export default function MenuPanel() {
  const { items: cartItems, dispatch } = useCart()

  const [categories,  setCategories]  = useState([])
  const [menuItems,   setMenuItems]   = useState([])
  const [activecat,   setActiveCat]   = useState('all')
  const [search,      setSearch]      = useState('')
  const [loading,     setLoading]     = useState(true)
  const [pulsedId,    setPulsedId]    = useState(null)

  useEffect(() => {
    Promise.all([getCategories(), getMenuItems()])
      .then(([cats, items]) => {
        setCategories(cats)
        setMenuItems(items)
      })
      .finally(() => setLoading(false))
  }, [])

  const filtered = menuItems.filter(it => {
    const matchCat  = activecat === 'all' || it.category_id === activecat
    const matchSearch = it.name.toLowerCase().includes(search.toLowerCase())
    return matchCat && matchSearch
  })

  const handleAdd = item => {
    if (!item.available) return
    dispatch({ type: 'ADD', item: { id: item.id, name: item.name, price: item.price } })
    setPulsedId(item.id)
    setTimeout(() => setPulsedId(null), 200)
  }

  const qtyInCart = id => cartItems.find(i => i.id === id)?.qty || 0

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Category tabs */}
      <div style={{
        display: 'flex', gap: 'var(--space-2)',
        padding: 'var(--space-4) var(--space-4) 0',
        overflowX: 'auto', flexShrink: 0,
        borderBottom: '1px solid var(--color-border)',
        paddingBottom: 'var(--space-3)',
      }}>
        {[{ id: 'all', name: 'Semua' }, ...categories].map(cat => {
          const active = activecat === cat.id
          return (
            <button
              key={cat.id}
              onClick={() => setActiveCat(cat.id)}
              style={{
                padding: '6px var(--space-3)',
                borderRadius: 'var(--radius-full)',
                background: active ? 'var(--color-brand-light)' : 'transparent',
                color: active ? 'var(--color-brand)' : 'var(--color-text-sub)',
                fontWeight: active ? 'var(--weight-semibold)' : 'var(--weight-regular)',
                fontSize: 'var(--text-sm)', border: 'none', cursor: 'pointer',
                whiteSpace: 'nowrap', height: '40px',
                borderBottom: active ? `2px solid var(--color-brand)` : '2px solid transparent',
                transition: 'all 150ms',
              }}
            >
              {cat.name}
            </button>
          )
        })}
      </div>

      {/* Search */}
      <div style={{ padding: 'var(--space-3) var(--space-4)', flexShrink: 0 }}>
        <div style={{ position: 'relative' }}>
          <span style={{ position: 'absolute', left: 'var(--space-3)', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-muted)' }}>🔍</span>
          <input
            placeholder="Cari menu..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{
              width: '100%', height: '44px',
              paddingLeft: 'var(--space-10)', paddingRight: search ? 'var(--space-10)' : 'var(--space-4)',
              border: '1.5px solid var(--color-border)', borderRadius: 'var(--radius-md)',
              fontSize: 'var(--text-base)', fontFamily: 'var(--font-body)',
              background: 'var(--color-surface)', outline: 'none',
            }}
          />
          {search && (
            <button
              onClick={() => setSearch('')}
              style={{
                position: 'absolute', right: 'var(--space-3)', top: '50%', transform: 'translateY(-50%)',
                background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-muted)', fontSize: '18px',
              }}
            >×</button>
          )}
        </div>
      </div>

      {/* Grid */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '0 var(--space-4) var(--space-4)' }}>
        {loading ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 'var(--space-3)' }}>
            {Array.from({ length: 9 }).map((_, i) => <SkeletonCard key={i} />)}
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState
            icon="🔍"
            title={search ? `Tidak ada hasil untuk "${search}"` : 'Tidak ada item di kategori ini.'}
            action={search && (
              <button onClick={() => setSearch('')} style={{ color: 'var(--color-brand)', background: 'none', border: 'none', cursor: 'pointer', fontSize: 'var(--text-sm)', fontWeight: 'var(--weight-medium)' }}>
                Hapus pencarian
              </button>
            )}
          />
        ) : (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))',
            gap: 'var(--space-3)',
          }}>
            {filtered.map(item => {
              const qty = qtyInCart(item.id)
              const pulsing = pulsedId === item.id
              return (
                <div
                  key={item.id}
                  onClick={() => handleAdd(item)}
                  style={{
                    position: 'relative',
                    background: 'var(--color-surface)',
                    borderRadius: 'var(--radius-lg)',
                    boxShadow: 'var(--shadow-sm)',
                    cursor: item.available ? 'pointer' : 'not-allowed',
                    overflow: 'hidden',
                    opacity: item.available ? 1 : 0.55,
                    animation: pulsing ? 'cardPulse 200ms ease-out' : 'none',
                    border: qty > 0 ? '2px solid var(--color-brand)' : '2px solid transparent',
                    transition: 'border 150ms',
                    userSelect: 'none',
                  }}
                >
                  {/* Image / placeholder */}
                  <div style={{
                    height: '90px', background: 'var(--color-brand-light)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '36px',
                  }}>
                    {item.image_url
                      ? <img src={item.image_url} alt={item.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      : '🍽️'}
                  </div>

                  {/* Info */}
                  <div style={{ padding: 'var(--space-2) var(--space-2) var(--space-3)' }}>
                    <p style={{ fontSize: 'var(--text-sm)', fontWeight: 'var(--weight-semibold)', color: 'var(--color-text)', lineHeight: 1.3 }}>
                      {item.name}
                    </p>
                    <p style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-sm)', fontWeight: 'var(--weight-bold)', color: 'var(--color-brand)', marginTop: 2 }}>
                      {formatCurrency(item.price)}
                    </p>
                    {!item.available && (
                      <span style={{
                        display: 'inline-block', marginTop: 4,
                        fontSize: 'var(--text-xs)', color: 'var(--color-muted)',
                        background: 'var(--color-skeleton)', borderRadius: 'var(--radius-sm)',
                        padding: '1px 6px',
                      }}>Habis</span>
                    )}
                  </div>

                  {/* Qty badge */}
                  {qty > 0 && (
                    <span style={{
                      position: 'absolute', top: 6, right: 6,
                      minWidth: '22px', height: '22px',
                      background: 'var(--color-brand)', color: '#fff',
                      borderRadius: 'var(--radius-full)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: '11px', fontWeight: 'var(--weight-bold)',
                      padding: '0 4px',
                    }}>{qty}</span>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
