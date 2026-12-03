import { useCallback, useEffect, useRef, useState } from 'react'

export const TOAST_MS = 4000
export const MAX_TOASTS = 4

export type ToastKind = 'info' | 'success' | 'error'

export interface Toast {
  id: number
  message: string
  kind?: ToastKind
}

/** Transient toast queue. Each toast auto-dismisses after TOAST_MS; oldest dropped past MAX_TOASTS. */
export function useToast() {
  const [toasts, setToasts] = useState<Toast[]>([])
  const timers = useRef(new Map<number, ReturnType<typeof setTimeout>>())
  const nextId = useRef(1)

  const clearTimer = (id: number) => {
    const t = timers.current.get(id)
    if (t !== undefined) {
      clearTimeout(t)
      timers.current.delete(id)
    }
  }

  const dismissToast = useCallback((id: number) => {
    clearTimer(id)
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const showToast = useCallback(
    (message: string, kind?: ToastKind) => {
      const id = nextId.current++
      setToasts((prev) => {
        const next = [...prev, { id, message, kind }]
        // Drop the oldest toasts (and their timers) beyond the cap.
        const dropped = next.slice(0, Math.max(0, next.length - MAX_TOASTS))
        dropped.forEach((t) => clearTimer(t.id))
        return next.slice(-MAX_TOASTS)
      })
      timers.current.set(
        id,
        setTimeout(() => dismissToast(id), TOAST_MS),
      )
      return id
    },
    [dismissToast],
  )

  // Clear all pending timers on unmount.
  useEffect(() => {
    const map = timers.current
    return () => {
      map.forEach((t) => clearTimeout(t))
      map.clear()
    }
  }, [])

  return { toasts, showToast, dismissToast }
}

export default useToast
