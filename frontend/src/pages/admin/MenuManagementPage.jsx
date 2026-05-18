import { useState, useEffect } from 'react'
import { getCategories, getMenuItems, createMenuItem, updateMenuItem, deleteMenuItem, addCategory } from '../../utils/api'
import { formatCurrency } from '../../utils/currency'
import { useToast } from '../../contexts/ToastContext'
import Button from '../../components/Button'
import Input from '../../components/Input'
import { SkeletonRow } from '../../components/Skeleton'
import EmptyState from '../../components/EmptyState'
import { ConfirmDialog } from '../../components/Modal'

export default function MenuManagementPage() {
  const toast = useToast()

  const [categories,  setCategories]  = useState([])
  const [items,       setItems]       = useState([])
  const [loading,     setLoading]     = useState(true)
  const [filterCat,   setFilterCat]   = useState('all')
  const [drawerOpen,  setDrawerOpen]  = useState(false)
  const [editTarget,  setEditTarget]  = useState(null)
  const [deleteTarget,setDeleteTarget]= useState(null)
  const [saving,      setSaving]      = useState(false)
  const [deleting,    setDeleting]    = useState(false)
  const [newCatName,  setNewCatName]  = useState('')

  // Form state
  const [form, setForm] = useState({ name: '', category_id: '', price: '', description: '', image_url: '', available: true })

  const load = () => {
    setLoading(true)
    Promise.all([getCategories(), getMenuItems()])
      .then(([cats, its]) => { setCategories(cats); setItems(its) })
      .catch(() => toast.error('Gagal memuat data menu.'))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const openAdd = () => {
    setEditTarget(null)
    setForm({ name: '', category_id: categories[0]?.id || '', price: '', description: '', image_url: '', available: true })
    setDrawerOpen(true)
  }

  const openEdit = item => {
    setEditTarget(item)
    setForm({ name: item.name, category_id: item.category_id, price: item.price, description: item.description, image_url: item.image_url, available: item.available })
    setDrawerOpen(true)
  }

  const handleSave = async () => {
    if (!form.name || !form.price || !form.category_id) {
      toast.error('Nama, kategori, dan harga wajib diisi.')
      return
    }
    setSaving(true)
    try {
      const payload = { ...form, category_id: parseInt(form.category_id), price: parseFloat(form.price), available: Boolean(form.available) }
      if (editTarget) {
        const updated = await updateMenuItem(editTarget.id, payload)
        setItems(prev => prev.map(i => i.id === updated.id ? updated : i))
        toast.success('Item berhasil diperbarui.')
      } else {
        const created = await createMenuItem(payload)
        setItems(prev => [...prev, created])
        toast.success('Item berhasil ditambahkan.')
      }
      setDrawerOpen(false)
    } catch (err) {
      toast.error(err.message || 'Gagal menyimpan item.')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await deleteMenuItem(deleteTarget.id)
      setItems(prev => prev.filter(i => i.id !== deleteTarget.id))
      setDeleteTarget(null)
      toast.success('Item dihapus.')
    } catch {
      toast.error('Gagal menghapus item.')
    } finally {
      setDeleting(false)
    }
  }

  const handleToggleAvail = async item => {
    try {
      const updated = await updateMenuItem(item.id, { ...item, category_id: item.category_id, available: !item.available })
      setItems(prev => prev.map(i => i.id === updated.id ? updated : i))
    } catch { toast.error('Gagal mengubah status.') }
  }

  const handleAddCategory = async () => {
    if (!newCatName.trim()) return
    try {
      const cat = await addCategory(newCatName.trim())
      setCategories(prev => [...prev, cat])
      setNewCatName('')
      toast.success(`Kategori "${cat.name}" ditambahkan.`)
    } catch { toast.error('Gagal menambah kategori.') }
  }

  const displayed = items.filter(i => filterCat === 'all' || i.category_id === filterCat)

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 'var(--space-6)' }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-xl)', fontWeight: 'var(--weight-bold)' }}>Menu</h1>
        <Button onClick={openAdd}>+ Tambah Item</Button>
      </div>

      {/* Category filter + add */}
      <div style={{ display: 'flex', gap: 'var(--space-2)', marginBottom: 'var(--space-4)', flexWrap: 'wrap', alignItems: 'center' }}>
        {[{ id: 'all', name: 'Semua' }, ...categories].map(cat => (
          <button key={cat.id} onClick={() => setFilterCat(cat.id)} style={{
            height: '36px', padding: '0 var(--space-3)', borderRadius: 'var(--radius-full)',
            border: '1.5px solid var(--color-border)',
            background: filterCat === cat.id ? 'var(--color-brand)' : 'var(--color-surface)',
            color: filterCat === cat.id ? '#fff' : 'var(--color-text)',
            fontSize: 'var(--text-sm)', cursor: 'pointer',
          }}>{cat.name}</button>
        ))}
        <div style={{ display: 'flex', gap: 'var(--space-2)', marginLeft: 'auto' }}>
          <input
            placeholder="+ Kategori baru"
            value={newCatName}
            onChange={e => setNewCatName(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleAddCategory()}
            style={{
              height: '36px', padding: '0 var(--space-3)', fontSize: 'var(--text-sm)',
              border: '1.5px solid var(--color-border)', borderRadius: 'var(--radius-md)',
              fontFamily: 'var(--font-body)', background: 'var(--color-surface)', outline: 'none', width: '150px',
            }}
          />
          <button onClick={handleAddCategory} style={{
            height: '36px', padding: '0 var(--space-3)', fontSize: 'var(--text-sm)',
            border: '1.5px solid var(--color-brand)', borderRadius: 'var(--radius-md)',
            background: 'var(--color-brand-light)', color: 'var(--color-brand)', cursor: 'pointer',
          }}>Tambah</button>
        </div>
      </div>

      {/* Item list */}
      <div style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-sm)', overflow: 'hidden' }}>
        {loading ? (
          Array.from({ length: 5 }).map((_, i) => <SkeletonRow key={i} />)
        ) : displayed.length === 0 ? (
          <EmptyState icon="🍽️" title="Belum ada item" action={<Button onClick={openAdd}>+ Tambah Item</Button>} />
        ) : (
          displayed.map(item => (
            <div key={item.id} style={{
              display: 'flex', alignItems: 'center', gap: 'var(--space-4)',
              padding: 'var(--space-4) var(--space-5)',
              borderBottom: '1px solid var(--color-border)',
            }}>
              {/* Image */}
              <div style={{
                width: 48, height: 48, borderRadius: 'var(--radius-md)',
                background: 'var(--color-brand-light)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                flexShrink: 0, fontSize: 24, overflow: 'hidden',
              }}>
                {item.image_url
                  ? <img src={item.image_url} alt={item.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  : '🍽️'}
              </div>

              <div style={{ flex: 1 }}>
                <p style={{ fontWeight: 'var(--weight-semibold)', marginBottom: 2 }}>{item.name}</p>
                <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-muted)' }}>{item.category_name}</p>
              </div>

              <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 'var(--weight-semibold)', color: 'var(--color-brand)' }}>
                {formatCurrency(item.price)}
              </span>

              {/* Available toggle */}
              <button onClick={() => handleToggleAvail(item)} style={{
                height: '32px', padding: '0 var(--space-3)',
                borderRadius: 'var(--radius-full)',
                border: 'none', cursor: 'pointer',
                background: item.available ? 'var(--color-success-bg)' : 'var(--color-skeleton)',
                color: item.available ? 'var(--color-success)' : 'var(--color-muted)',
                fontSize: 'var(--text-xs)', fontWeight: 'var(--weight-semibold)',
              }}>
                {item.available ? '● Tersedia' : '○ Habis'}
              </button>

              <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
                <button onClick={() => openEdit(item)} style={actionBtn}>Edit</button>
                <button onClick={() => setDeleteTarget(item)} style={{ ...actionBtn, color: 'var(--color-danger)', borderColor: 'var(--color-danger-bg)' }}>Hapus</button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Add/Edit Drawer */}
      {drawerOpen && (
        <div style={{ position: 'fixed', inset: 0, background: 'var(--color-overlay)', backdropFilter: 'blur(2px)', zIndex: 1000, display: 'flex', justifyContent: 'flex-end' }} onClick={() => !saving && setDrawerOpen(false)}>
          <div onClick={e => e.stopPropagation()} style={{
            width: '420px', height: '100%', background: 'var(--color-surface)',
            padding: 'var(--space-8)', overflowY: 'auto',
            animation: 'slideLeft 200ms ease-out',
            display: 'flex', flexDirection: 'column', gap: 'var(--space-4)',
          }}>
            <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 'var(--weight-bold)', fontSize: 'var(--text-lg)' }}>
              {editTarget ? 'Edit Item' : 'Tambah Item'}
            </h2>

            <Input label="Nama Item" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
            <div>
              <label style={{ fontSize: 'var(--text-sm)', fontWeight: 'var(--weight-medium)', color: 'var(--color-text-sub)', display: 'block', marginBottom: 'var(--space-1)' }}>Kategori</label>
              <select value={form.category_id} onChange={e => setForm(f => ({ ...f, category_id: e.target.value }))}
                style={{ width: '100%', height: '48px', padding: '0 var(--space-4)', border: '1.5px solid var(--color-border)', borderRadius: 'var(--radius-md)', fontSize: 'var(--text-base)', fontFamily: 'var(--font-body)', background: 'var(--color-surface)', outline: 'none' }}>
                {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <Input label="Harga (Rp)" type="number" value={form.price} onChange={e => setForm(f => ({ ...f, price: e.target.value }))} />
            <Input label="Deskripsi (opsional)" value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
            <Input label="URL Gambar (opsional)" value={form.image_url} onChange={e => setForm(f => ({ ...f, image_url: e.target.value }))} />
            <label style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', cursor: 'pointer' }}>
              <input type="checkbox" checked={form.available} onChange={e => setForm(f => ({ ...f, available: e.target.checked }))} style={{ width: 18, height: 18 }} />
              <span style={{ fontSize: 'var(--text-base)', fontWeight: 'var(--weight-medium)' }}>Tersedia</span>
            </label>

            <div style={{ display: 'flex', gap: 'var(--space-3)', marginTop: 'auto' }}>
              <Button variant="secondary" onClick={() => setDrawerOpen(false)} disabled={saving}>Batal</Button>
              <Button variant="primary" fullWidth loading={saving} onClick={handleSave}>
                {editTarget ? 'Simpan Perubahan' : 'Tambah Item'}
              </Button>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={!!deleteTarget}
        title={`Hapus "${deleteTarget?.name}"?`}
        message="Item ini akan dihapus secara permanen dari menu."
        confirmLabel="Hapus"
        loading={deleting}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  )
}

const actionBtn = { height: '32px', padding: '0 var(--space-3)', border: '1.5px solid var(--color-border)', borderRadius: 'var(--radius-md)', background: 'var(--color-surface)', cursor: 'pointer', fontSize: 'var(--text-sm)', fontWeight: 'var(--weight-medium)', color: 'var(--color-text)' }
