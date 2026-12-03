import { useCallback, useEffect, useRef, useState } from 'react'
import { INTRO_PHASES, type IntroPhase } from '../utils/introTimeline'

interface UseIntroPhaseOptions {
  /** When true, no timers start and the static "write" frame is shown. */
  reducedMotion: boolean
  /** Called once when the intro ends, is skipped, or fails. */
  onFinish: () => void
}

/**
 * Drives the intro through INTRO_PHASES with timers.
 * Never touches localStorage or any other storage.
 */
export function useIntroPhase({ reducedMotion, onFinish }: UseIntroPhaseOptions): {
  phase: IntroPhase
  finish: () => void
} {
  // Reduced motion shows the open book with all lines visible, which is the "write" frame.
  const [phase, setPhase] = useState<IntroPhase>(reducedMotion ? 'write' : INTRO_PHASES[0].phase)
  const timers = useRef<ReturnType<typeof setTimeout>[]>([])
  const finished = useRef(false)
  // Keep the latest callback without restarting the timers when it changes.
  const onFinishRef = useRef(onFinish)
  useEffect(() => {
    onFinishRef.current = onFinish
  }, [onFinish])

  const clearTimers = useCallback(() => {
    timers.current.forEach(clearTimeout)
    timers.current = []
  }, [])

  const finish = useCallback(() => {
    clearTimers()
    if (finished.current) return
    finished.current = true
    setPhase('done')
    onFinishRef.current()
  }, [clearTimers])

  useEffect(() => {
    if (reducedMotion) {
      setPhase('write')
      return
    }
    finished.current = false
    setPhase(INTRO_PHASES[0].phase)
    try {
      // Each phase starts at the sum of the durations before it; the end of the last one finishes.
      let elapsed = 0
      for (let i = 0; i < INTRO_PHASES.length; i++) {
        elapsed += INTRO_PHASES[i].ms
        const next = INTRO_PHASES[i + 1]?.phase
        timers.current.push(
          setTimeout(() => (next ? setPhase(next) : finish()), elapsed),
        )
      }
    } catch {
      // If timers cannot be set up, skip straight to the dashboard.
      finish()
    }
    return clearTimers
  }, [reducedMotion, finish, clearTimers])

  return { phase, finish }
}

export default useIntroPhase
