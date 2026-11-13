import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { introDelayMs, INTRO_CARD_MS } from './introDelay';

describe('introDelayMs', () => {
  // Feature: wisp-mascot-polish, Property 9: Intro finishes within three seconds
  // **Validates: Requirements 13.2, 13.3**
  it('Property 9: Intro finishes within three seconds', () => {
    fc.assert(
      fc.property(fc.nat(), fc.nat(), (a, b) => {
        const [lo, hi] = a <= b ? [a, b] : [b, a];
        expect(introDelayMs(lo) + INTRO_CARD_MS).toBeLessThanOrEqual(3000);
        expect(introDelayMs(hi) + INTRO_CARD_MS).toBeLessThanOrEqual(3000);
        expect(introDelayMs(lo)).toBeLessThanOrEqual(introDelayMs(hi));
      }),
      { numRuns: 100 }
    );
  });
});
