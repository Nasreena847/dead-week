import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import type { Subject } from '../types';
import { doomPercent } from './doomState';
import { filterCounts, filterSubjects, type FilterId } from './tombstoneFilter';

const IDS: FilterId[] = ['all', 'imminent', 'cursed', 'exorcised'];

// curseLevel deliberately includes out-of-range and non-integer values
const curseArb = fc.oneof(
  fc.integer({ min: -50, max: 150 }),
  fc.double({ min: -50, max: 150, noNaN: true }),
);

const subjectsArb = fc
  .array(curseArb, { maxLength: 30 })
  .map((levels): Subject[] =>
    levels.map((curseLevel, i) => ({
      id: `s${i}`,
      name: `Subject ${i}`,
      examDate: '2025-10-31',
      topics: [],
      curseLevel,
    })),
  );

describe('tombstoneFilter properties', () => {
  // Feature: tombstones-page, Property 5: Filter counts and filterSubjects agree and partition the subject list
  // **Validates: Requirements 4.1, 4.2, 4.3**
  it('Property 5: Filter counts and filterSubjects agree and partition the subject list', () => {
    fc.assert(
      fc.property(subjectsArb, subjects => {
        const snapshot = JSON.stringify(subjects);
        const counts = filterCounts(subjects);

        for (const id of IDS) {
          expect(filterSubjects(subjects, id).length).toBe(counts[id]);
        }

        for (const s of filterSubjects(subjects, 'imminent')) {
          expect(doomPercent(s.curseLevel)).toBeGreaterThanOrEqual(80);
        }
        for (const s of filterSubjects(subjects, 'cursed')) {
          const p = doomPercent(s.curseLevel);
          expect(p).toBeGreaterThanOrEqual(1);
          expect(p).toBeLessThanOrEqual(79);
        }
        for (const s of filterSubjects(subjects, 'exorcised')) {
          expect(doomPercent(s.curseLevel)).toBe(0);
        }

        // Each subject is in exactly one bucket; union equals 'all' with no duplicates
        const bucketIds = (['imminent', 'cursed', 'exorcised'] as const).flatMap(id =>
          filterSubjects(subjects, id).map(s => s.id),
        );
        expect(new Set(bucketIds).size).toBe(bucketIds.length);
        expect([...bucketIds].sort()).toEqual(
          filterSubjects(subjects, 'all').map(s => s.id).sort(),
        );
        expect(counts.imminent + counts.cursed + counts.exorcised).toBe(counts.all);

        // Input not mutated
        expect(JSON.stringify(subjects)).toBe(snapshot);
      }),
      { numRuns: 100 },
    );
  });
});
