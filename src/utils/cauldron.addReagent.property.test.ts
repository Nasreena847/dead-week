import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { addReagentToSlots, type RuneSlotValue } from './cauldron';

const reagentId = fc.string({ minLength: 1, maxLength: 12 });
const slotValue = fc.option(reagentId, { nil: null });
const slots3 = fc.array(slotValue, { minLength: 3, maxLength: 3 });

describe('addReagentToSlots properties', () => {
  // Feature: cauldron-page, Property 10: Adding a reagent fills the lowest-index empty slot and leaves others untouched
  // **Validates: Requirements 10.2**
  it('fills the lowest-index empty slot and leaves others untouched', () => {
    fc.assert(
      fc.property(slots3, reagentId, (slots, id) => {
        const snapshot: RuneSlotValue[] = [...slots];
        const result = addReagentToSlots(slots, id);

        // Input is not mutated.
        expect(slots).toEqual(snapshot);

        const empty = snapshot.indexOf(null);
        if (empty === -1) {
          // Full: content unchanged.
          expect(result).toEqual(snapshot);
        } else {
          expect(result).toHaveLength(3);
          result.forEach((value, i) => {
            expect(value).toBe(i === empty ? id : snapshot[i]);
          });
        }
      }),
      { numRuns: 100 },
    );
  });
});
