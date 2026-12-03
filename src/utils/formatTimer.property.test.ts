import { describe, it, expect } from 'vitest'
import fc from 'fast-check'
import { formatTimer } from './formatTimer'

// Feature: cauldron-page, Property 3: Timer formatting round-trips
describe('formatTimer properties', () => {
  /** **Validates: Requirements 3.1** */
  it('round-trips integer seconds 0..5999 through MM:SS', () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 5999 }), (n) => {
        const out = formatTimer(n)
        expect(out).toMatch(/^\d{2}:\d{2}$/)
        const [mm, ss] = out.split(':').map(Number)
        expect(ss).toBeLessThan(60)
        expect(mm * 60 + ss).toBe(n)
      }),
      { numRuns: 100 },
    )
  })

  /** **Validates: Requirements 3.1** */
  it('returns "00:00" for negative or non-finite input', () => {
    const bad = fc.oneof(
      fc.integer({ min: -100000, max: -1 }),
      fc.double({ max: -Number.MIN_VALUE, noNaN: true }),
      fc.constantFrom(NaN, Infinity, -Infinity),
    )
    fc.assert(
      fc.property(bad, (n) => {
        expect(formatTimer(n)).toBe('00:00')
      }),
      { numRuns: 100 },
    )
  })
})
