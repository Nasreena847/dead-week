import { beforeEach, describe, expect, it, vi } from 'vitest'
import { act, renderHook } from '@testing-library/react'
import { useGameStore } from './useGameStore'
import { GRIMOIRE_STORAGE_KEY, defaultGameState, saveGameStore } from '../utils/gameStore'

const SUBJECTS_KEY = 'dead-week:subjects'

beforeEach(() => {
  localStorage.clear()
})

function setup(seed?: { eyeOfNewt: number; coldBrew: number; pumpkinAsh: number }) {
  if (seed) saveGameStore({ ...defaultGameState(), ingredients: seed })
  const onXpGain = vi.fn()
  const hook = renderHook(() => useGameStore({ subjects: [], onXpGain }))
  return { ...hook, onXpGain }
}

describe('useGameStore cauldron intents', () => {
  it('addXp updates state and fires onXpGain with the amount', () => {
    const { result, onXpGain } = setup()
    act(() => result.current.addXp(40))
    expect(result.current.state.xp).toBe(40)
    expect(onXpGain).toHaveBeenCalledTimes(1)
    expect(onXpGain).toHaveBeenCalledWith(40)
    expect(localStorage.getItem(SUBJECTS_KEY)).toBeNull()
  })

  it('successful brewPotion updates xp and ingredients and fires onXpGain(150)', () => {
    const { result, onXpGain } = setup({ eyeOfNewt: 2, coldBrew: 1, pumpkinAsh: 0 })
    let res!: ReturnType<typeof result.current.brewPotion>
    act(() => {
      res = result.current.brewPotion({ consume: { eyeOfNewt: 1, coldBrew: 1 }, xpAward: 150 })
    })
    expect(res.ok).toBe(true)
    expect(result.current.state.xp).toBe(150)
    expect(result.current.state.ingredients).toEqual({ eyeOfNewt: 1, coldBrew: 0, pumpkinAsh: 0 })
    expect(onXpGain).toHaveBeenCalledTimes(1)
    expect(onXpGain).toHaveBeenCalledWith(150)
    expect(JSON.parse(localStorage.getItem(GRIMOIRE_STORAGE_KEY)!).xp).toBe(150)
    expect(localStorage.getItem(SUBJECTS_KEY)).toBeNull()
  })

  it('failed brewPotion changes nothing and fires nothing', () => {
    const { result, onXpGain } = setup({ eyeOfNewt: 0, coldBrew: 1, pumpkinAsh: 0 })
    const before = result.current.state
    let res!: ReturnType<typeof result.current.brewPotion>
    act(() => {
      res = result.current.brewPotion({ consume: { eyeOfNewt: 1, coldBrew: 1 }, xpAward: 150 })
    })
    expect(res.ok).toBe(false)
    expect(result.current.state).toEqual(before)
    expect(onXpGain).not.toHaveBeenCalled()
    expect(localStorage.getItem(SUBJECTS_KEY)).toBeNull()
  })
})
