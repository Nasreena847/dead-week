import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { addChip, removeChipAt } from './draftChips';

// Feature: product-redesign-grave-ledger, Property 6: Chip add and remove
// **Validates: Requirements 7.2, 7.3, 7.6**

// Existing chips are already-trimmed, non-empty names (as stored by the modal).
const chipArb = fc
  .string({ minLength: 1, maxLength: 20 })
  .map((s) => s.trim())
  .filter((s) => s.length > 0);
const chipsArb = fc.array(chipArb, { maxLength: 8 });

// Free text: arbitrary strings, plus padded and over-length variants.
const textArb = fc.oneof(
  fc.string({ maxLength: 30 }),
  fc.string({ minLength: 95, maxLength: 110 }),
  fc.tuple(fc.string({ maxLength: 5 }), chipArb, fc.string({ maxLength: 5 })).map(
    ([a, b, c]) => `${a.replace(/\S/g, ' ')}${b}${c.replace(/\S/g, ' ')}`,
  ),
);

describe('Property 6: Chip add and remove', () => {
  it('addChip rejects invalid text, otherwise appends exactly the trimmed text', () => {
    fc.assert(
      fc.property(chipsArb, textArb, (chips, text) => {
        const before = [...chips];
        const trimmed = text.trim();
        const invalid =
          trimmed.length === 0 ||
          trimmed.length > 100 ||
          chips.some((c) => c.toLowerCase() === trimmed.toLowerCase());
        const result = addChip(chips, text);
        expect(chips).toEqual(before); // input not mutated
        if (invalid) {
          expect(result).toBeNull();
        } else {
          expect(result).toEqual([...before, trimmed]);
        }
      }),
      { numRuns: 200 },
    );
  });

  it('addChip rejects case-variant duplicates of an existing chip', () => {
    fc.assert(
      fc.property(chipsArb.filter((c) => c.length > 0), fc.nat(), (chips, n) => {
        const existing = chips[n % chips.length];
        expect(addChip(chips, `  ${existing.toUpperCase()} `)).toBeNull();
        expect(addChip(chips, existing.toLowerCase())).toBeNull();
      }),
      { numRuns: 100 },
    );
  });

  it('removeChipAt removes only the element at a valid index, preserving order', () => {
    fc.assert(
      fc.property(
        chipsArb.filter((c) => c.length > 0),
        fc.nat(),
        (chips, n) => {
          const index = n % chips.length;
          const result = removeChipAt(chips, index);
          expect(result).toHaveLength(chips.length - 1);
          expect(result).toEqual([...chips.slice(0, index), ...chips.slice(index + 1)]);
        },
      ),
      { numRuns: 100 },
    );
  });
});
