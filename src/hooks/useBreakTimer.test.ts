import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useBreakTimer } from './useBreakTimer'

describe('useBreakTimer', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it('starts at 05:00 and paused', () => {
    const { result } = renderHook(() => useBreakTimer())
    expect(result.current.label).toBe('05:00')
    expect(result.current.running).toBe(false)
  })

  it('counts down once started', () => {
    const { result } = renderHook(() => useBreakTimer())
    act(() => result.current.toggle())
    act(() => {
      vi.advanceTimersByTime(3000)
    })
    expect(result.current.seconds).toBe(297)
    expect(result.current.label).toBe('04:57')
  })

  it('pause stops the countdown', () => {
    const { result } = renderHook(() => useBreakTimer())
    act(() => result.current.toggle())
    act(() => {
      vi.advanceTimersByTime(2000)
    })
    act(() => result.current.toggle())
    act(() => {
      vi.advanceTimersByTime(5000)
    })
    expect(result.current.seconds).toBe(298)
    expect(result.current.running).toBe(false)
  })

  it('reset returns to 05:00 and pauses', () => {
    const { result } = renderHook(() => useBreakTimer())
    act(() => result.current.toggle())
    act(() => {
      vi.advanceTimersByTime(4000)
    })
    act(() => result.current.reset())
    expect(result.current.label).toBe('05:00')
    expect(result.current.running).toBe(false)
    act(() => {
      vi.advanceTimersByTime(3000)
    })
    expect(result.current.seconds).toBe(300)
  })

  it('fires onComplete exactly once and stops at zero', () => {
    const onComplete = vi.fn()
    const { result } = renderHook(() => useBreakTimer({ initialSeconds: 3, onComplete }))
    act(() => result.current.toggle())
    act(() => {
      vi.advanceTimersByTime(10000)
    })
    expect(onComplete).toHaveBeenCalledTimes(1)
    expect(result.current.seconds).toBe(0)
    expect(result.current.running).toBe(false)
    expect(vi.getTimerCount()).toBe(0)
  })

  it('restarts from the full duration after completion', () => {
    const onComplete = vi.fn()
    const { result } = renderHook(() => useBreakTimer({ initialSeconds: 2, onComplete }))
    act(() => result.current.toggle())
    act(() => {
      vi.advanceTimersByTime(2000)
    })
    expect(result.current.seconds).toBe(0)
    act(() => result.current.toggle())
    expect(result.current.running).toBe(true)
    expect(result.current.seconds).toBe(2)
    act(() => {
      vi.advanceTimersByTime(1000)
    })
    expect(result.current.seconds).toBe(1)
    act(() => {
      vi.advanceTimersByTime(1000)
    })
    expect(onComplete).toHaveBeenCalledTimes(2)
  })

  it('clears the interval on unmount', () => {
    const { result, unmount } = renderHook(() => useBreakTimer())
    act(() => result.current.toggle())
    expect(vi.getTimerCount()).toBe(1)
    unmount()
    expect(vi.getTimerCount()).toBe(0)
  })
})
