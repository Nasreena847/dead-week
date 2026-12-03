import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import {
  availableStock,
  canAddReagent,
  slotsUsing,
  type RuneSlotValue,
} from './cauldron';

// Small id pool so slots frequently contain the id under test.
const idArb = fc.constantFrom('a', 'b', 'c');
const slotsArb = fc.array(fc.option(idArb, { nil: null }), { minLength: 0, maxLength: 3 });
const stockArb = fc.integer({ min: 0, max: 10 });

describe('cauldron available stock', () => {
  // Feature: cauldron-page, Property 13: Available stock and add-eligibility are consistent
  // **Validates: Requirements 10.5, 10.8, 12.5, 12.7**
  it('availableStock equals max(0, total - used), never negative; canAddReagent iff free slot and stock > 0', () => {
    fc.assert(
      fc.property(stockArb, slotsArb, idArb, (total, slots: RuneSlotValue[], id) => {
        const used = slots.filter((s) => s === id).length;
        const available = availableStock(total, slots, id);

        expect(available).toBe(Math.max(0, total - used));
        expect(available).toBeGreaterThanOrEqual(0);
        expect(slotsUsing(slots, id)).toBe(used);

        const hasFree = slots.some((s) => s === null);
        expect(canAddReagent(total, slots, id)).toBe(hasFree && available > 0);
      }),
      { numRuns: 200 },
    );
  });
});
