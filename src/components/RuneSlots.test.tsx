import { afterEach, describe, it, expect, vi } from 'vitest';
import { cleanup, render, screen, fireEvent } from '@testing-library/react';
import { RuneSlots } from './RuneSlots';
import { REAGENTS } from '../utils/reagents';

const byId = new Map(REAGENTS.map((r) => [r.id, r]));
const [a, b] = REAGENTS;

function setup(slots: (string | null)[]) {
  const onRemove = vi.fn();
  const onPurge = vi.fn();
  render(<RuneSlots slots={slots} reagentsById={byId} onRemove={onRemove} onPurge={onPurge} />);
  return { onRemove, onPurge };
}

afterEach(cleanup);

describe('RuneSlots', () => {
  it('renders heading and the three rune labels', () => {
    setup([null, null, null]);
    expect(screen.getByText('SELECTED REAGENT VESSELS')).toBeTruthy();
    for (const l of ['Rune I', 'Rune II', 'Rune III']) expect(screen.getByText(l)).toBeTruthy();
  });

  it('shows Empty for empty slots and the reagent name for filled ones', () => {
    setup([a.id, null, b.id]);
    expect(screen.getAllByText('Empty')).toHaveLength(1);
    expect(screen.getByText(a.name)).toBeTruthy();
    expect(screen.getByText(b.name)).toBeTruthy();
  });

  it('remove button calls onRemove with the slot index', () => {
    const { onRemove } = setup([a.id, null, b.id]);
    fireEvent.click(screen.getByRole('button', { name: `Remove ${b.name} from Rune III` }));
    expect(onRemove).toHaveBeenCalledWith(2);
    expect(screen.queryByRole('button', { name: `Remove ${a.name} from Rune II` })).toBeNull();
  });

  it('disables Purge Slots when all slots are empty', () => {
    const { onPurge } = setup([null, null, null]);
    const btn = screen.getByRole('button', { name: 'Purge Slots' }) as HTMLButtonElement;
    expect(btn.disabled).toBe(true);
    fireEvent.click(btn);
    expect(onPurge).not.toHaveBeenCalled();
  });

  it('enables Purge Slots and calls onPurge when a slot is filled', () => {
    const { onPurge } = setup([null, a.id, null]);
    const btn = screen.getByRole('button', { name: 'Purge Slots' }) as HTMLButtonElement;
    expect(btn.disabled).toBe(false);
    fireEvent.click(btn);
    expect(onPurge).toHaveBeenCalledTimes(1);
  });
});
