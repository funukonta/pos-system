import { createContext, useContext, useState, useCallback, useId } from 'react'

const ToastCtx = createContext(null)

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])

  const add = useCallback((message, type = 'info', duration = 4000) => {
    const id = `toast-${Date.now()}-${Math.random()}`
    setToasts(prev => [...prev, { id, message, type }])
    if (duration > 0) setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), duration)
  }, [])

  const dismiss = useCallback(id => setToasts(prev => prev.filter(t => t.id !== id)), [])

  const toast = {
    success: (msg, dur) => add(msg, 'success', dur),
    error:   (msg, dur) => add(msg, 'error', dur ?? 5000),
    info:    (msg, dur) => add(msg, 'info', dur),
  }

  return (
    <ToastCtx.Provider value={toast}>
      {children}
      {toasts.length > 0 && (
        <div style={{
          position: 'fixed', top: 'var(--space-4)', left: '50%',
          transform: 'translateX(-50%)', zIndex: 9999,
          display: 'flex', flexDirection: 'column', gap: 'var(--space-2)',
          maxWidth: '400px', width: 'calc(100vw - var(--space-8))',
          pointerEvents: 'none',
        }}>
          {toasts.map(t => (
            <ToastItem key={t.id} toast={t} onDismiss={() => dismiss(t.id)} />
          ))}
        </div>
      )}
    </ToastCtx.Provider>
  )
}

const COLORS = {
  success: { border: 'var(--color-success)', text: 'var(--color-success)' },
  error:   { border: 'var(--color-danger)',  text: 'var(--color-danger)'  },
  info:    { border: 'var(--color-info)',    text: 'var(--color-info)'    },
}

function ToastItem({ toast, onDismiss }) {
  const c = COLORS[toast.type] || COLORS.info
  return (
    <div
      onClick={onDismiss}
      style={{
        background: 'var(--color-surface)',
        borderLeft: `4px solid ${c.border}`,
        borderRadius: 'var(--radius-md)',
        boxShadow: 'var(--shadow-md)',
        padding: 'var(--space-3) var(--space-4)',
        display: 'flex', alignItems: 'center', gap: 'var(--space-3)',
        animation: 'slideDown 200ms ease-out',
        cursor: 'pointer', pointerEvents: 'all',
      }}
    >
      <span style={{ flex: 1, color: c.text, fontWeight: 'var(--weight-medium)', fontSize: 'var(--text-sm)' }}>
        {toast.message}
      </span>
      <span style={{ color: 'var(--color-muted)', fontSize: 'var(--text-lg)', lineHeight: 1 }}>×</span>
    </div>
  )
}

export function useToast() {
  const ctx = useContext(ToastCtx)
  if (!ctx) throw new Error('useToast must be inside ToastProvider')
  return ctx
}
