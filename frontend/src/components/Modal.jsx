import { useEffect } from 'react'
import Button from './Button'

export default function Modal({ open, onClose, title, children, maxWidth = '480px' }) {
  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [open])

  if (!open) return null

  return (
    <div
      onClick={e => e.target === e.currentTarget && onClose?.()}
      style={{
        position: 'fixed', inset: 0,
        background: 'var(--color-overlay)', backdropFilter: 'blur(2px)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        zIndex: 1000, padding: 'var(--space-4)',
        animation: 'fadeIn 180ms ease-out',
      }}
    >
      <div style={{
        background: 'var(--color-surface)',
        borderRadius: 'var(--radius-xl)',
        boxShadow: 'var(--shadow-modal)',
        padding: 'var(--space-8)',
        width: '100%', maxWidth,
        maxHeight: '90vh', overflowY: 'auto',
        animation: 'slideUp 180ms ease-out',
      }}>
        {(title || onClose) && (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 'var(--space-6)' }}>
            {title && (
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-lg)', fontWeight: 'var(--weight-bold)' }}>
                {title}
              </h2>
            )}
            {onClose && (
              <button
                onClick={onClose}
                style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 'var(--text-xl)', color: 'var(--color-muted)', lineHeight: 1, padding: 'var(--space-1)' }}
              >✕</button>
            )}
          </div>
        )}
        {children}
      </div>
    </div>
  )
}

/** Reusable confirm dialog built on Modal */
export function ConfirmDialog({ open, onClose, onConfirm, title, message, confirmLabel = 'Konfirmasi', variant = 'danger', loading }) {
  return (
    <Modal open={open} onClose={onClose} title={title} maxWidth="400px">
      {message && (
        <p style={{ color: 'var(--color-text-sub)', fontSize: 'var(--text-base)', marginBottom: 'var(--space-6)' }}>
          {message}
        </p>
      )}
      <div style={{ display: 'flex', gap: 'var(--space-3)', justifyContent: 'flex-end' }}>
        <Button variant="secondary" onClick={onClose} disabled={loading}>Batal</Button>
        <Button variant={variant} onClick={onConfirm} loading={loading}>{confirmLabel}</Button>
      </div>
    </Modal>
  )
}
