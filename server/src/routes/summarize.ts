import { Router, Request, Response } from 'express'
import Anthropic from '@anthropic-ai/sdk'

const router = Router()

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

const SYSTEM_PROMPTS: Record<string, string> = {
  meeting: `You are an expert meeting summarizer. Extract structured information from transcripts of business meetings.
Focus on: decisions made, action items with owners and deadlines, follow-ups, and key exchanges that shaped outcomes.
If names are mentioned as responsible parties, capture them in actionItems.owner.
If deadlines or timeframes are mentioned, capture them in actionItems.deadline.`,

  lecture: `You are an expert lecture summarizer. Extract structured information from academic or educational lectures.
Focus on: core concepts, definitions, key arguments, notable examples, and important points to remember.
For keyDecisions, capture the main thesis or conclusions the speaker draws.
For actionItems, capture any assignments, readings, or tasks mentioned.`,

  sermon: `You are an expert sermon summarizer. Extract structured information from religious sermons or talks.
Focus on: scripture references, the central message, application points for daily life, and memorable quotes.
For keyDecisions, capture the main spiritual lessons or calls to action.
For actionItems, capture any specific practices or commitments the speaker calls listeners to make.`
}

const RESPONSE_SCHEMA = `Return ONLY a valid JSON object — no markdown, no explanation, no code fences — with exactly this structure:
{
  "narrativeSummary": "2-4 sentence plain-English summary of what happened",
  "keyDecisions": ["decision or conclusion 1", "decision 2"],
  "actionItems": [
    {"description": "what needs to be done", "owner": "person's name or null", "deadline": "timeframe or null"}
  ],
  "conversationHighlights": ["notable exchange, quote, or turning point 1", "highlight 2"]
}

Rules:
- narrativeSummary: always present, 2-4 sentences
- keyDecisions: array of strings, empty array [] if none
- actionItems: each item MUST have description; owner and deadline are null if not mentioned
- conversationHighlights: capture 2-5 interesting exchanges or notable moments, empty array [] if none
- All arrays may be empty but must be present`

router.post('/', async (req: Request, res: Response) => {
  const { transcript, useCase = 'meeting' } = req.body as {
    transcript: string
    useCase?: string
  }

  if (!transcript || typeof transcript !== 'string' || transcript.trim().length < 10) {
    return res.status(400).json({ error: 'Transcript is too short or missing.' })
  }

  const truncated = transcript.slice(0, 120_000)
  const systemPrompt = SYSTEM_PROMPTS[useCase] ?? SYSTEM_PROMPTS.meeting

  try {
    const message = await client.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 1024,
      system: `${systemPrompt}\n\n${RESPONSE_SCHEMA}`,
      messages: [
        {
          role: 'user',
          content: `Transcript:\n\n${truncated}`
        }
      ]
    })

    const raw = (message.content[0] as any).text as string

    let summary
    try {
      // Strip any accidental markdown fences before parsing
      const cleaned = raw.replace(/^```(?:json)?\n?/m, '').replace(/\n?```$/m, '').trim()
      summary = JSON.parse(cleaned)
    } catch {
      return res.status(502).json({ error: 'Claude returned an unexpected response format. Please try again.' })
    }

    return res.json({
      summary: {
        ...summary,
        generatedAt: new Date().toISOString()
      },
      tokensUsed: message.usage.input_tokens + message.usage.output_tokens
    })
  } catch (err: any) {
    console.error('Claude API error:', err)
    const status = err.status ?? 500
    const message =
      status === 401 ? 'Invalid API key. Check server configuration.' :
      status === 429 ? 'Rate limit reached. Please wait a moment and try again.' :
      status === 413 ? 'Transcript is too long. Try a shorter recording.' :
      'Summarization failed. Please try again.'
    return res.status(status >= 500 ? 502 : status).json({ error: message })
  }
})

export default router
