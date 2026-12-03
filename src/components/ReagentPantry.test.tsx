import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { ReagentPantry } from './ReagentPantry';
import { REAGENTS } from '../utils/reagents';
import type { RuneSlotValue } from '../utils/cauldron';

afterEach(cleanup);

function stock(entries: Record<string, number>): Map<string, number> {
  return new Map(Object.entries(entries));
}

function renderPantry(
  stockById: Map<string, number>,
  slots: RuneSlotValue[] = [null, null, null],
  onAdd = vi.fn(),
) {
  render(<ReagentPantry reagents={REAGENTS} stockById={stockById} slots={slots} onAdd={onAdd} />);
  return onAdd;
}

const addButton = (name: string) =>
  screen.getByRole('button', { name: `Add ${name} to cauldron` }) as HTMLButtonElement;

describe('ReagentPantry', () => {
  it('renders six cards with names and effects', () => {
    renderPantry(stock({}));
    expect(REAGENTS).toHaveLength(6);
    for (const r of REAGENTS) {
      expect(screen.getByText(r.name)).toBeTruthy();
      expect(screen.getByText(r.effect)).toBeTruthy();
    }
    expect(document.querySelectorAll('.reagent-card')).toHaveLength(6);
  });

  it('shows the available count excluding units placed in slots', () => {
    renderPantry(stock({ eyeOfNewt: 2, coldBrew: 1 }), ['eyeOfNewt', null, null]);
    expect(screen.getByText('2 Available')).toBeTruthy();
  });

  it('calls onAdd with the reagent id when the add button is clicked', () => {
    const onAdd = renderPantry(stock({ eyeOfNewt: 2 }));
    fireEvent.click(addButton('Eye of Newt'));
    expect(onAdd).toHaveBeenCalledTimes(1);
    expect(onAdd).toHaveBeenCalledWith('eyeOfNewt');
  });

  it('disables out-of-stock reagents and shows the reason linked by aria-describedby', () => {
    const onAdd = renderPantry(stock({ eyeOfNewt: 2 }));
    const btn = addButton('Cold Brew Crypt');
    expect(btn.disabled).toBe(true);
    const reason = document.getElementById(btn.getAttribute('aria-describedby') ?? '');
    expect(reason?.textContent).toBe('Out of stock');
    fireEvent.click(btn);
    expect(onAdd).not.toHaveBeenCalled();
  });

  it('disables every add button with a slots-full reason when all slots are filled', () => {
    renderPantry(stock({ eyeOfNewt: 5, coldBrew: 5 }), ['eyeOfNewt', 'coldBrew', 'eyeOfNewt']);
    const btn = addButton('Eye of Newt');
    expect(btn.disabled).toBe(true);
    const reason = document.getElementById(btn.getAttribute('aria-describedby') ?? '');
    expect(reason?.textContent).toBe('All 3 rune slots are filled');
    expect(screen.getAllByText('All 3 rune slots are filled').length).toBeGreaterThan(0);
  });

  it('has no aria-describedby and is enabled when a reagent can be added', () => {
    renderPantry(stock({ eyeOfNewt: 1 }));
    const btn = addButton('Eye of Newt');
    expect(btn.disabled).toBe(false);
    expect(btn.hasAttribute('aria-describedby')).toBe(false);
  });
});
