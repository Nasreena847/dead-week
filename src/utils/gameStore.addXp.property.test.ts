import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { addXp, defaultGameState } from './gameStore';

// Feature: cauldron-page, Property 19: Generic XP grants change only xp
describe('Property 19: Generic XP grants change only xp', () => {
  const baseState = fc.integer({ min: 0, max: 100000 }).map((xp) => ({
    ...defaultGameState(),
    xp,
  }));

  it('positive finite amounts change only xp (xp + amount)', () => {
    /** Validates: Requirements 13.7 */
    fc.assert(
      fc.property(
        baseState,
        fc.double({ min: 1e-6, max: 1e6, noNaN: true }),
        (state, amount) => {
          const next = addXp(state, amount);
          expect(next.xp).toBe(state.xp + amount);
          expect({ ...next, xp: 0 }).toEqual({ ...state, xp: 0 });
        },
      ),
      { numRuns: 100 },
    );
  });

  it('zero, negative, NaN or Infinity amounts return the state unchanged', () => {
    /** Validates: Requirements 13.7 */
    const invalid = fc.oneof(
      fc.constant(0),
      fc.constant(-0),
      fc.constant(NaN),
      fc.constant(Infinity),
      fc.constant(-Infinity),
      fc.double({ max: -1e-6, noNaN: true }),
    );
    fc.assert(
      fc.property(baseState, invalid, (state, amount) => {
        expect(addXp(state, amount)).toEqual(state);
      }),
      { numRuns: 100 },
    );
  });
});
