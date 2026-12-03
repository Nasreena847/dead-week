import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { examOrdinalLabels, finalExecIndex } from './examOrdinal';

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];

// Feature: witching-hour-page, Property 5: Exam ordinal labels are assigned in ascending date order
describe('examOrdinal property', () => {
  it('labels are n distinct "EXAM <roman>" in order; final exec index is n-1 when n >= 2 else -1', () => {
    // **Validates: Requirements 4.6, 4.8**
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 7 }), (n) => {
        const labels = examOrdinalLabels(n);
        expect(labels).toHaveLength(n);
        expect(labels).toEqual(ROMAN.slice(0, n).map((r) => `EXAM ${r}`));
        expect(new Set(labels).size).toBe(n);
        expect(finalExecIndex(n)).toBe(n >= 2 ? n - 1 : -1);
      }),
      { numRuns: 100 },
    );
  });
});
