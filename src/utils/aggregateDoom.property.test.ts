import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { aggregateDoom } from './aggregateDoom';
import { doomPercent } from './doomState';
import type { Subject } from '../types';

// Curse levels deliberately include out-of-range values (negative and above 100)
const subjectsArb = fc
  .array(fc.integer({ min: -500, max: 500 }), { maxLength: 30 })
  .map((levels): Subject[] =>
    levels.map((curseLevel, i) => ({
      id: `s${i}`,
      name: `Subject ${i}`,
      examDate: '2030-01-01',
      topics: [],
      curseLevel,
    })),
  );

describe('aggregateDoom properties', () => {
  // Feature: tombstones-page, Property 3: Aggregate doom is the mean of clamped doom percents
  // **Validates: Requirements 3.1, 3.11**
  it('equals the rounded mean of clamped doom percents', () => {
    fc.assert(
      fc.property(subjectsArb, (subjects) => {
        const result = aggregateDoom(subjects);
        if (subjects.length === 0) {
          expect(result).toBe(0);
          return;
        }
        const clamped = subjects.map((s) => Math.min(100, Math.max(0, s.curseLevel)));
        const mean = clamped.reduce((a, b) => a + b, 0) / clamped.length;
        expect(result).toBe(Math.round(mean));
        expect(result).toBe(
          Math.round(subjects.reduce((a, s) => a + doomPercent(s.curseLevel), 0) / subjects.length),
        );
        expect(result).toBeGreaterThanOrEqual(0);
        expect(result).toBeLessThanOrEqual(100);
      }),
      { numRuns: 200 },
    );
  });

  it('returns 0 for the empty list', () => {
    expect(aggregateDoom([])).toBe(0);
  });
});
