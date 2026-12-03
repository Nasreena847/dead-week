import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { demoProfile } from './demoProfile';

describe('demoProfile properties', () => {
  // Feature: tombstones-page, Property 8: demoProfile is a deterministic, range-bound function of the name
  // **Validates: Requirements 6.1, 6.2, 6.3, 6.4**
  it('is deterministic and range-bound for any name', () => {
    fc.assert(
      fc.property(fc.string({ unit: 'binary' }), (name) => {
        const a = demoProfile(name);
        const b = demoProfile(name);
        expect(a).toEqual(b);
        expect(Number.isInteger(a.hue)).toBe(true);
        expect(a.hue).toBeGreaterThanOrEqual(0);
        expect(a.hue).toBeLessThanOrEqual(359);
        for (const n of [a.flashcardCount, a.noteCount]) {
          expect(Number.isInteger(n)).toBe(true);
          expect(n).toBeGreaterThanOrEqual(1);
          expect(n).toBeLessThanOrEqual(99);
        }
        expect(typeof a.professor).toBe('string');
        expect(a.professor.length).toBeGreaterThan(0);
        expect(typeof a.courseCode).toBe('string');
        expect(a.courseCode.length).toBeGreaterThan(0);
      }),
      { numRuns: 200 },
    );
  });
});
