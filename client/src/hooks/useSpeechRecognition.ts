import { useRef, useCallback, useState } from 'react'
import type { TranscriptSegment } from '../types'

type SpeechError =
  | 'not-supported'
  | 'not-allowed'
  | 'network'
  | 'unknown'

interface UseSpeechRecognitionOptions {
  lang?: string
  onSegment: (segment: TranscriptSegment) => void
  onError: (error: SpeechError, message: string) => void
}

const SpeechRecognitionAPI =
  (window as any).SpeechRecognition ?? (window as any).webkitSpeechRecognition

export function useSpeechRecognition({
  lang = 'en-US',
  onSegment,
  onError
}: UseSpeechRecognitionOptions) {
  const recognitionRef = useRef<any>(null)
  const shouldRunRef = useRef(false)
  const segmentCountRef = useRef(0)
  const [isListening, setIsListening] = useState(false)
  const [interimText, setInterimText] = useState('')

  const isSupported = Boolean(SpeechRecognitionAPI)

  const createRecognition = useCallback((language: string) => {
    if (!SpeechRecognitionAPI) return null
    const r = new SpeechRecognitionAPI()
    r.continuous = true
    r.interimResults = true
    r.lang = language
    r.maxAlternatives = 1
    return r
  }, [])

  const attachHandlers = useCallback(
    (r: any, language: string) => {
      r.onresult = (event: any) => {
        let interim = ''
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const result = event.results[i]
          const text = result[0].transcript
          if (result.isFinal) {
            const segment: TranscriptSegment = {
              id: `seg-${Date.now()}-${segmentCountRef.current++}`,
              text,
              timestamp: Date.now(),
              isFinal: true
            }
            onSegment(segment)
            setInterimText('')
          } else {
            interim += text
          }
        }
        if (interim) setInterimText(interim)
      }

      r.onend = () => {
        // iOS Safari terminates every ~60s. Auto-restart if intentional stop hasn't been called.
        if (shouldRunRef.current) {
          try {
            r.start()
          } catch {
            // Recognition may have already started via a race condition; ignore
          }
        } else {
          setIsListening(false)
          setInterimText('')
        }
      }

      r.onerror = (event: any) => {
        const errorCode: string = event.error
        // 'no-speech' is benign — recognition will restart via onend
        if (errorCode === 'no-speech' || errorCode === 'aborted') return

        shouldRunRef.current = false
        setIsListening(false)
        setInterimText('')

        if (errorCode === 'not-allowed' || errorCode === 'service-not-allowed') {
          onError('not-allowed', 'Microphone access denied. Check your browser settings.')
        } else if (errorCode === 'network') {
          onError('network', 'Network error during speech recognition.')
        } else {
          onError('unknown', `Speech recognition error: ${errorCode}`)
        }
      }

      r.onstart = () => {
        setIsListening(true)
      }

      return r
    },
    [onSegment, onError]
  )

  const start = useCallback(
    (language: string = lang) => {
      if (!SpeechRecognitionAPI) {
        onError('not-supported', 'Speech recognition is not supported in this browser.')
        return
      }
      if (shouldRunRef.current) return

      shouldRunRef.current = true
      segmentCountRef.current = 0

      const r = createRecognition(language)
      if (!r) return
      attachHandlers(r, language)
      recognitionRef.current = r

      try {
        r.start()
      } catch (e) {
        onError('unknown', 'Failed to start speech recognition.')
      }
    },
    [lang, onError, createRecognition, attachHandlers]
  )

  const stop = useCallback(() => {
    shouldRunRef.current = false
    setInterimText('')
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop()
      } catch {
        // ignore if already stopped
      }
      recognitionRef.current = null
    }
    setIsListening(false)
  }, [])

  const pause = useCallback(() => {
    shouldRunRef.current = false
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop()
      } catch {
        // ignore
      }
    }
    setIsListening(false)
    setInterimText('')
  }, [])

  const resume = useCallback(
    (language: string = lang) => {
      if (!recognitionRef.current) {
        const r = createRecognition(language)
        if (!r) return
        attachHandlers(r, language)
        recognitionRef.current = r
      }
      shouldRunRef.current = true
      try {
        recognitionRef.current.start()
      } catch {
        // ignore already-started error
      }
    },
    [lang, createRecognition, attachHandlers]
  )

  return { start, stop, pause, resume, isListening, interimText, isSupported }
}
