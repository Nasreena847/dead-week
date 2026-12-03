import { useEffect, useState } from 'react'

const QUERY = '(prefers-reduced-motion: reduce)'

/** Returns the MediaQueryList, or null when matchMedia is missing or throws. */
function getQuery(): MediaQueryList | null {
  try {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return null
    }
    return window.matchMedia(QUERY) ?? null
  } catch {
    return null
  }
}

/** True when the user prefers reduced motion. Falls back to false if unsupported. */
export function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState<boolean>(() => {
    try {
      return getQuery()?.matches === true
    } catch {
      return false
    }
  })

  useEffect(() => {
    const query = getQuery()
    if (!query) return
    const onChange = (event: MediaQueryListEvent) => setReduced(event.matches)
    setReduced(query.matches === true)
    try {
      if (typeof query.addEventListener === 'function') {
        query.addEventListener('change', onChange)
        return () => query.removeEventListener('change', onChange)
      }
      // Older Safari only supports addListener/removeListener.
      query.addListener?.(onChange)
      return () => query.removeListener?.(onChange)
    } catch {
      return
    }
  }, [])

  return reduced
}

export default usePrefersReducedMotion
