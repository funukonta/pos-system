export function SkeletonBlock({ width = '100%', height = '20px', style = {} }) {
  return <div className="skeleton" style={{ width, height, ...style }} />
}

export function SkeletonCard() {
  return (
    <div style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-lg)', padding: 'var(--space-4)', display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
      <SkeletonBlock height="90px" />
      <SkeletonBlock height="15px" width="70%" />
      <SkeletonBlock height="13px" width="40%" />
    </div>
  )
}

export function SkeletonRow() {
  return (
    <div style={{ display: 'flex', gap: 'var(--space-4)', alignItems: 'center', padding: 'var(--space-4)', borderBottom: '1px solid var(--color-border)' }}>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
        <SkeletonBlock height="14px" width="55%" />
        <SkeletonBlock height="12px" width="35%" />
      </div>
      <SkeletonBlock width="70px" height="14px" />
    </div>
  )
}

export function SkeletonKPI() {
  return (
    <div style={{ background: 'var(--color-surface)', borderRadius: 'var(--radius-lg)', padding: 'var(--space-5)', boxShadow: 'var(--shadow-sm)' }}>
      <SkeletonBlock height="13px" width="60%" />
      <SkeletonBlock height="30px" width="80%" style={{ marginTop: 'var(--space-3)' }} />
      <SkeletonBlock height="12px" width="50%" style={{ marginTop: 'var(--space-2)' }} />
    </div>
  )
}
