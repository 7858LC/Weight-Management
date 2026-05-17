import { useState } from 'react'
import type { SummaryData, ActionItem } from '../types'

interface Props {
  summary: SummaryData
}

interface SectionProps {
  title: string
  children: React.ReactNode
  defaultOpen?: boolean
}

function Section({ title, children, defaultOpen = true }: SectionProps) {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <div style={sectionStyles.wrapper}>
      <button onClick={() => setOpen(o => !o)} style={sectionStyles.header}>
        <span style={sectionStyles.title}>{title}</span>
        <span style={sectionStyles.chevron}>{open ? '▲' : '▼'}</span>
      </button>
      {open && <div style={sectionStyles.body}>{children}</div>}
    </div>
  )
}

const sectionStyles = {
  wrapper: {
    background: 'var(--surface)',
    borderRadius: 'var(--radius)',
    overflow: 'hidden'
  },
  header: {
    width: '100%',
    display: 'flex' as const,
    justifyContent: 'space-between' as const,
    alignItems: 'center' as const,
    padding: '14px 16px',
    background: 'none',
    color: 'var(--text)',
    fontWeight: 600,
    fontSize: 14
  },
  title: { color: 'var(--accent)' },
  chevron: { color: 'var(--text-muted)', fontSize: 10 },
  body: { padding: '0 16px 16px' }
}

function copyText(text: string) {
  navigator.clipboard.writeText(text).catch(() => {})
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false)
  const handle = () => {
    copyText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }
  return (
    <button onClick={handle} style={itemStyles.copy}>
      {copied ? '✓ Copied' : 'Copy'}
    </button>
  )
}

function ActionCard({ item }: { item: ActionItem }) {
  return (
    <div style={itemStyles.actionCard}>
      <p style={itemStyles.actionDesc}>{item.description}</p>
      <div style={itemStyles.actionMeta}>
        {item.owner && (
          <span style={itemStyles.chip('accent')}>👤 {item.owner}</span>
        )}
        {item.deadline && (
          <span style={itemStyles.chip('yellow')}>📅 {item.deadline}</span>
        )}
        {!item.owner && !item.deadline && (
          <span style={itemStyles.chip('muted')}>No owner / deadline</span>
        )}
      </div>
    </div>
  )
}

const itemStyles = {
  bullet: {
    fontSize: 14,
    lineHeight: 1.6,
    color: 'var(--text)',
    paddingLeft: 12,
    borderLeft: '2px solid var(--accent-light)',
    marginBottom: 8
  },
  actionCard: {
    background: 'var(--surface2)',
    borderRadius: 8,
    padding: '10px 12px',
    marginBottom: 8
  },
  actionDesc: {
    fontSize: 14,
    color: 'var(--text)',
    lineHeight: 1.5,
    marginBottom: 6
  },
  actionMeta: {
    display: 'flex' as const,
    gap: 6,
    flexWrap: 'wrap' as const
  },
  chip: (color: 'accent' | 'yellow' | 'muted') => ({
    fontSize: 11,
    fontWeight: 600,
    padding: '2px 8px',
    borderRadius: 999,
    background:
      color === 'accent' ? 'var(--accent-light)' :
      color === 'yellow' ? 'rgba(245,158,11,0.15)' :
      'var(--surface)',
    color:
      color === 'accent' ? 'var(--accent)' :
      color === 'yellow' ? 'var(--yellow)' :
      'var(--text-muted)'
  }),
  copy: {
    background: 'var(--surface2)',
    color: 'var(--text-muted)',
    border: '1px solid var(--border)',
    borderRadius: 6,
    padding: '4px 10px',
    fontSize: 11,
    marginTop: 8,
    float: 'right' as const
  }
}

export function SummaryPane({ summary }: Props) {
  return (
    <div style={styles.container}>
      <div style={styles.scroll}>
        <div style={styles.generatedAt}>
          Generated {new Date(summary.generatedAt).toLocaleString()}
        </div>

        <Section title="Summary" defaultOpen>
          <p style={{ fontSize: 14, lineHeight: 1.7, color: 'var(--text)', marginBottom: 8 }}>
            {summary.narrativeSummary}
          </p>
          <CopyButton text={summary.narrativeSummary} />
        </Section>

        {summary.actionItems.length > 0 && (
          <Section title={`Action Items (${summary.actionItems.length})`} defaultOpen>
            {summary.actionItems.map((item, i) => (
              <ActionCard key={i} item={item} />
            ))}
          </Section>
        )}

        {summary.keyDecisions.length > 0 && (
          <Section title={`Key Decisions (${summary.keyDecisions.length})`} defaultOpen>
            {summary.keyDecisions.map((d, i) => (
              <p key={i} style={itemStyles.bullet}>{d}</p>
            ))}
            <CopyButton text={summary.keyDecisions.join('\n')} />
          </Section>
        )}

        {summary.conversationHighlights.length > 0 && (
          <Section title="Highlights" defaultOpen={false}>
            {summary.conversationHighlights.map((h, i) => (
              <p key={i} style={itemStyles.bullet}>{h}</p>
            ))}
            <CopyButton text={summary.conversationHighlights.join('\n')} />
          </Section>
        )}
      </div>
    </div>
  )
}

const styles = {
  container: {
    flex: 1,
    overflow: 'hidden',
    display: 'flex' as const,
    flexDirection: 'column' as const
  },
  scroll: {
    flex: 1,
    overflowY: 'auto' as const,
    padding: '12px 16px',
    display: 'flex',
    flexDirection: 'column' as const,
    gap: 10,
    WebkitOverflowScrolling: 'touch',
    animation: 'fadeIn 0.3s ease'
  } as React.CSSProperties,
  generatedAt: {
    fontSize: 11,
    color: 'var(--text-muted)',
    textAlign: 'center' as const,
    marginBottom: 4
  }
}
