export default function EmptyState({ icon = '📭', title, subtitle, action }) {
  return (
    <div style={{
      display: 'flex', flexDirection: 'column', alignItems: 'center',
      justifyContent: 'center', padding: 'var(--space-12) var(--space-6)',
      gap: 'var(--space-3)', textAlign: 'center',
    }}>
      <span style={{ fontSize: '48px', lineHeight: 1, color: 'var(--color-muted)' }}>{icon}</span>
      <p style={{ fontSize: 'var(--text-md)', fontWeight: 'var(--weight-semibold)', color: 'var(--color-text)' }}>
        {title}
      </p>
      {subtitle && (
        <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-sub)' }}>{subtitle}</p>
      )}
      {action}
    </div>
  )
}
