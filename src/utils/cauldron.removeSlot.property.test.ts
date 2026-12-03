import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { removeFromSlot, type RuneSlotValue } from './cauldron';

// Feature: cauldron-page, Property 12: Removing from a slot touches only that index
// **Validates: Requirements 10.4**
describe('removeFromSlot property', () => {
  const slotValue = fc.oneof(fc.constant(null), fc.string({ minLength: 1, maxLength: 8 }));
  const slotsArb = fc.array(slotValue, { minLength: 0, maxLength: 6 });

  it('empties only index i and leaves the others unchanged', () => {
    fc.assert(
      fc.property(
        slotsArb.filter((s) => s.length > 0),
        fc.nat(),
        (slots: RuneSlotValue[], n) => {
          const i = n % slots.length;
          const snapshot = [...slots];
          const result = removeFromSlot(slots, i);
          expect(result).toHaveLength(slots.length);
          result.forEach((v, j) => {
            expect(v).toBe(j === i ? null : snapshot[j]);
          });
          expect(slots).toEqual(snapshot);
        },
      ),
      { numRuns: 100 },
    );
  });

  it('leaves slots equal to the input for out-of-range indexes, without mutating', () => {
    fc.assert(
      fc.property(
        slotsArb,
        fc.oneof(fc.integer({ min: -50, max: -1 }), fc.integer({ min: 0, max: 50 })),
        (slots: RuneSlotValue[], offset) => {
          const i = offset < 0 ? offset : slots.length + offset;
          const snapshot = [...slots];
          expect(removeFromSlot(slots, i)).toEqual(snapshot);
          expect(slots).toEqual(snapshot);
        },
      ),
      { numRuns: 100 },
    );
  });
});
