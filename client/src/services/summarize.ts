import type { SummaryData, UseCase } from '../types'

export async function summarize(
  transcript: string,
  useCase: UseCase,
  signal?: AbortSignal
): Promise<SummaryData> {
  const response = await fetch('/api/summarize', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ transcript, useCase }),
    signal
  })

  if (!response.ok) {
    const body = await response.json().catch(() => ({}))
    throw new Error((body as any).error ?? `Server error ${response.status}`)
  }

  const data = await response.json() as { summary: SummaryData }
  return data.summary
}
