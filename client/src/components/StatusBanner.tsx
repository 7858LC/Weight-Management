import { useEffect, useState } from 'react'
import type { AppPhase } from '../types'

interface Props {
  phase: AppPhase
  isListening: boolean
  timerFormatted: string
  error: string | null
  onDismissError: () => void
}

export function StatusBanner({ phase, isListening, timerFormatted, error, onDismissError }: Props) {
  const [dots, setDots] = useState('.')

  useEffect(() => {
    if (phase !== 'summarizing') return
    const id = setInterval(() => setDots(d => d.length >= 3 ? '.' : d + '.'), 500)
    return () => clearInterval(id)
  }, [phase])

  if (error && phase === 'error') {
    return (
      <div style={styles.banner('error')}>
        <span style={styles.icon}>⚠</span>
        <span style={styles.msg}>{error}</span>
        <button onClick={onDismissError} style={styles.dismiss}>✕</button>
      </div>
    )
  }

  if (phase === 'summarizing') {
    return (
      <div style={styles.banner('info')}>
        <span style={{ ...styles.spinner }} />
        <span style={styles.msg}>Summarizing{dots} this may take 20–30 seconds</span>
      </div>
    )
  }

  if (phase === 'recording') {
    return (
      <div style={styles.banner('recording')}>
        <span style={styles.dot} />
        <span style={styles.msg}>Recording {timerFormatted}</span>
        {!isListening && (
          <span style={{ fontSize: 11, color: 'var(--yellow)', marginLeft: 8 }}>
            ● Connecting…
          </span>
        )}
      </div>
    )
  }

  if (phase === 'paused') {
    return (
      <div style={styles.banner('paused')}>
        <span style={styles.msg}>⏸ Paused — {timerFormatted}</span>
      </div>
    )
  }

  return null
}

const styles = {
  banner: (type: 'error' | 'info' | 'recording' | 'paused') => ({
    display: 'flex' as const,
    alignItems: 'center' as const,
    gap: 8,
    padding: '10px 16px',
    background:
      type === 'error' ? 'rgba(239,68,68,0.15)' :
      type === 'recording' ? 'rgba(239,68,68,0.1)' :
      type === 'paused' ? 'rgba(245,158,11,0.1)' :
      'rgba(99,102,241,0.12)',
    borderBottom: `1px solid ${
      type === 'error' ? 'rgba(239,68,68,0.3)' :
      type === 'recording' ? 'rgba(239,68,68,0.2)' :
      type === 'paused' ? 'rgba(245,158,11,0.2)' :
      'rgba(99,102,241,0.2)'
    }`,
    minHeight: 44
  }),
  icon: {
    color: 'var(--yellow)',
    fontSize: 16
  },
  msg: {
    flex: 1,
    fontSize: 13,
    color: 'var(--text)'
  },
  dismiss: {
    background: 'none',
    color: 'var(--text-muted)',
    fontSize: 16,
    padding: '0 4px'
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: '50%',
    background: 'var(--red)',
    animation: 'pulse-ring 1s ease-out infinite',
    flexShrink: 0
  } as React.CSSProperties,
  spinner: {
    width: 14,
    height: 14,
    border: '2px solid rgba(99,102,241,0.3)',
    borderTop: '2px solid var(--accent)',
    borderRadius: '50%',
    animation: 'spin 0.8s linear infinite',
    flexShrink: 0
  } as React.CSSProperties
}
