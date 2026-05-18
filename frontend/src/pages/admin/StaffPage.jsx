import { useState, useEffect } from 'react'
import { getStaff, createStaff, updateStaff, deleteStaff } from '../../utils/api'
import { useToast } from '../../contexts/ToastContext'
import { useAuth } from '../../contexts/AuthContext'
import Button from '../../components/Button'
import Input from '../../components/Input'
import Modal, { ConfirmDialog } from '../../components/Modal'
import { SkeletonRow } from '../../components/Skeleton'
import EmptyState from '../../components/EmptyState'

export default function StaffPage() {
  const toast = useToast()
  const { user } = useAuth()

  const [staff,       setStaff]       = useState([])
  const [loading,     setLoading]     = useState(true)
  const [modalOpen,   setModalOpen]   = useState(false)
  const [editTarget,  setEditTarget]  = useState(null)
  const [deleteTarget,setDeleteTarget]= useState(null)
  const [saving,      setSaving]      = useState(false)
  const [deleting,    setDeleting]    = useState(false)
  const [form, setForm] = useState({ name: '', username: '', password: '', role: 'cashier' })

  const load = () => {
    setLoading(true)
    getStaff().then(setStaff).catch(() => toast.error('Gagal memuat data staff.')).finally(() => setLoading(false))
  }
  useEffect(() => { load() }, [])

  const openAdd = () => {
    setEditTarget(null)
    setForm({ name: '', username: '', password: '', role: 'cashier' })
    setModalOpen(true)
  }
  const openEdit = s => {
    setEditTarget(s)
    setForm({ name: s.name, username: s.username, password: '', role: s.role })
    setModalOpen(true)
  }

  const handleSave = async () => {
    if (!form.name || !form.username || (!editTarget && !form.password)) {
      toast.error('Lengkapi semua field yang wajib diisi.')
      return
    }
    setSaving(true)
    try {
      if (editTarget) {
        const updated = await updateStaff(editTarget.id, { name: form.name })
        setStaff(prev => prev.map(s => s.id === updated.id ? updated : s))
        toast.success('Staff berhasil diperbarui.')
      } else {
        const created = await createStaff({ name: form.name, username: form.username, password: form.password, role: form.role })
        setStaff(prev => [...prev, created])
        toast.success('Staff berhasil ditambahkan.')
      }
      setModalOpen(false)
    } catch (err) {
      toast.error(err.message || 'Gagal menyimpan.')
    } finally {
      setSaving(false)
    }
  }

  const handleToggleActive = async s => {
    try {
      const active = !s.active
      const updated = await updateStaff(s.id, { active })
      setStaff(prev => prev.map(x => x.id === updated.id ? updated : x))
      toast.success(`${s.name} ${active ? 'diaktifkan' : 'dinonaktifkan'}.`)
    } catch { toast.error('Gagal mengubah status.') }
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await deleteStaff(deleteTarget.id)
      setStaff(prev => prev.filter(s => s.id !== deleteTarget.id))
      setDeleteTarget(null)
      toast.success('Staff dihapus.')
    } catch { toast.error('Gagal menghapus staff.') }
    finally { setDeleting(false) }
  }

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 'var(--space-6)' }}>
        <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-xl)', fontWeight: 'var(--weight-bold)' }}>Staff</h1>
        <Button onClick={openAdd}>+ Tambah Staff</Button>
      </div>

      <div style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-lg)', boxShadow: 'var(--shadow-sm)', overflow: 'hidden' }}>
        {loading ? (
          Array.from({ length: 3 }).map((_, i) => <SkeletonRow key={i} />)
        ) : staff.length === 0 ? (
          <EmptyState icon="👥" title="Belum ada staff" action={<Button onClick={openAdd}>+ Tambah Staff</Button>} />
        ) : (
          staff.map(s => (
            <div key={s.id} style={{
              display: 'flex', alignItems: 'center', gap: 'var(--space-4)',
              padding: 'var(--space-4) var(--space-5)',
              borderBottom: '1px solid var(--color-border)',
            }}>
              {/* Avatar */}
              <div style={{
                width: 40, height: 40, borderRadius: 'var(--radius-full)',
                background: 'var(--color-brand-light)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontWeight: 'var(--weight-bold)', color: 'var(--color-brand)', fontSize: 'var(--text-md)',
                flexShrink: 0,
              }}>
                {s.name[0]}
              </div>

              <div style={{ flex: 1 }}>
                <p style={{ fontWeight: 'var(--weight-semibold)' }}>{s.name}</p>
                <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-muted)' }}>@{s.username} · {s.role === 'tenant_admin' ? 'Admin' : 'Kasir'}</p>
              </div>

              {/* Active status */}
              <button onClick={() => handleToggleActive(s)} style={{
                height: '32px', padding: '0 var(--space-3)', borderRadius: 'var(--radius-full)',
                border: 'none', cursor: 'pointer',
                background: s.active ? 'var(--color-success-bg)' : 'var(--color-skeleton)',
                color: s.active ? 'var(--color-success)' : 'var(--color-muted)',
                fontSize: 'var(--text-xs)', fontWeight: 'var(--weight-semibold)',
              }}>
                {s.active ? '● Aktif' : '○ Nonaktif'}
              </button>

              {/* Actions */}
              {s.id !== user?.id && (
                <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
                  <button onClick={() => openEdit(s)} style={actionBtn}>Edit</button>
                  <button onClick={() => setDeleteTarget(s)} style={{ ...actionBtn, color: 'var(--color-danger)', borderColor: 'var(--color-danger-bg)' }}>Hapus</button>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* Add/Edit Modal */}
      <Modal open={modalOpen} onClose={() => !saving && setModalOpen(false)} title={editTarget ? 'Edit Staff' : 'Tambah Staff'} maxWidth="400px">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          <Input label="Nama Lengkap" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
          {!editTarget && (
            <>
              <Input label="Username" value={form.username} onChange={e => setForm(f => ({ ...f, username: e.target.value }))} autoComplete="off" />
              <Input label="Password" type="password" value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} autoComplete="new-password" />
              <div>
                <label style={{ fontSize: 'var(--text-sm)', fontWeight: 'var(--weight-medium)', color: 'var(--color-text-sub)', display: 'block', marginBottom: 'var(--space-1)' }}>Role</label>
                <select value={form.role} onChange={e => setForm(f => ({ ...f, role: e.target.value }))}
                  style={{ width: '100%', height: '48px', padding: '0 var(--space-4)', border: '1.5px solid var(--color-border)', borderRadius: 'var(--radius-md)', fontSize: 'var(--text-base)', fontFamily: 'var(--font-body)', background: 'var(--color-surface)', outline: 'none' }}>
                  <option value="cashier">Kasir</option>
                  <option value="tenant_admin">Admin</option>
                </select>
              </div>
            </>
          )}
          <div style={{ display: 'flex', gap: 'var(--space-3)', marginTop: 'var(--space-2)' }}>
            <Button variant="secondary" onClick={() => setModalOpen(false)} disabled={saving}>Batal</Button>
            <Button variant="primary" fullWidth loading={saving} onClick={handleSave}>Simpan</Button>
          </div>
        </div>
      </Modal>

      <ConfirmDialog
        open={!!deleteTarget}
        title={`Hapus "${deleteTarget?.name}"?`}
        message="Akun staff ini akan dihapus permanen."
        confirmLabel="Hapus"
        loading={deleting}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  )
}

const actionBtn = { height: '32px', padding: '0 var(--space-3)', border: '1.5px solid var(--color-border)', borderRadius: 'var(--radius-md)', background: 'var(--color-surface)', cursor: 'pointer', fontSize: 'var(--text-sm)', fontWeight: 'var(--weight-medium)', color: 'var(--color-text)' }
