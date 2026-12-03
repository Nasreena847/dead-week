import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { purgeSlots, canPurge, type RuneSlotValue } from './cauldron';

// Feature: cauldron-page, Property 11: Purge empties every slot and is idempotent
// **Validates: Requirements 10.3, 10.6**

const slotsArb = fc.array(
  fc.oneof(fc.constant<RuneSlotValue>(null), fc.string({ minLength: 1 })),
  { maxLength: 8 },
);

describe('Property 11: Purge empties every slot and is idempotent', () => {
  it('purgeSlots returns all-null of same length, is idempotent, and does not mutate input', () => {
    fc.assert(
      fc.property(slotsArb, (slots) => {
        const snapshot = [...slots];
        const purged = purgeSlots(slots);
        expect(purged).toHaveLength(slots.length);
        expect(purged.every((s) => s === null)).toBe(true);
        expect(purgeSlots(purged)).toEqual(purged);
        expect(slots).toEqual(snapshot);
      }),
      { numRuns: 100 },
    );
  });

  it('canPurge is true iff any slot is non-null', () => {
    fc.assert(
      fc.property(slotsArb, (slots) => {
        expect(canPurge(slots)).toBe(slots.some((s) => s !== null));
        expect(canPurge(purgeSlots(slots))).toBe(false);
      }),
      { numRuns: 100 },
    );
  });
});
