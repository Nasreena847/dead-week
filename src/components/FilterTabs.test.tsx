import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { FilterTabs } from './FilterTabs';
import type { FilterId } from '../utils/tombstoneFilter';

afterEach(cleanup);

const counts: Record<FilterId, number> = { all: 7, imminent: 2, cursed: 4, exorcised: 1 };
const ORDER: FilterId[] = ['all', 'imminent', 'cursed', 'exorcised'];

function setup(active: FilterId = 'all') {
  const onChange = vi.fn();
  const user = userEvent.setup();
  render(<FilterTabs counts={counts} active={active} onChange={onChange} />);
  return { onChange, user, tabs: screen.getAllByRole('tab') };
}

describe('FilterTabs', () => {
  it('renders a tablist with four tabs showing counts in parentheses', () => {
    const { tabs } = setup();
    expect(screen.getByRole('tablist')).toBeTruthy();
    expect(tabs.map(t => t.textContent)).toEqual([
      'All Epitaphs (7)',
      'Imminent Peril (2)',
      'Cursed Rites (4)',
      'Exorcised (1)',
    ]);
  });

  it('marks only the active tab as selected', () => {
    const { tabs } = setup('cursed');
    expect(tabs.map(t => t.getAttribute('aria-selected'))).toEqual(['false', 'false', 'true', 'false']);
  });

  it('shows the sort label', () => {
    setup();
    expect(screen.getByText('Sorted by Death Date Proximity')).toBeTruthy();
  });

  it('calls onChange with the clicked tab id', async () => {
    const { onChange, user, tabs } = setup();
    await user.click(tabs[2]);
    expect(onChange).toHaveBeenCalledWith('cursed');
  });

  it('ArrowRight moves to the next tab and wraps from last to first', async () => {
    const { onChange, user, tabs } = setup('all');
    tabs[0].focus();
    await user.keyboard('{ArrowRight}');
    expect(onChange).toHaveBeenLastCalledWith('imminent');
    expect(document.activeElement).toBe(tabs[1]);

    tabs[3].focus();
    await user.keyboard('{ArrowRight}');
    expect(onChange).toHaveBeenLastCalledWith('all');
    expect(document.activeElement).toBe(tabs[0]);
  });

  it('ArrowLeft moves to the previous tab and wraps from first to last', async () => {
    const { onChange, user, tabs } = setup('all');
    tabs[2].focus();
    await user.keyboard('{ArrowLeft}');
    expect(onChange).toHaveBeenLastCalledWith('imminent');

    tabs[0].focus();
    await user.keyboard('{ArrowLeft}');
    expect(onChange).toHaveBeenLastCalledWith('exorcised');
    expect(document.activeElement).toBe(tabs[3]);
  });

  it('Home and End jump to the first and last tab', async () => {
    const { onChange, user, tabs } = setup('cursed');
    tabs[2].focus();
    await user.keyboard('{End}');
    expect(onChange).toHaveBeenLastCalledWith(ORDER[3]);
    expect(document.activeElement).toBe(tabs[3]);

    await user.keyboard('{Home}');
    expect(onChange).toHaveBeenLastCalledWith(ORDER[0]);
    expect(document.activeElement).toBe(tabs[0]);
  });
});
