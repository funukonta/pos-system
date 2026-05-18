import { useState, useEffect } from 'react'
import { getSettings, updateSettings } from '../../utils/api'
import { useToast } from '../../contexts/ToastContext'
import Input from '../../components/Input'
import Button from '../../components/Button'
import { SkeletonBlock } from '../../components/Skeleton'

export default function SettingsPage() {
  const toast = useToast()
  const [loading, setLoading] = useState(true)
  const [saving,  setSaving]  = useState(false)
  const [form, setForm] = useState({
    name: '', address: '', tax_rate: 11, receipt_footer: '', qris_image: '',
  })

  useEffect(() => {
    getSettings()
      .then(s => setForm({ name: s.name, address: s.address, tax_rate: s.tax_rate, receipt_footer: s.receipt_footer, qris_image: s.qris_image || '' }))
      .catch(() => toast.error('Gagal memuat pengaturan.'))
      .finally(() => setLoading(false))
  }, [])

  const handleQRIS = e => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = ev => setForm(f => ({ ...f, qris_image: ev.target.result }))
    reader.readAsDataURL(file)
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      await updateSettings({ ...form, tax_rate: parseFloat(form.tax_rate) || 11 })
      toast.success('Pengaturan berhasil disimpan.')
    } catch {
      toast.error('Gagal menyimpan pengaturan.')
    } finally {
      setSaving(false)
    }
  }

  const f = v => setForm(p => ({ ...p, ...v }))

  return (
    <div style={{ maxWidth: '600px' }}>
      <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-xl)', fontWeight: 'var(--weight-bold)', marginBottom: 'var(--space-8)' }}>Pengaturan</h1>

      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          {Array.from({ length: 4 }).map((_, i) => <SkeletonBlock key={i} height="48px" />)}
        </div>
      ) : (
        <>
          {/* Business Info */}
          <Section title="Informasi Bisnis">
            <Input label="Nama Bisnis" value={form.name} onChange={e => f({ name: e.target.value })} />
            <Input label="Alamat" value={form.address} onChange={e => f({ address: e.target.value })} />
            <Input label="Tarif Pajak (%)" type="number" value={form.tax_rate} onChange={e => f({ tax_rate: e.target.value })} />
            <Input label="Footer Struk" value={form.receipt_footer} onChange={e => f({ receipt_footer: e.target.value })} />
          </Section>

          {/* QRIS */}
          <Section title="QRIS">
            <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-sub)', marginBottom: 'var(--space-3)' }}>
              Gambar ini akan ditampilkan ke pelanggan saat pembayaran QRIS.
            </p>

            {form.qris_image && (
              <div style={{ marginBottom: 'var(--space-3)' }}>
                <img
                  src={form.qris_image} alt="QRIS"
                  style={{ width: 160, height: 160, objectFit: 'contain', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)', padding: 8 }}
                />
              </div>
            )}

            <label style={{
              display: 'inline-flex', alignItems: 'center', gap: 'var(--space-2)',
              height: '44px', padding: '0 var(--space-4)',
              border: '1.5px solid var(--color-border)', borderRadius: 'var(--radius-md)',
              cursor: 'pointer', fontSize: 'var(--text-sm)', fontWeight: 'var(--weight-medium)',
              background: 'var(--color-surface)', color: 'var(--color-text)',
            }}>
              <span>📤</span>
              <span>{form.qris_image ? 'Ganti Gambar QRIS' : 'Upload Gambar QRIS'}</span>
              <input type="file" accept="image/*" onChange={handleQRIS} style={{ display: 'none' }} />
            </label>

            {form.qris_image && (
              <button
                onClick={() => f({ qris_image: '' })}
                style={{ display: 'block', marginTop: 'var(--space-2)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-danger)', fontSize: 'var(--text-sm)' }}
              >
                Hapus gambar QRIS
              </button>
            )}
          </Section>

          <Button variant="primary" loading={saving} onClick={handleSave}>
            Simpan Perubahan
          </Button>
        </>
      )}
    </div>
  )
}

function Section({ title, children }) {
  return (
    <div style={{ marginBottom: 'var(--space-8)' }}>
      <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-md)', fontWeight: 'var(--weight-bold)', marginBottom: 'var(--space-4)', color: 'var(--color-text)' }}>
        {title}
      </h2>
      <div style={{
        background: 'var(--color-surface)', borderRadius: 'var(--radius-lg)',
        padding: 'var(--space-5)', boxShadow: 'var(--shadow-sm)',
        display: 'flex', flexDirection: 'column', gap: 'var(--space-4)',
      }}>
        {children}
      </div>
    </div>
  )
}
