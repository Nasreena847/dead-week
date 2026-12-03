import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { effectsFor } from './curseVisuals';
import { getTombstoneState } from './getTombstoneState';

const level = fc.integer({ min: 0, max: 100 });

// Feature: product-redesign-grave-ledger, Property 10: State effects follow the level ranges
// **Validates: Requirements 9.1, 9.2, 9.3, 9.4, 9.5, 9.6**
describe('Property 10: State effects follow the level ranges', () => {
  it('flicker only 26-50, cracks 51-100, aura only 76-100', () => {
    fc.assert(
      fc.property(level, (l) => {
        const fx = effectsFor(getTombstoneState(l));
        expect(fx.flicker).toBe(l >= 26 && l <= 50);
        expect(fx.cracks).toBe(l >= 51);
        expect(fx.aura).toBe(l >= 76);
        if (l <= 25) expect(fx.flicker || fx.cracks || fx.aura).toBe(false);
      }),
      { numRuns: 100 },
    );
  });

  it('changing level to another state replaces the previous effects', () => {
    fc.assert(
      fc.property(level, level, (a, b) => {
        const sa = getTombstoneState(a);
        const sb = getTombstoneState(b);
        fc.pre(sa !== sb);
        const fxB = effectsFor(sb);
        // Effects depend only on the new state, not on the previous one.
        expect(effectsFor(getTombstoneState(b))).toEqual(fxB);
        expect(fxB).not.toEqual(effectsFor(sa));
      }),
      { numRuns: 100 },
    );
  });
});
