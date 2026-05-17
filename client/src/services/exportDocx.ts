import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  HeadingLevel,
  LevelFormat,
  AlignmentType,
  convertInchesToTwip,
  BorderStyle
} from 'docx'
import type { SummaryData, UseCase } from '../types'

const numberingConfig = {
  config: [
    {
      reference: 'ordered',
      levels: [
        {
          level: 0,
          format: LevelFormat.DECIMAL,
          text: '%1.',
          alignment: AlignmentType.LEFT,
          style: { paragraph: { indent: { left: convertInchesToTwip(0.25) } } }
        }
      ]
    },
    {
      reference: 'bullets',
      levels: [
        {
          level: 0,
          format: LevelFormat.BULLET,
          text: '•',
          alignment: AlignmentType.LEFT,
          style: { paragraph: { indent: { left: convertInchesToTwip(0.25) } } }
        }
      ]
    }
  ]
}

function heading2(text: string) {
  return new Paragraph({
    text,
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 280, after: 80 }
  })
}

function bodyPara(text: string) {
  return new Paragraph({
    children: [new TextRun({ text, size: 22 })],
    spacing: { after: 60 }
  })
}

export async function exportDocx(
  summary: SummaryData,
  rawTranscript: string,
  useCase: UseCase
) {
  const useCaseLabel = useCase.charAt(0).toUpperCase() + useCase.slice(1)
  const date = new Date(summary.generatedAt).toLocaleString()

  const children: Paragraph[] = []

  // Title
  children.push(
    new Paragraph({
      children: [new TextRun({ text: `${useCaseLabel} Summary`, bold: true, size: 36, color: '6366f1' })],
      spacing: { after: 80 }
    }),
    new Paragraph({
      children: [new TextRun({ text: date, size: 18, color: '64748b' })],
      spacing: { after: 240 }
    })
  )

  // Narrative
  children.push(heading2('Summary'))
  children.push(bodyPara(summary.narrativeSummary))

  // Decisions
  if (summary.keyDecisions.length > 0) {
    children.push(heading2('Key Decisions'))
    summary.keyDecisions.forEach(d => {
      children.push(
        new Paragraph({
          children: [new TextRun({ text: d, size: 22 })],
          numbering: { reference: 'ordered', level: 0 },
          spacing: { after: 40 }
        })
      )
    })
  }

  // Action Items
  if (summary.actionItems.length > 0) {
    children.push(heading2('Action Items'))
    summary.actionItems.forEach(item => {
      const owner = item.owner ? ` — ${item.owner}` : ''
      const deadline = item.deadline ? ` (by ${item.deadline})` : ''
      children.push(
        new Paragraph({
          children: [new TextRun({ text: `${item.description}${owner}${deadline}`, size: 22 })],
          numbering: { reference: 'ordered', level: 0 },
          spacing: { after: 40 }
        })
      )
    })
  }

  // Highlights
  if (summary.conversationHighlights.length > 0) {
    children.push(heading2('Conversation Highlights'))
    summary.conversationHighlights.forEach(h => {
      children.push(
        new Paragraph({
          children: [new TextRun({ text: h, size: 22 })],
          numbering: { reference: 'bullets', level: 0 },
          spacing: { after: 40 }
        })
      )
    })
  }

  // Raw transcript
  if (rawTranscript.trim()) {
    children.push(
      new Paragraph({ text: '', spacing: { after: 200 } }),
      new Paragraph({
        children: [new TextRun({ text: 'Raw Transcript', bold: true, size: 28, color: '6366f1' })],
        spacing: { after: 120 },
        border: { top: { style: BorderStyle.SINGLE, size: 6, color: 'e2e8f0', space: 1 } }
      }),
      new Paragraph({
        children: [new TextRun({ text: rawTranscript, size: 18, color: '334155' })],
        spacing: { after: 80 }
      })
    )
  }

  const doc = new Document({
    numbering: numberingConfig,
    sections: [
      {
        properties: {
          page: {
            margin: {
              top: convertInchesToTwip(1),
              bottom: convertInchesToTwip(1),
              left: convertInchesToTwip(1.25),
              right: convertInchesToTwip(1.25)
            }
          }
        },
        children
      }
    ]
  })

  const blob = await Packer.toBlob(doc)
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `transcriber-${useCase}-${Date.now()}.docx`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  setTimeout(() => URL.revokeObjectURL(url), 10000)
}
