export interface TranscriptSegment {
  id: string
  text: string
  timestamp: number
  isFinal: boolean
}

export interface ActionItem {
  description: string
  owner: string | null
  deadline: string | null
}

export interface SummaryData {
  narrativeSummary: string
  keyDecisions: string[]
  actionItems: ActionItem[]
  conversationHighlights: string[]
  generatedAt: string
}

export type AppPhase =
  | 'idle'
  | 'recording'
  | 'paused'
  | 'stopped'
  | 'summarizing'
  | 'done'
  | 'error'

export type UseCase = 'meeting' | 'lecture' | 'sermon'

export interface AppState {
  phase: AppPhase
  segments: TranscriptSegment[]
  editedTranscript: string
  summary: SummaryData | null
  error: string | null
  useCase: UseCase
  startedAt: number | null
}

export type AppAction =
  | { type: 'START_RECORDING'; timestamp: number }
  | { type: 'PAUSE' }
  | { type: 'RESUME' }
  | { type: 'STOP' }
  | { type: 'ADD_SEGMENT'; segment: TranscriptSegment }
  | { type: 'SET_EDITED_TRANSCRIPT'; text: string }
  | { type: 'START_SUMMARIZING' }
  | { type: 'SET_SUMMARY'; summary: SummaryData }
  | { type: 'SET_ERROR'; message: string }
  | { type: 'RESET' }
  | { type: 'SET_USE_CASE'; useCase: UseCase }
