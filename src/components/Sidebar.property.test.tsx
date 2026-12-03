import { cleanup, render, screen } from '@testing-library/react';
import fc from 'fast-check';
import { afterEach, describe, it, expect, vi } from 'vitest';
import { NAV_ITEMS, Sidebar, type SectionId } from './Sidebar';

afterEach(cleanup);

describe('Sidebar active item property', () => {
  // Feature: cauldron-page, Property 2: Exactly one active sidebar nav item
  // **Validates: Requirements 1.7**
  it('marks exactly one nav button as aria-current="page", the active one', () => {
    const ids = NAV_ITEMS.map((i) => i.id) as SectionId[];
    fc.assert(
      fc.property(fc.constantFrom(...ids), (activeSection) => {
        const { container, unmount } = render(
          <Sidebar
            level={1}
            rankTitle="Novice"
            activeSection={activeSection}
            cursedSurge={false}
            ambientSoundOn={false}
            onNavigate={vi.fn()}
            onToggleCursedSurge={vi.fn()}
            onToggleAmbientSound={vi.fn()}
          />,
        );
        const current = container.querySelectorAll('nav button[aria-current="page"]');
        const label = NAV_ITEMS.find((i) => i.id === activeSection)!.label;
        const ok = current.length === 1 && current[0].textContent === label;
        unmount();
        return ok;
      }),
      { numRuns: 100 },
    );
    expect(screen.queryAllByRole('button', { current: 'page' })).toHaveLength(0);
  }, 30000);
});
