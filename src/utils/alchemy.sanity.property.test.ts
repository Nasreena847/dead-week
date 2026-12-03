import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { sanityFor } from './alchemy';

// Feature: witching-hour-page, Property 18: Sanity badge is total and bounded
// **Validates: Requirements 7.6**
const RANK: Record<string, number> = {
  'STABLE SANCTUARY': 0,
  'FRAYING MIND': 1,
  'BREAKDOWN IMMINENT': 2,
};

const study = fc.double({ min: 0, max: 14, noNaN: true });
const sleep = fc.double({ min: 3, max: 10, noNaN: true });

describe('Property 18: Sanity badge is total and bounded', () => {
  it('returns exactly one of the three badges', () => {
    fc.assert(
      fc.property(study, sleep, (st, sl) => {
        expect(Object.keys(RANK)).toContain(sanityFor(st, sl));
      }),
      { numRuns: 100 },
    );
  });

  it('never improves when sleep decreases or study increases', () => {
    fc.assert(
      fc.property(study, sleep, study, sleep, (s1, z1, s2, z2) => {
        const studyHi = Math.max(s1, s2);
        const studyLo = Math.min(s1, s2);
        const sleepHi = Math.max(z1, z2);
        const sleepLo = Math.min(z1, z2);
        const better = RANK[sanityFor(studyLo, sleepHi)];
        const worse = RANK[sanityFor(studyHi, sleepLo)];
        expect(worse).toBeGreaterThanOrEqual(better);
      }),
      { numRuns: 100 },
    );
  });
});
