import { describe, it, expect, afterEach } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import fc from 'fast-check';
import FormulaPanel from './FormulaPanel';
import { FORMULAS } from '../utils/formulas';

afterEach(cleanup);

describe('FormulaPanel property', () => {
  // Feature: cauldron-page, Property 14: Selecting a Formula renders only that Formula's own content
  // **Validates: Requirements 11.3, 11.4**
  it('renders only the active formula content', () => {
    fc.assert(
      fc.property(fc.constantFrom(...FORMULAS.map((f) => f.id)), (id) => {
        const { container, unmount } = render(
          <FormulaPanel activeFormulaId={id} onSelect={() => {}} />,
        );
        const active = FORMULAS.find((f) => f.id === id)!;
        const card = container.querySelector('[role="tabpanel"]')!;
        const text = card.textContent ?? '';

        expect(text).toContain(active.name);
        expect(text).toContain(`Rank ${active.rank}`);
        expect(text).toContain(active.description);
        expect(text).toContain(active.optimalLine);

        for (const other of FORMULAS.filter((f) => f.id !== id)) {
          expect(text).not.toContain(other.name);
          expect(text).not.toContain(other.description);
          expect(text).not.toContain(other.optimalLine);
          expect(container.textContent).not.toContain(other.name);
        }
        unmount();
        cleanup();
      }),
      { numRuns: 100 },
    );
  }, 30000);
});
