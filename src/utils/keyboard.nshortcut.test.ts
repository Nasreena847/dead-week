// @vitest-environment jsdom
import { describe, it, expect } from 'vitest';
import fc from 'fast-check';
import { shouldOpenOnN } from './keyboard';

// Feature: product-redesign-grave-ledger, Property 4: N shortcut predicate
// **Validates: Requirements 6.5, 6.6**

type Kind = 'none' | 'button' | 'div' | 'input' | 'textarea' | 'select' | 'editable';

function makeActive(kind: Kind): Element | null {
  switch (kind) {
    case 'none':
      return null;
    case 'editable': {
      const el = document.createElement('div');
      el.setAttribute('contenteditable', 'true');
      return el;
    }
    default:
      return document.createElement(kind);
  }
}

const textEntry: Kind[] = ['input', 'textarea', 'select', 'editable'];

describe('Property 4: N shortcut predicate', () => {
  it('returns true iff key is n/N, no Ctrl/Alt/Meta, modal closed, and active element is not text entry', () => {
    fc.assert(
      fc.property(
        fc.oneof(fc.constantFrom('n', 'N', 'a', 'Enter', 'Tab', ' ', 'Escape'), fc.string({ maxLength: 2 })),
        fc.boolean(),
        fc.boolean(),
        fc.boolean(),
        fc.boolean(),
        fc.constantFrom<Kind>('none', 'button', 'div', 'input', 'textarea', 'select', 'editable'),
        (key, ctrlKey, altKey, metaKey, modalOpen, kind) => {
          const expected =
            (key === 'n' || key === 'N') &&
            !ctrlKey &&
            !altKey &&
            !metaKey &&
            !modalOpen &&
            !textEntry.includes(kind);
          expect(shouldOpenOnN({ key, ctrlKey, altKey, metaKey }, makeActive(kind), modalOpen)).toBe(expected);
        },
      ),
      { numRuns: 200 },
    );
  });
});
