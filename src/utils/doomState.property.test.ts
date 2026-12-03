import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { doomStateFor, type DoomState } from './doomState';

const ALL_STATES: DoomState[] = ['haunted', 'restless', 'grim-hazard', 'critical'];

// Expected state computed independently from the implementation.
function expectedState(p: number): DoomState {
  if (p < 50) return 'haunted';
  if (p <= 69) return 'restless';
  if (p <= 84) return 'grim-hazard';
  return 'critical';
}

describe('doomStateFor properties', () => {
  // Feature: tombstones-page, Property 2: Doom state thresholds partition doom percent
  // **Validates: Requirements 5.3**
  it('returns exactly one correct state for every integer 0..100', () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 100 }), (p) => {
        const state = doomStateFor(p);
        expect(ALL_STATES.filter((s) => s === state)).toHaveLength(1);
        expect(state).toBe(expectedState(p));
      }),
      { numRuns: 101 },
    );
  });
});
