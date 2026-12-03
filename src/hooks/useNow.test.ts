import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useNow } from './useNow'

describe('useNow', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2024-10-31T00:00:00Z'))
  })
  afterEach(() => vi.useRealTimers())

  it('returns a new Date each interval tick', () => {
    const { result } = renderHook(() => useNow(1000))
    const first = result.current
    act(() => {
      vi.advanceTimersByTime(1000)
    })
    expect(result.current).not.toBe(first)
    expect(result.current.getTime() - first.getTime()).toBe(1000)
  })

  it('clears the interval on unmount', () => {
    const { unmount } = renderHook(() => useNow(1000))
    expect(vi.getTimerCount()).toBe(1)
    unmount()
    expect(vi.getTimerCount()).toBe(0)
  })

  it.each([0, -5])('creates no timer when intervalMs is %s', (ms) => {
    renderHook(() => useNow(ms))
    expect(vi.getTimerCount()).toBe(0)
  })

  it('replaces the timer when intervalMs changes', () => {
    const { result, rerender } = renderHook(({ ms }) => useNow(ms), {
      initialProps: { ms: 1000 },
    })
    rerender({ ms: 5000 })
    expect(vi.getTimerCount()).toBe(1)
    const before = result.current
    act(() => {
      vi.advanceTimersByTime(1000)
    })
    expect(result.current).toBe(before)
    act(() => {
      vi.advanceTimersByTime(4000)
    })
    expect(result.current).not.toBe(before)
  })
})
