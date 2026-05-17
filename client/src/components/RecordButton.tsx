import type { AppPhase } from '../types'

interface Props {
  phase: AppPhase
  onStart: () => void
  onPause: () => void
  onResume: () => void
  onStop: () => void
}

export function RecordButton({ phase, onStart, onPause, onResume, onStop }: Props) {
  const isRecording = phase === 'recording'
  const isPaused = phase === 'paused'
  const isIdle = phase === 'idle'

  const handleMainTap = () => {
    if (isIdle) onStart()
    else if (isRecording) onPause()
    else if (isPaused) onResume()
  }

  const mainLabel = isIdle ? 'Tap to Record' : isRecording ? 'Pause' : 'Resume'
  const mainIcon = isIdle ? '🎙' : isRecording ? '⏸' : '▶'

  return (
    <div style={styles.container}>
      {(isRecording || isPaused) && (
        <p style={styles.hint}>Keep this tab open while recording</p>
      )}

      <div style={styles.buttonWrap}>
        {isRecording && <div style={styles.pulseRing} />}

        <button
          onClick={handleMainTap}
          style={{
            ...styles.mainButton,
            background: isIdle
              ? 'var(--accent)'
              : isRecording
              ? 'var(--red)'
              : 'var(--yellow)'
          }}
          aria-label={mainLabel}
        >
          <span style={styles.icon}>{mainIcon}</span>
          <span style={styles.label}>{mainLabel}</span>
        </button>
      </div>

      {(isRecording || isPaused) && (
        <button onClick={onStop} style={styles.stopButton}>
          ■ Stop &amp; Summarize
        </button>
      )}
    </div>
  )
}

const styles = {
  container: {
    display: 'flex' as const,
    flexDirection: 'column' as const,
    alignItems: 'center' as const,
    gap: 24,
    padding: '40px 24px'
  },
  hint: {
    fontSize: 12,
    color: 'var(--text-muted)',
    textAlign: 'center' as const
  },
  buttonWrap: {
    position: 'relative' as const,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
  },
  pulseRing: {
    position: 'absolute' as const,
    width: 140,
    height: 140,
    borderRadius: '50%',
    background: 'rgba(239,68,68,0.2)',
    animation: 'pulse-ring 1.5s ease-out infinite'
  },
  mainButton: {
    width: 120,
    height: 120,
    borderRadius: '50%',
    display: 'flex',
    flexDirection: 'column' as const,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    gap: 4,
    boxShadow: 'var(--shadow)',
    transition: 'transform 0.1s',
    position: 'relative' as const,
    zIndex: 1
  },
  icon: {
    fontSize: 32,
    lineHeight: 1
  },
  label: {
    fontSize: 12,
    fontWeight: 600,
    color: '#fff',
    letterSpacing: 0.5
  },
  stopButton: {
    background: 'var(--surface2)',
    color: 'var(--text)',
    border: '1px solid var(--border)',
    borderRadius: 999,
    padding: '14px 32px',
    fontSize: 15,
    fontWeight: 600,
    letterSpacing: 0.3
  }
}
