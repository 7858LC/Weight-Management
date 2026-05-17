import { jsPDF } from 'jspdf'
import type { SummaryData, UseCase } from '../types'

export function exportPdf(summary: SummaryData, rawTranscript: string, useCase: UseCase) {
  const doc = new jsPDF({ unit: 'pt', format: 'letter' })
  const pageW = doc.internal.pageSize.getWidth()
  const margin = 48
  const maxW = pageW - margin * 2
  let y = margin

  const useCaseLabel = useCase.charAt(0).toUpperCase() + useCase.slice(1)
  const date = new Date(summary.generatedAt).toLocaleString()

  const addText = (text: string, size: number, style: 'normal' | 'bold', color = '#1e293b') => {
    doc.setFontSize(size)
    doc.setFont('helvetica', style)
    doc.setTextColor(color)
    const lines = doc.splitTextToSize(text, maxW) as string[]
    if (y + lines.length * size * 1.4 > doc.internal.pageSize.getHeight() - margin) {
      doc.addPage()
      y = margin
    }
    doc.text(lines, margin, y)
    y += lines.length * size * 1.4
    return y
  }

  const gap = (px: number) => { y += px }

  // Header
  doc.setFillColor('#6366f1')
  doc.rect(0, 0, pageW, 36, 'F')
  doc.setFontSize(14)
  doc.setFont('helvetica', 'bold')
  doc.setTextColor('#ffffff')
  doc.text(`Transcriber — ${useCaseLabel} Summary`, margin, 24)
  y = 54

  addText(date, 9, 'normal', '#64748b')
  gap(16)

  // Narrative
  addText('Summary', 14, 'bold', '#6366f1')
  gap(4)
  addText(summary.narrativeSummary, 11, 'normal')
  gap(16)

  // Decisions
  if (summary.keyDecisions.length > 0) {
    addText('Key Decisions', 14, 'bold', '#6366f1')
    gap(4)
    summary.keyDecisions.forEach((d, i) => {
      addText(`${i + 1}. ${d}`, 11, 'normal')
      gap(2)
    })
    gap(14)
  }

  // Action Items
  if (summary.actionItems.length > 0) {
    addText('Action Items', 14, 'bold', '#6366f1')
    gap(4)
    summary.actionItems.forEach((item, i) => {
      const owner = item.owner ? ` — ${item.owner}` : ''
      const deadline = item.deadline ? ` (by ${item.deadline})` : ''
      addText(`${i + 1}. ${item.description}${owner}${deadline}`, 11, 'normal')
      gap(2)
    })
    gap(14)
  }

  // Highlights
  if (summary.conversationHighlights.length > 0) {
    addText('Conversation Highlights', 14, 'bold', '#6366f1')
    gap(4)
    summary.conversationHighlights.forEach(h => {
      addText(`• ${h}`, 11, 'normal')
      gap(2)
    })
    gap(14)
  }

  // Raw transcript on new page
  if (rawTranscript.trim()) {
    doc.addPage()
    y = margin
    addText('Raw Transcript', 14, 'bold', '#6366f1')
    gap(8)
    doc.setFontSize(9)
    doc.setFont('courier', 'normal')
    doc.setTextColor('#334155')
    const lines = doc.splitTextToSize(rawTranscript, maxW) as string[]
    const lineH = 9 * 1.4
    for (let i = 0; i < lines.length; i++) {
      if (y + lineH > doc.internal.pageSize.getHeight() - margin) {
        doc.addPage()
        y = margin
      }
      doc.text(lines[i], margin, y)
      y += lineH
    }
  }

  doc.save(`transcriber-${useCase}-${Date.now()}.pdf`)
}
