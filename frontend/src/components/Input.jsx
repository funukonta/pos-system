import { useState } from 'react'

export default function Input({
  label, error, type = 'text', placeholder, value, onChange,
  disabled, id, style: wrapStyle = {}, inputStyle: iStyle = {},
  ...rest
}) {
  const [focused, setFocused] = useState(false)
  const inputId = id || label?.toLowerCase().replace(/\s+/g, '-')

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-1)', ...wrapStyle }}>
      {label && (
        <label htmlFor={inputId} style={{
          fontSize: 'var(--text-sm)', fontWeight: 'var(--weight-medium)', color: 'var(--color-text-sub)',
        }}>
          {label}
        </label>
      )}
      <input
        id={inputId} type={type} placeholder={placeholder}
        value={value} onChange={onChange} disabled={disabled}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={{
          height: '48px',
          border: `1.5px solid ${error ? 'var(--color-danger)' : focused ? 'var(--color-brand)' : 'var(--color-border)'}`,
          borderRadius: 'var(--radius-md)',
          padding: '0 var(--space-4)',
          fontSize: 'var(--text-base)', fontFamily: 'var(--font-body)',
          background: 'var(--color-surface)', color: 'var(--color-text)',
          outline: 'none', width: '100%',
          transition: 'border-color 150ms',
          opacity: disabled ? 0.5 : 1,
          ...iStyle,
        }}
        {...rest}
      />
      {error && (
        <span style={{ fontSize: 'var(--text-sm)', color: 'var(--color-danger)' }}>{error}</span>
      )}
    </div>
  )
}
