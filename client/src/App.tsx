import { useCallback, useState } from 'react'
import { useRecordingState } from './hooks/useRecordingState'
import { useSpeechRecognition } from './hooks/useSpeechRecognition'
import { useWakeLock } from './hooks/useWakeLock'
import { useTimer } from './hooks/useTimer'
import { summarize } from './services/summarize'
import { StatusBanner } from './components/StatusBanner'
import { RecordButton } from './components/RecordButton'
import { TranscriptPane } from './components/TranscriptPane'
import { SummaryPane } from './components/SummaryPane'
import { ExportButtons } from './components/ExportButtons'
import { SettingsDrawer } from './components/SettingsDrawer'
import type { TranscriptSegment, UseCase } from './types'

export default function App() {
  const { state, dispatch, isActiveRecording, isRecordingSession } = useRecordingState()
  const { acquire, release } = useWakeLock()
  const { formatted: timerFormatted, reset: resetTimer } = useTimer(isActiveRecording)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [language, setLanguage] = useState('en-US')

  const handleSegment = useCallback((segment: TranscriptSegment) => {
    dispatch({ type: 'ADD_SEGMENT', segment })
  }, [dispatch])

  const handleSpeechError = useCallback((error: string, message: string) => {
    dispatch({ type: 'SET_ERROR', message })
  }, [dispatch])

  const { start: startRecog, stop: stopRecog, pause: pauseRecog, resume: resumeRecog, isListening, interimText } =
    useSpeechRecognition({ lang: language, onSegment: handleSegment, onError: handleSpeechError })

  const handleStart = useCallback(() => {
    dispatch({ type: 'START_RECORDING', timestamp: Date.now() })
    acquire()
    startRecog(language)
  }, [dispatch, acquire, startRecog, language])

  const handlePause = useCallback(() => {
    dispatch({ type: 'PAUSE' })
    pauseRecog()
  }, [dispatch, pauseRecog])

  const handleResume = useCallback(() => {
    dispatch({ type: 'RESUME' })
    resumeRecog(language)
  }, [dispatch, resumeRecog, language])

  const handleStop = useCallback(() => {
    stopRecog()
    release()
    dispatch({ type: 'STOP' })
  }, [stopRecog, release, dispatch])

  const handleSummarize = useCallback(async () => {
    const transcript = state.editedTranscript.trim()
    if (!transcript) {
      dispatch({ type: 'SET_ERROR', message: 'No transcript to summarize. Try recording again.' })
      return
    }
    dispatch({ type: 'START_SUMMARIZING' })
    try {
      const summary = await summarize(transcript, state.useCase)
      dispatch({ type: 'SET_SUMMARY', summary })
    } catch (e: any) {
      dispatch({ type: 'SET_ERROR', message: e.message ?? 'Summarization failed.' })
    }
  }, [dispatch, state.editedTranscript, state.useCase])

  const handleReset = useCallback(() => {
    resetTimer()
    dispatch({ type: 'RESET' })
  }, [dispatch, resetTimer])

  const { phase } = state
  const showRecordView = ['idle', 'recording', 'paused', 'stopped', 'error'].includes(phase)
  const showSummaryView = phase === 'done'
  const showSummarizing = phase === 'summarizing'

  return (
    <div style={styles.root}>
      {/* Header */}
      <header style={styles.header}>
        <span style={styles.logo}>🎙 Transcriber</span>
        <div style={styles.headerRight}>
          {showSummaryView && (
            <button onClick={handleReset} style={styles.ghostBtn}>New</button>
          )}
          <button
            onClick={() => setSettingsOpen(true)}
            style={styles.ghostBtn}
            aria-label="Settings"
          >
            ⚙
          </button>
        </div>
      </header>

      {/* Status banner */}
      <StatusBanner
        phase={phase}
        isListening={isListening}
        timerFormatted={timerFormatted}
        error={state.error}
        onDismissError={() => dispatch({ type: 'RESET' })}
      />

      {/* Not-supported notice */}
      {phase === 'idle' && !(window as any).SpeechRecognition && !(window as any).webkitSpeechRecognition && (
        <div style={styles.notSupported}>
          ⚠ Speech recognition is not supported in this browser. Use Chrome on Android or Safari on iOS.
        </div>
      )}

      {/* Main content */}
      <main style={styles.main}>
        {showRecordView && (
          <>
            {isRecordingSession || phase === 'stopped' ? (
              <TranscriptPane
                segments={state.segments}
                interimText={interimText}
                phase={phase}
                editedTranscript={state.editedTranscript}
                onEditChange={text => dispatch({ type: 'SET_EDITED_TRANSCRIPT', text })}
              />
            ) : null}

            {phase === 'idle' && (
              <div style={styles.idleHint}>
                <p style={styles.idleTitle}>Ready to record</p>
                <p style={styles.idleDesc}>
                  Tap the button to start capturing your {state.useCase}.
                  You'll get a structured summary with decisions and action items.
                </p>
              </div>
            )}

            <RecordButton
              phase={phase}
              onStart={handleStart}
              onPause={handlePause}
              onResume={handleResume}
              onStop={handleStop}
            />

            {phase === 'stopped' && (
              <div style={styles.summarizeBar}>
                <button onClick={handleSummarize} style={styles.summarizeBtn}>
                  ✦ Summarize Now
                </button>
              </div>
            )}
          </>
        )}

        {showSummarizing && (
          <div style={styles.centered}>
            <div style={styles.bigSpinner} />
            <p style={styles.summarizingText}>Analyzing your {state.useCase}…</p>
            <p style={styles.summarizingSubtext}>Claude is extracting decisions, actions, and highlights</p>
          </div>
        )}

        {showSummaryView && state.summary && (
          <SummaryPane summary={state.summary} />
        )}
      </main>

      {/* Export footer */}
      {showSummaryView && state.summary && (
        <ExportButtons
          summary={state.summary}
          rawTranscript={state.editedTranscript}
          useCase={state.useCase}
        />
      )}

      {/* Settings drawer */}
      <SettingsDrawer
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        useCase={state.useCase}
        onUseCaseChange={(u: UseCase) => dispatch({ type: 'SET_USE_CASE', useCase: u })}
        language={language}
        onLanguageChange={setLanguage}
      />
    </div>
  )
}

const styles = {
  root: {
    height: '100%',
    display: 'flex' as const,
    flexDirection: 'column' as const,
    maxWidth: 600,
    margin: '0 auto',
    position: 'relative' as const
  },
  header: {
    display: 'flex' as const,
    justifyContent: 'space-between' as const,
    alignItems: 'center' as const,
    padding: '14px 16px',
    borderBottom: '1px solid var(--border)',
    flexShrink: 0
  },
  logo: {
    fontWeight: 700,
    fontSize: 17,
    letterSpacing: -0.3
  },
  headerRight: {
    display: 'flex' as const,
    gap: 8,
    alignItems: 'center' as const
  },
  ghostBtn: {
    background: 'none',
    color: 'var(--text-muted)',
    fontSize: 20,
    padding: '4px 8px',
    borderRadius: 8
  },
  notSupported: {
    background: 'rgba(245,158,11,0.1)',
    border: '1px solid rgba(245,158,11,0.3)',
    color: 'var(--yellow)',
    fontSize: 13,
    padding: '10px 16px',
    margin: '12px 16px',
    borderRadius: 8,
    lineHeight: 1.5
  },
  main: {
    flex: 1,
    overflow: 'hidden',
    display: 'flex' as const,
    flexDirection: 'column' as const,
    gap: 0
  },
  idleHint: {
    flex: 1,
    display: 'flex' as const,
    flexDirection: 'column' as const,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    padding: '24px 32px',
    textAlign: 'center' as const
  },
  idleTitle: {
    fontSize: 22,
    fontWeight: 700,
    marginBottom: 12
  },
  idleDesc: {
    fontSize: 15,
    color: 'var(--text-muted)',
    lineHeight: 1.6,
    maxWidth: 320
  },
  summarizeBar: {
    padding: '12px 16px',
    flexShrink: 0
  },
  summarizeBtn: {
    width: '100%',
    padding: '16px',
    background: 'var(--accent)',
    color: '#fff',
    borderRadius: 'var(--radius)',
    fontWeight: 700,
    fontSize: 16,
    letterSpacing: 0.3
  },
  centered: {
    flex: 1,
    display: 'flex' as const,
    flexDirection: 'column' as const,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    gap: 16,
    padding: 32
  },
  bigSpinner: {
    width: 48,
    height: 48,
    border: '3px solid rgba(99,102,241,0.2)',
    borderTop: '3px solid var(--accent)',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite'
  } as React.CSSProperties,
  summarizingText: {
    fontSize: 18,
    fontWeight: 600
  },
  summarizingSubtext: {
    fontSize: 13,
    color: 'var(--text-muted)',
    textAlign: 'center' as const,
    maxWidth: 280,
    lineHeight: 1.6
  }
}
