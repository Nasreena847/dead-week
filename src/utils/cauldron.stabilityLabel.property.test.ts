import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { stabilityLabel, stabilityBadgeText, sceneCaption } from './cauldron';

// Feature: cauldron-page, Property 5: Stability label bands partition [0, 100] with no gaps or overlaps
// **Validates: Requirements 7.4, 7.5, 8.10**

const LABELS = ['UNSTABLE', 'STABLE', 'OPTIMAL', 'BOILING OVER'];

function expectedLabel(s: number): string {
  if (s <= 39) return 'UNSTABLE';
  if (s <= 69) return 'STABLE';
  if (s <= 85) return 'OPTIMAL';
  return 'BOILING OVER';
}

describe('Property 5: stability label bands', () => {
  it('returns exactly one label per integer in the correct band', () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 100 }), (s) => {
        const label = stabilityLabel(s);
        expect(LABELS.filter((l) => l === label)).toHaveLength(1);
        expect(label).toBe(expectedLabel(s));
      }),
      { numRuns: 200 },
    );
  });

  it('bands partition [0, 100] with no gaps or overlaps', () => {
    const counts: Record<string, number> = {};
    for (let s = 0; s <= 100; s++) {
      const label = stabilityLabel(s);
      counts[label] = (counts[label] ?? 0) + 1;
    }
    expect(counts).toEqual({ UNSTABLE: 40, STABLE: 30, OPTIMAL: 16, 'BOILING OVER': 15 });
  });

  it('badge text contains the percent and the label word', () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 100 }), (s) => {
        const text = stabilityBadgeText(s);
        expect(text).toContain(`${s}%`);
        expect(text.toLowerCase()).toContain(stabilityLabel(s).toLowerCase());
      }),
      { numRuns: 200 },
    );
  });

  it('scene caption contains "heat <n>%"', () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 100 }), (s) => {
        expect(sceneCaption(s)).toContain(`heat ${s}%`);
      }),
      { numRuns: 200 },
    );
  });
});
