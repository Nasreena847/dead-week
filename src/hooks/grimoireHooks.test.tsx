import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, renderHook } from '@testing-library/react'
import { useAmbientSound } from './useAmbientSound'
import { usePomodoro } from './usePomodoro'
import { useToast, TOAST_MS, MAX_TOASTS } from './useToast'
import { useGameStore } from './useGameStore'
import { GRIMOIRE_STORAGE_KEY, DAILY_RITE_XP } from '../utils/gameStore'
import type { Subject } from '../types'

beforeEach(() => {
  vi.useFakeTimers()
  localStorage.clear()
})

afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

/** Flush pending promise callbacks inside act. */
async function flush() {
  await act(async () => {
    await Promise.resolve()
    await Promise.resolve()
  })
}

// ---------------------------------------------------------------- useAmbientSound
describe('useAmbientSound', () => {
  function makeFakeContext(resume: () => Promise<void> = () => Promise.resolve()) {
    const oscillators: Array<{ stop: ReturnType<typeof vi.fn> }> = []
    const param = () => ({
      value: 0,
      setValueAtTime: vi.fn(),
      linearRampToValueAtTime: vi.fn(),
    })
    const close = vi.fn(() => Promise.resolve())
    class FakeCtx {
      currentTime = 0
      destination = {}
      close = close
      resume = resume
      createGain() {
        return { gain: param(), connect: vi.fn() }
      }
      createOscillator() {
        const osc = {
          type: 'sine',
          frequency: param(),
          detune: param(),
          connect: vi.fn(),
          disconnect: vi.fn(),
          start: vi.fn(),
          stop: vi.fn(),
        }
        oscillators.push(osc)
        return osc
      }
    }
    return { FakeCtx, oscillators, close }
  }

  it('stays off and reports an error when the constructor throws', () => {
    vi.stubGlobal('AudioContext', function () {
      throw new Error('boom')
    })
    const onError = vi.fn()
    const { result } = renderHook(() => useAmbientSound({ onError }))
    act(() => result.current.setEnabled(true))
    expect(result.current.enabled).toBe(false)
    expect(onError).toHaveBeenCalledWith('Sound is unavailable')
  })

  it('stays off and reports an error when AudioContext is missing', () => {
    vi.stubGlobal('AudioContext', undefined)
    vi.stubGlobal('webkitAudioContext', undefined)
    const onError = vi.fn()
    const { result } = renderHook(() => useAmbientSound({ onError }))
    act(() => result.current.setEnabled(true))
    expect(result.current.enabled).toBe(false)
    expect(onError).toHaveBeenCalledWith('Sound is unavailable')
  })

  it('stays off and reports an error when resume() rejects', async () => {
    const { FakeCtx, close } = makeFakeContext(() => Promise.reject(new Error('blocked')))
    vi.stubGlobal('AudioContext', FakeCtx)
    const onError = vi.fn()
    const { result } = renderHook(() => useAmbientSound({ onError }))
    act(() => result.current.setEnabled(true))
    await flush()
    expect(result.current.enabled).toBe(false)
    expect(onError).toHaveBeenCalledWith('Sound is unavailable')
    expect(close).toHaveBeenCalled()
  })

  it('stops all oscillators and closes the context on disable', async () => {
    const { FakeCtx, oscillators, close } = makeFakeContext()
    vi.stubGlobal('AudioContext', FakeCtx)
    const onError = vi.fn()
    const { result } = renderHook(() => useAmbientSound({ onError }))
    act(() => result.current.setEnabled(true))
    await flush()
    expect(result.current.enabled).toBe(true)
    expect(oscillators.length).toBeGreaterThan(0)

    act(() => result.current.setEnabled(false))
    expect(result.current.enabled).toBe(false)
    oscillators.forEach((o) => expect(o.stop).toHaveBeenCalled())
    expect(close).toHaveBeenCalledTimes(1)
    expect(onError).not.toHaveBeenCalled()
  })

  it('stops all oscillators and closes the context on unmount', async () => {
    const { FakeCtx, oscillators, close } = makeFakeContext()
    vi.stubGlobal('AudioContext', FakeCtx)
    const { result, unmount } = renderHook(() => useAmbientSound())
    act(() => result.current.setEnabled(true))
    await flush()
    unmount()
    oscillators.forEach((o) => expect(o.stop).toHaveBeenCalled())
    expect(close).toHaveBeenCalledTimes(1)
  })
})

// ---------------------------------------------------------------- usePomodoro
describe('usePomodoro', () => {
  it('counts down as mm:ss and stop resets', () => {
    const { result } = renderHook(() =>
      usePomodoro({ onComplete: vi.fn(), consumeTranceBonus: () => 0 }),
    )
    expect(result.current.label).toBe('25:00')
    act(() => result.current.start())
    expect(result.current.running).toBe(true)
    act(() => {
      vi.advanceTimersByTime(65_000)
    })
    expect(result.current.label).toBe('23:55')
    act(() => result.current.stop())
    expect(result.current.running).toBe(false)
    expect(result.current.label).toBe('25:00')
  })

  it('calls onComplete exactly once when the run reaches zero', () => {
    const onComplete = vi.fn()
    const { result } = renderHook(() => usePomodoro({ onComplete, consumeTranceBonus: () => 0 }))
    act(() => result.current.start())
    act(() => {
      vi.advanceTimersByTime(25 * 60 * 1000)
    })
    expect(onComplete).toHaveBeenCalledTimes(1)
    expect(result.current.running).toBe(false)
    act(() => {
      vi.advanceTimersByTime(60_000)
    })
    expect(onComplete).toHaveBeenCalledTimes(1)
  })

  it('adds trance bonus minutes to the next run only', () => {
    const consume = vi.fn().mockReturnValueOnce(10).mockReturnValue(0)
    const { result } = renderHook(() =>
      usePomodoro({ onComplete: vi.fn(), consumeTranceBonus: consume }),
    )
    act(() => result.current.start())
    expect(result.current.label).toBe('35:00')
    act(() => result.current.stop())
    act(() => result.current.start())
    expect(result.current.label).toBe('25:00')
    expect(consume).toHaveBeenCalledTimes(2)
  })

  it('applies the real store trance bonus via consumeTranceBonus', () => {
    localStorage.setItem(
      GRIMOIRE_STORAGE_KEY,
      JSON.stringify({ tranceBonusMinutes: 10 }),
    )
    const { result } = renderHook(() => {
      const store = useGameStore({ subjects: [] })
      const pomo = usePomodoro({
        onComplete: vi.fn(),
        consumeTranceBonus: store.consumeTranceBonus,
      })
      return { store, pomo }
    })
    act(() => result.current.pomo.start())
    expect(result.current.pomo.label).toBe('35:00')
    expect(result.current.store.state.tranceBonusMinutes).toBe(0)
  })
})

// ---------------------------------------------------------------- useToast
describe('useToast', () => {
  it('expires a toast after 4000ms', () => {
    const { result } = renderHook(() => useToast())
    act(() => {
      result.current.showToast('hello')
    })
    expect(result.current.toasts).toHaveLength(1)
    act(() => {
      vi.advanceTimersByTime(TOAST_MS - 1)
    })
    expect(result.current.toasts).toHaveLength(1)
    act(() => {
      vi.advanceTimersByTime(1)
    })
    expect(result.current.toasts).toHaveLength(0)
  })

  it('caps the queue at 4, dropping the oldest', () => {
    const { result } = renderHook(() => useToast())
    act(() => {
      for (let i = 1; i <= MAX_TOASTS + 2; i++) result.current.showToast(`t${i}`)
    })
    expect(result.current.toasts.map((t) => t.message)).toEqual(['t3', 't4', 't5', 't6'])
  })

  it('clears pending timers on unmount', () => {
    const { result, unmount } = renderHook(() => useToast())
    act(() => {
      result.current.showToast('a')
      result.current.showToast('b')
    })
    expect(vi.getTimerCount()).toBe(2)
    unmount()
    expect(vi.getTimerCount()).toBe(0)
  })
})

// ---------------------------------------------------------------- useGameStore
describe('useGameStore', () => {
  const NOON = new Date(2025, 9, 20, 12, 0, 0)

  function subject(studied = false): Subject {
    return {
      id: 's1',
      name: 'Necromancy',
      examDate: '2099-01-01',
      curseLevel: 50,
      topics: [{ id: 't1', name: 'Bones', studied }],
    }
  }

  it('persists to dead-week:grimoire', () => {
    const { result } = renderHook(() => useGameStore({ subjects: [] }))
    act(() => result.current.markTopicStudied(false, true, NOON))
    const saved = JSON.parse(localStorage.getItem(GRIMOIRE_STORAGE_KEY) as string)
    expect(saved.xp).toBe(10)
  })

  it('markTopicStudied gives XP and calls onXpGain; unstudy gives none', () => {
    const onXpGain = vi.fn()
    const { result } = renderHook(() => useGameStore({ subjects: [], onXpGain }))
    act(() => result.current.markTopicStudied(false, true, NOON))
    expect(result.current.state.xp).toBe(10)
    expect(onXpGain).toHaveBeenCalledWith(10)

    onXpGain.mockClear()
    act(() => result.current.markTopicStudied(true, false, NOON))
    expect(result.current.state.xp).toBe(10)
    expect(onXpGain).not.toHaveBeenCalled()
  })

  it('claimDailyRite grants XP once per day', () => {
    const onXpGain = vi.fn()
    const { result } = renderHook(() => useGameStore({ subjects: [], onXpGain }))
    act(() => result.current.claimDailyRite(NOON))
    act(() => result.current.claimDailyRite(new Date(2025, 9, 20, 23, 0, 0)))
    expect(result.current.state.xp).toBe(DAILY_RITE_XP)
    expect(onXpGain).toHaveBeenCalledTimes(1)
    act(() => result.current.claimDailyRite(new Date(2025, 9, 21, 9, 0, 0)))
    expect(result.current.state.xp).toBe(DAILY_RITE_XP * 2)
  })

  it('never reads or writes dead-week:subjects', () => {
    const getSpy = vi.spyOn(Storage.prototype, 'getItem')
    const setSpy = vi.spyOn(Storage.prototype, 'setItem')
    const { result } = renderHook(() => useGameStore({ subjects: [] }))
    act(() => result.current.markTopicStudied(false, true, NOON))
    act(() => result.current.claimDailyRite(NOON))
    const keys = [...getSpy.mock.calls, ...setSpy.mock.calls].map((c) => c[0])
    expect(keys).not.toContain('dead-week:subjects')
    expect(keys).toContain(GRIMOIRE_STORAGE_KEY)
  })

  it('reports save failure and keeps in-memory state', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('quota')
    })
    const onSaveError = vi.fn()
    const { result } = renderHook(() => useGameStore({ subjects: [], onSaveError }))
    act(() => result.current.markTopicStudied(false, true, NOON))
    expect(onSaveError).toHaveBeenCalledTimes(1)
    expect(result.current.state.xp).toBe(10)
  })

  it('does not fire the feat callback on first render, but fires on a later unlock', () => {
    const onFeatUnlocked = vi.fn()
    // Tomb Raiser is already unlocked at mount (one subject exists).
    const { result } = renderHook(() =>
      useGameStore({ subjects: [subject()], onFeatUnlocked }),
    )
    expect(onFeatUnlocked).not.toHaveBeenCalled()
    act(() => result.current.markTopicStudied(false, true, NOON))
    expect(onFeatUnlocked).toHaveBeenCalledTimes(1)
    expect(onFeatUnlocked.mock.calls[0][0]).toContain('First Rites')
  })
})
