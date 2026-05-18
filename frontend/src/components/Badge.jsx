const STYLES = {
  'dine-in':  { bg: 'var(--color-info-bg)',    text: 'var(--color-info)',    label: 'Dine-in'  },
  'takeaway': { bg: '#FEF9C3',                  text: '#854D0E',              label: 'Takeaway' },
  'paid':     { bg: 'var(--color-success-bg)', text: 'var(--color-success)', label: 'Paid'     },
  'void':     { bg: 'var(--color-danger-bg)',  text: 'var(--color-danger)',  label: 'Void'     },
  'pending':  { bg: 'var(--color-skeleton)',   text: 'var(--color-muted)',   label: 'Pending'  },
}

export default function Badge({ type, label, style: extra = {} }) {
  const s = STYLES[type] || STYLES.pending
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center',
      height: '24px', padding: '0 var(--space-2)',
      borderRadius: 'var(--radius-sm)',
      background: s.bg, color: s.text,
      fontSize: 'var(--text-xs)', fontWeight: 'var(--weight-semibold)',
      whiteSpace: 'nowrap',
      ...extra,
    }}>
      {label ?? s.label}
    </span>
  )
}
