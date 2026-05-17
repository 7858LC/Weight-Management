import { useReducer } from 'react'
import type { AppState, AppAction, AppPhase, TranscriptSegment } from '../types'

function buildTranscript(segments: TranscriptSegment[]): string {
  return segments
    .filter(s => s.isFinal)
    .map(s => s.text.trim())
    .join(' ')
}

function reducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'START_RECORDING':
      return {
        ...state,
        phase: 'recording',
        segments: [],
        editedTranscript: '',
        summary: null,
        error: null,
        startedAt: action.timestamp
      }
    case 'PAUSE':
      return { ...state, phase: 'paused' }
    case 'RESUME':
      return { ...state, phase: 'recording' }
    case 'STOP': {
      const transcript = buildTranscript(state.segments)
      return { ...state, phase: 'stopped', editedTranscript: transcript }
    }
    case 'ADD_SEGMENT':
      return { ...state, segments: [...state.segments, action.segment] }
    case 'SET_EDITED_TRANSCRIPT':
      return { ...state, editedTranscript: action.text }
    case 'START_SUMMARIZING':
      return { ...state, phase: 'summarizing', error: null }
    case 'SET_SUMMARY':
      return { ...state, phase: 'done', summary: action.summary }
    case 'SET_ERROR':
      return { ...state, phase: 'error', error: action.message }
    case 'RESET':
      return initialState
    case 'SET_USE_CASE':
      return { ...state, useCase: action.useCase }
    default:
      return state
  }
}

const initialState: AppState = {
  phase: 'idle',
  segments: [],
  editedTranscript: '',
  summary: null,
  error: null,
  useCase: 'meeting',
  startedAt: null
}

export function useRecordingState() {
  const [state, dispatch] = useReducer(reducer, initialState)

  const isActiveRecording = (state.phase as AppPhase) === 'recording'
  const isPaused = (state.phase as AppPhase) === 'paused'
  const isRecordingSession = isActiveRecording || isPaused

  return { state, dispatch, isActiveRecording, isPaused, isRecordingSession }
}
