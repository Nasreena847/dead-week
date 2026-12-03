import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import * as fc from 'fast-check'
import { playDeathKnell } from './bellSound'

type FailurePoint =
  | 'ctorUndefined'
  | 'ctorThrows'
  | 'createOscillatorThrows'
  | 'createGainThrows'
  | 'startThrows'
  | 'succeeds'

/** Build a fake AudioContext constructor that fails at the chosen point. */
function makeCtor(point: FailurePoint): typeof AudioContext | undefined {
  if (point === 'ctorUndefined') return undefined
  const param = () => ({
    setValueAtTime: vi.fn(),
    exponentialRampToValueAtTime: vi.fn(),
    value: 0,
  })
  class FakeCtx {
    currentTime = 0
    destination = {}
    constructor() {
      if (point === 'ctorThrows') throw new Error('ctor failed')
    }
    createOscillator() {
      if (point === 'createOscillatorThrows') throw new Error('osc failed')
      return {
        type: 'sine',
        frequency: { value: 0 },
        connect: vi.fn(),
        start: () => {
          if (point === 'startThrows') throw new Error('start failed')
        },
        stop: vi.fn(),
      }
    }
    createGain() {
      if (point === 'createGainThrows') throw new Error('gain failed')
      return { gain: param(), connect: vi.fn() }
    }
    close() {
      return Promise.resolve()
    }
  }
  return FakeCtx as unknown as typeof AudioContext
}

describe('playDeathKnell properties', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  // Feature: tombstones-page, Property 13: Playing the death knell never throws regardless of audio availability
  // **Validates: Requirements 2.4, 2.5**
  it('never throws regardless of audio availability', () => {
    fc.assert(
      fc.property(
        fc.constantFrom<FailurePoint>(
          'ctorUndefined',
          'ctorThrows',
          'createOscillatorThrows',
          'createGainThrows',
          'startThrows',
          'succeeds',
        ),
        (point) => {
          expect(() => playDeathKnell(makeCtor(point))).not.toThrow()
          // Run the delayed close without error.
          expect(() => vi.runAllTimers()).not.toThrow()
        },
      ),
      { numRuns: 100 },
    )
  })
})
