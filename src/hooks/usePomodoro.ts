import { useCallback, useEffect, useRef, useState } from 'react'

export const POMODORO_BASE_MINUTES = 25

export interface UsePomodoroOptions {
  /** Called exactly once when a run reaches zero. */
  onComplete(): void
  /** Returns bonus minutes (and clears them); called once per start(). */
  consumeTranceBonus(): number
}

export interface UsePomodoroResult {
  secondsLeft: number
  running: boolean
  label: string
  start(): void
  stop(): void
}

const BASE_SECONDS = POMODORO_BASE_MINUTES * 60

/** Formats seconds as mm:ss. */
export function formatPomodoroLabel(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds))
  const mm = Math.floor(s / 60)
  const ss = s % 60
  return `${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`
}

/** 25-minute focus timer driven by a Date.now deadline so tab throttling cannot drift it. */
export function usePomodoro({ onComplete, consumeTranceBonus }: UsePomodoroOptions): UsePomodoroResult {
  const [secondsLeft, setSecondsLeft] = useState(BASE_SECONDS)
  const [running, setRunning] = useState(false)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const deadlineRef = useRef(0)
  const runningRef = useRef(false)

  // Keep latest callbacks without restarting the interval.
  const onCompleteRef = useRef(onComplete)
  const consumeRef = useRef(consumeTranceBonus)
  useEffect(() => {
    onCompleteRef.current = onComplete
    consumeRef.current = consumeTranceBonus
  })

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      clearInterval(timerRef.current)
      timerRef.current = null
    }
  }, [])

  const stop = useCallback(() => {
    clearTimer()
    runningRef.current = false
    setRunning(false)
    setSecondsLeft(BASE_SECONDS)
  }, [clearTimer])

  const start = useCallback(() => {
    if (runningRef.current) return
    let bonus = 0
    try {
      const raw = Number(consumeRef.current())
      bonus = Number.isFinite(raw) && raw > 0 ? raw : 0
    } catch {
      bonus = 0
    }
    const total = BASE_SECONDS + Math.round(bonus * 60)
    deadlineRef.current = Date.now() + total * 1000
    runningRef.current = true
    setSecondsLeft(total)
    setRunning(true)
    clearTimer()
    timerRef.current = setInterval(() => {
      const remaining = Math.max(0, Math.ceil((deadlineRef.current - Date.now()) / 1000))
      if (remaining <= 0) {
        clearTimer()
        runningRef.current = false
        setRunning(false)
        setSecondsLeft(BASE_SECONDS)
        onCompleteRef.current()
      } else {
        setSecondsLeft(remaining)
      }
    }, 1000)
  }, [clearTimer])

  // Clear the timer on unmount.
  useEffect(() => clearTimer, [clearTimer])

  return { secondsLeft, running, label: formatPomodoroLabel(secondsLeft), start, stop }
}

export default usePomodoro
