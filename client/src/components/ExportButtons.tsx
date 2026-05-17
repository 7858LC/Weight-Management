import { useState } from 'react'
import { exportPdf } from '../services/exportPdf'
import { exportDocx } from '../services/exportDocx'
import type { SummaryData, UseCase } from '../types'

interface Props {
  summary: SummaryData
  rawTranscript: string
  useCase: UseCase
}

export function ExportButtons({ summary, rawTranscript, useCase }: Props) {
  const [pdfBusy, setPdfBusy] = useState(false)
  const [docxBusy, setDocxBusy] = useState(false)

  const handlePdf = () => {
    setPdfBusy(true)
    try {
      exportPdf(summary, rawTranscript, useCase)
    } finally {
      setPdfBusy(false)
    }
  }

  const handleDocx = async () => {
    setDocxBusy(true)
    try {
      await exportDocx(summary, rawTranscript, useCase)
    } finally {
      setDocxBusy(false)
    }
  }

  return (
    <div style={styles.row}>
      <button
        onClick={handlePdf}
        disabled={pdfBusy}
        style={styles.btn('red')}
        aria-label="Download PDF"
      >
        {pdfBusy ? '…' : '📄'} PDF
      </button>
      <button
        onClick={handleDocx}
        disabled={docxBusy}
        style={styles.btn('blue')}
        aria-label="Download Word document"
      >
        {docxBusy ? '…' : '📝'} DOCX
      </button>
    </div>
  )
}

const styles = {
  row: {
    display: 'flex' as const,
    gap: 12,
    padding: '12px 16px',
    borderTop: '1px solid var(--border)'
  },
  btn: (color: 'red' | 'blue') => ({
    flex: 1,
    padding: '14px',
    borderRadius: 'var(--radius)',
    fontWeight: 700,
    fontSize: 15,
    background:
      color === 'red'
        ? 'rgba(239,68,68,0.15)'
        : 'rgba(59,130,246,0.15)',
    color:
      color === 'red'
        ? '#f87171'
        : '#60a5fa',
    border: `1px solid ${color === 'red' ? 'rgba(239,68,68,0.3)' : 'rgba(59,130,246,0.3)'}`
  })
}
