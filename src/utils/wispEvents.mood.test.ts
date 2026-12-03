// Feature: product-redesign-grave-ledger, Property 11: Wisp mood threshold
import { describe, it } from 'vitest';
import fc from 'fast-check';
import { moodFor } from './wispEvents';

describe('moodFor threshold', () => {
  // **Validates: Requirements 10.4, 10.5**
  it('is worried iff level > 75, otherwise calm or neutral', () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 100 }), level => {
        const mood = moodFor(level);
        if (level > 75) return mood === 'worried';
        return mood === 'calm' || mood === 'neutral';
      }),
      { numRuns: 200 },
    );
  });
});
