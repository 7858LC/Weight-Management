import { useEffect, useRef } from 'react'
import type { TranscriptSegment, AppPhase } from '../types'

interface Props {
  segments: TranscriptSegment[]
  interimText: string
  phase: AppPhase
  editedTranscript: string
  onEditChange: (text: string) => void
}

export function TranscriptPane({ segments, interimText, phase, editedTranscript, onEditChange }: Props) {
  const endRef = useRef<HTMLDivElement>(null)
  const isRecordingSession = phase === 'recording' || phase === 'paused'
  const isEditable = phase === 'stopped'

  useEffect(() => {
    if (isRecordingSession) {
      endRef.current?.scrollIntoView({ behavior: 'smooth' })
    }
  }, [segments, interimText, isRecordingSession])

  if (isEditable) {
    return (
      <div style={styles.container}>
        <p style={styles.editHint}>Review and edit before summarizing:</p>
        <textarea
          style={styles.editor}
          value={editedTranscript}
          onChange={e => onEditChange(e.target.value)}
          placeholder="Transcript will appear here…"
          spellCheck
        />
      </div>
    )
  }

  if (!isRecordingSession && segments.length === 0) return null

  return (
    <div style={styles.container}>
      <div style={styles.scroll}>
        {segments.filter(s => s.isFinal).map(seg => (
          <p key={seg.id} style={styles.segment}>{seg.text}</p>
        ))}
        {interimText && (
          <p style={styles.interim}>{interimText}</p>
        )}
        {isRecordingSession && segments.length === 0 && !interimText && (
          <p style={styles.placeholder}>Listening… start speaking</p>
        )}
        <div ref={endRef} />
      </div>
    </div>
  )
}

const styles = {
  container: {
    flex: 1,
    display: 'flex' as const,
    flexDirection: 'column' as const,
    overflow: 'hidden',
    background: 'var(--surface)',
    borderRadius: 'var(--radius)',
    margin: '0 16px'
  },
  scroll: {
    flex: 1,
    overflowY: 'auto' as const,
    padding: '16px',
    display: 'flex',
    flexDirection: 'column' as const,
    gap: 8,
  } as React.CSSProperties,
  segment: {
    fontSize: 15,
    lineHeight: 1.6,
    color: 'var(--text)'
  },
  interim: {
    fontSize: 15,
    lineHeight: 1.6,
    color: 'var(--text-muted)',
    fontStyle: 'italic' as const
  },
  placeholder: {
    fontSize: 14,
    color: 'var(--text-muted)',
    textAlign: 'center' as const,
    marginTop: 24
  },
  editHint: {
    fontSize: 12,
    color: 'var(--text-muted)',
    padding: '10px 16px 0'
  },
  editor: {
    flex: 1,
    background: 'transparent',
    border: 'none',
    outline: 'none',
    color: 'var(--text)',
    fontSize: 15,
    lineHeight: 1.6,
    padding: '12px 16px',
    width: '100%',
    height: '100%',
    WebkitOverflowScrolling: 'touch'
  } as React.CSSProperties
}
