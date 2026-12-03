import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import BrewActionBar from './BrewActionBar';

afterEach(cleanup);

function setup(filledCount: number, stability: number) {
  const onBrew = vi.fn();
  const onReturn = vi.fn();
  render(
    <BrewActionBar filledCount={filledCount} stability={stability} onBrew={onBrew} onReturn={onReturn} />,
  );
  const brew = screen.getByRole('button', { name: /Brew Potion/ }) as HTMLButtonElement;
  return { onBrew, onReturn, brew };
}

describe('BrewActionBar', () => {
  it('shows the label and buff text', () => {
    setup(3, 60);
    expect(screen.getByText('CURRENT ALCHEMICAL ENCHANTMENT')).toBeTruthy();
    expect(screen.getByText(/Active Buff:/)).toBeTruthy();
  });

  it('enables brew and calls onBrew when 3 slots filled and stability in range', async () => {
    const { brew, onBrew } = setup(3, 60);
    expect(brew.disabled).toBe(false);
    expect(brew.getAttribute('aria-describedby')).toBeNull();
    await userEvent.click(brew);
    expect(onBrew).toHaveBeenCalledTimes(1);
  });

  it.each([
    [2, 60, 'Fill all 3 rune slots to brew'],
    [3, 39, 'Brew is too unstable. Stir the broth'],
    [3, 86, 'Brew is boiling over. Let it cool'],
  ])('disables brew with reason (%i, %i)', async (filled, stability, reason) => {
    const { brew, onBrew } = setup(filled, stability);
    expect(brew.disabled).toBe(true);
    const el = screen.getByText(reason);
    expect(el.id).toBeTruthy();
    expect(brew.getAttribute('aria-describedby')).toBe(el.id);
    await userEvent.click(brew);
    expect(onBrew).not.toHaveBeenCalled();
  });

  it.each([40, 85])('is enabled at boundary stability %i', (stability) => {
    const { brew } = setup(3, stability);
    expect(brew.disabled).toBe(false);
  });

  it('calls onReturn from the return button', async () => {
    const { onReturn } = setup(0, 0);
    await userEvent.click(screen.getByRole('button', { name: 'Drink & Return to Crypt' }));
    expect(onReturn).toHaveBeenCalledTimes(1);
  });
});
