import { useEffect, useState } from 'react'

/** Re-renders every intervalMs with the current Date. Clears its interval on unmount or intervalMs change. */
export function useNow(intervalMs: number): Date {
  const [now, setNow] = useState<Date>(() => new Date())

  useEffect(() => {
    // No timer for non-positive or non-finite intervals.
    if (!(intervalMs > 0) || !Number.isFinite(intervalMs)) return
    const id = setInterval(() => setNow(new Date()), intervalMs)
    return () => clearInterval(id)
  }, [intervalMs])

  return now
}
