import { useRef, useCallback, useEffect } from 'react'

export function useWakeLock() {
  const lockRef = useRef<WakeLockSentinel | null>(null)
  const activeRef = useRef(false)

  const acquire = useCallback(async () => {
    if (!('wakeLock' in navigator)) return
    activeRef.current = true
    try {
      lockRef.current = await navigator.wakeLock.request('screen')
    } catch {
      // silently fail — not critical
    }
  }, [])

  const release = useCallback(async () => {
    activeRef.current = false
    if (lockRef.current) {
      try {
        await lockRef.current.release()
      } catch {
        // ignore
      }
      lockRef.current = null
    }
  }, [])

  // Re-acquire when tab becomes visible again (lock is released on background)
  useEffect(() => {
    const handleVisibility = async () => {
      if (document.visibilityState === 'visible' && activeRef.current) {
        try {
          lockRef.current = await (navigator as any).wakeLock.request('screen')
        } catch {
          // ignore
        }
      }
    }
    document.addEventListener('visibilitychange', handleVisibility)
    return () => document.removeEventListener('visibilitychange', handleVisibility)
  }, [])

  return { acquire, release }
}
