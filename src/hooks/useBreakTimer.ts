import { useCallback, useEffect, useRef, useState } from 'react'
import { formatTimer } from '../utils/formatTimer'

export const BREAK_SECONDS = 300

export interface UseBreakTimerOptions {
  initialSeconds?: number
  onComplete?(): void
}

export interface UseBreakTimerResult {
  seconds: number
  label: string
  running: boolean
  /** Starts if paused, pauses if running. */
  toggle(): void
  /** Pauses and restores initialSeconds. */
  reset(): void
}

/** Local-state break countdown: one 1s interval while running, cleared on pause, completion and unmount. */
export function useBreakTimer(options: UseBreakTimerOptions = {}): UseBreakTimerResult {
  const { initialSeconds = BREAK_SECONDS, onComplete } = options
  const [seconds, setSeconds] = useState(initialSeconds)
  const [running, setRunning] = useState(false)

  // Mirror of `seconds` so the interval callback can decide on completion
  // without firing side effects inside a state updater.
  const secondsRef = useRef(initialSeconds)
  const onCompleteRef = useRef(onComplete)
  useEffect(() => {
    onCompleteRef.current = onComplete
  })

  useEffect(() => {
    if (!running) return
    const id = setInterval(() => {
      const next = Math.max(0, secondsRef.current - 1)
      secondsRef.current = next
      setSeconds(next)
      if (next === 0) {
        clearInterval(id)
        setRunning(false)
        onCompleteRef.current?.()
      }
    }, 1000)
    return () => clearInterval(id)
  }, [running])

  const toggle = useCallback(() => {
    if (running) {
      setRunning(false)
      return
    }
    // Restart from the full duration if a previous run already finished.
    if (secondsRef.current <= 0) {
      secondsRef.current = initialSeconds
      setSeconds(initialSeconds)
    }
    if (secondsRef.current > 0) setRunning(true)
  }, [running, initialSeconds])

  const reset = useCallback(() => {
    setRunning(false)
    secondsRef.current = initialSeconds
    setSeconds(initialSeconds)
  }, [initialSeconds])

  return { seconds, label: formatTimer(seconds), running, toggle, reset }
}

export default useBreakTimer
