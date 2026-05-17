import type { UseCase } from '../types'

interface Props {
  open: boolean
  onClose: () => void
  useCase: UseCase
  onUseCaseChange: (u: UseCase) => void
  language: string
  onLanguageChange: (l: string) => void
}

const USE_CASES: { value: UseCase; label: string; desc: string }[] = [
  { value: 'meeting', label: 'Meeting', desc: 'Focuses on decisions, owners, deadlines' },
  { value: 'lecture', label: 'Lecture', desc: 'Focuses on concepts, definitions, key points' },
  { value: 'sermon', label: 'Sermon', desc: 'Focuses on scripture, message, application' }
]

const LANGUAGES = [
  { code: 'en-US', label: 'English (US)' },
  { code: 'en-GB', label: 'English (UK)' },
  { code: 'es-ES', label: 'Spanish' },
  { code: 'fr-FR', label: 'French' },
  { code: 'de-DE', label: 'German' },
  { code: 'pt-BR', label: 'Portuguese (BR)' },
  { code: 'zh-CN', label: 'Chinese (Simplified)' },
  { code: 'ja-JP', label: 'Japanese' }
]

export function SettingsDrawer({ open, onClose, useCase, onUseCaseChange, language, onLanguageChange }: Props) {
  if (!open) return null

  return (
    <>
      <div onClick={onClose} style={styles.overlay} />
      <div style={styles.drawer}>
        <div style={styles.handle} />
        <h2 style={styles.title}>Settings</h2>

        <section style={styles.section}>
          <p style={styles.label}>Type</p>
          <div style={styles.pills}>
            {USE_CASES.map(uc => (
              <button
                key={uc.value}
                onClick={() => onUseCaseChange(uc.value)}
                style={styles.pill(useCase === uc.value)}
              >
                {uc.label}
              </button>
            ))}
          </div>
          <p style={styles.hint}>
            {USE_CASES.find(u => u.value === useCase)?.desc}
          </p>
        </section>

        <section style={styles.section}>
          <p style={styles.label}>Language</p>
          <select
            value={language}
            onChange={e => onLanguageChange(e.target.value)}
            style={styles.select}
          >
            {LANGUAGES.map(l => (
              <option key={l.code} value={l.code}>{l.label}</option>
            ))}
          </select>
        </section>

        <button onClick={onClose} style={styles.closeBtn}>Done</button>
      </div>
    </>
  )
}

const styles = {
  overlay: {
    position: 'fixed' as const,
    inset: 0,
    background: 'rgba(0,0,0,0.5)',
    zIndex: 10
  },
  drawer: {
    position: 'fixed' as const,
    bottom: 0,
    left: 0,
    right: 0,
    background: 'var(--surface)',
    borderRadius: '20px 20px 0 0',
    padding: '16px 24px 48px',
    zIndex: 11,
    animation: 'slideUp 0.3s ease',
    maxHeight: '80vh',
    overflowY: 'auto' as const
  },
  handle: {
    width: 40,
    height: 4,
    background: 'var(--border)',
    borderRadius: 2,
    margin: '0 auto 20px'
  },
  title: {
    fontSize: 18,
    fontWeight: 700,
    marginBottom: 24
  },
  section: {
    marginBottom: 28
  },
  label: {
    fontSize: 12,
    fontWeight: 600,
    color: 'var(--text-muted)',
    letterSpacing: 0.8,
    textTransform: 'uppercase' as const,
    marginBottom: 10
  },
  pills: {
    display: 'flex' as const,
    gap: 8,
    marginBottom: 8
  },
  pill: (active: boolean) => ({
    flex: 1,
    padding: '10px 4px',
    borderRadius: 8,
    fontSize: 13,
    fontWeight: 600,
    background: active ? 'var(--accent)' : 'var(--surface2)',
    color: active ? '#fff' : 'var(--text-muted)',
    border: active ? '1px solid var(--accent)' : '1px solid var(--border)'
  }),
  hint: {
    fontSize: 12,
    color: 'var(--text-muted)',
    lineHeight: 1.5
  },
  select: {
    width: '100%',
    background: 'var(--surface2)',
    color: 'var(--text)',
    border: '1px solid var(--border)',
    borderRadius: 8,
    padding: '12px 14px',
    fontSize: 14,
    outline: 'none',
    appearance: 'none' as const,
    WebkitAppearance: 'none' as const
  },
  closeBtn: {
    width: '100%',
    padding: '16px',
    background: 'var(--accent)',
    color: '#fff',
    borderRadius: 'var(--radius)',
    fontWeight: 700,
    fontSize: 16,
    marginTop: 8
  }
}
