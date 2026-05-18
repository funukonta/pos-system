import { useState } from 'react'

const VARIANTS = {
  primary:   { bg: 'var(--color-brand)',      color: '#fff',                   hoverBg: 'var(--color-brand-dark)', h: '52px' },
  secondary: { bg: 'var(--color-surface)',    color: 'var(--color-text)',      hoverBg: 'var(--color-bg)',         h: '44px', border: '1.5px solid var(--color-border)' },
  danger:    { bg: 'var(--color-danger-bg)',  color: 'var(--color-danger)',    hoverBg: '#FECACA',                 h: '44px' },
  ghost:     { bg: 'transparent',            color: 'var(--color-text-sub)',  hoverBg: 'var(--color-bg)',         h: '44px' },
}

export default function Button({
  children, variant = 'primary', fullWidth, loading, disabled,
  onClick, type = 'button', style: extra = {}, size,
}) {
  const [hovered, setHovered] = useState(false)
  const [active,  setActive]  = useState(false)
  const v = VARIANTS[variant] || VARIANTS.primary
  const off = disabled || loading

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={off}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => { setHovered(false); setActive(false) }}
      onMouseDown={() => setActive(true)}
      onMouseUp={() => setActive(false)}
      style={{
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
        gap: 'var(--space-2)',
        height: v.h, padding: '0 var(--space-5)',
        borderRadius: 'var(--radius-md)',
        fontSize: 'var(--text-md)', fontWeight: 'var(--weight-semibold)', fontFamily: 'var(--font-body)',
        background: hovered && !off ? v.hoverBg : v.bg,
        color: v.color,
        border: v.border || 'none',
        cursor: off ? 'not-allowed' : 'pointer',
        opacity: off ? 0.4 : 1,
        transform: active && !off ? 'scale(0.97)' : 'scale(1)',
        transition: 'background 120ms, transform 100ms',
        width: fullWidth ? '100%' : undefined,
        whiteSpace: 'nowrap',
        ...extra,
      }}
    >
      {loading && (
        <span style={{
          width: 16, height: 16,
          border: '2px solid rgba(255,255,255,0.3)',
          borderTopColor: 'currentColor',
          borderRadius: '50%',
          animation: 'spin 0.6s linear infinite',
          display: 'inline-block', flexShrink: 0,
        }} />
      )}
      {children}
    </button>
  )
}
