import { useState, useEffect, useRef } from 'react'

export function useTimer(running: boolean) {
  const [elapsed, setElapsed] = useState(0)
  const startRef = useRef<number | null>(null)
  const accumulatedRef = useRef(0)

  useEffect(() => {
    if (running) {
      startRef.current = Date.now()
      const id = setInterval(() => {
        setElapsed(accumulatedRef.current + Date.now() - startRef.current!)
      }, 500)
      return () => clearInterval(id)
    } else {
      if (startRef.current !== null) {
        accumulatedRef.current += Date.now() - startRef.current
        startRef.current = null
      }
    }
  }, [running])

  const reset = () => {
    accumulatedRef.current = 0
    startRef.current = null
    setElapsed(0)
  }

  const formatted = new Date(elapsed).toISOString().substring(14, 19)

  return { elapsed, formatted, reset }
}
