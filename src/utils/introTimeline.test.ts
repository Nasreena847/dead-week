import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { INTRO_PHASES, INTRO_TOTAL_MS, introPhaseAt } from './introTimeline';

const ORDER = ['rise', 'open', 'write', 'wave', 'fade', 'done'];
const rank = (t: number) => ORDER.indexOf(introPhaseAt(t));
const durationOf = (name: string) => INTRO_PHASES.find((p) => p.phase === name)!.ms;

// Feature: product-redesign-grave-ledger, Property 1: Intro phase progression
// **Validates: Requirements 2.3, 2.5, 2.6, 2.7**
describe('Property 1: Intro phase progression', () => {
  it('never moves to an earlier phase as time increases', () => {
    fc.assert(
      fc.property(
        fc.double({ min: 0, max: 20000, noNaN: true }),
        fc.double({ min: 0, max: 20000, noNaN: true }),
        (a, b) => {
          const [lo, hi] = a <= b ? [a, b] : [b, a];
          expect(rank(lo)).toBeLessThanOrEqual(rank(hi));
        },
      ),
      { numRuns: 200 },
    );
  });

  it("returns 'done' for every t >= INTRO_TOTAL_MS", () => {
    fc.assert(
      fc.property(fc.double({ min: INTRO_TOTAL_MS, max: 1e7, noNaN: true }), (t) => {
        expect(introPhaseAt(t)).toBe('done');
      }),
      { numRuns: 100 },
    );
  });

  it('keeps total and phase durations within allowed ranges', () => {
    expect(INTRO_TOTAL_MS).toBeGreaterThanOrEqual(5000);
    expect(INTRO_TOTAL_MS).toBeLessThanOrEqual(7000);
    expect(durationOf('open')).toBeGreaterThanOrEqual(800);
    expect(durationOf('open')).toBeLessThanOrEqual(1500);
    expect(durationOf('wave')).toBeGreaterThanOrEqual(800);
    expect(durationOf('wave')).toBeLessThanOrEqual(1500);
    expect(durationOf('fade')).toBeGreaterThanOrEqual(500);
    expect(durationOf('fade')).toBeLessThanOrEqual(1000);
  });
});
