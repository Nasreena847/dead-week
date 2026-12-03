import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import CauldronPage from './CauldronPage';
import type { BrewRequest, BrewResult } from '../utils/gameStore';

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

const FULL = { eyeOfNewt: 3, coldBrew: 3, pumpkinAsh: 3 };

function setup(overrides: Partial<Parameters<typeof CauldronPage>[0]> = {}) {
  const onBrew = vi.fn<(r: BrewRequest) => BrewResult>(() => ({
    ok: true,
    state: undefined as never,
  }));
  const onReturn = vi.fn();
  const onToast = vi.fn();
  const props = {
    xp: 100,
    brewsDrunk: 2,
    ingredients: FULL,
    reducedMotion: true,
    onBrew,
    onReturn,
    onToast,
    ...overrides,
  };
  const utils = render(<CauldronPage {...props} />);
  return { ...utils, onBrew, onReturn, onToast, props };
}

const addBtn = (name: string) => screen.getByRole('button', { name: `Add ${name} to cauldron` });
const brewBtn = () => screen.getByRole('button', { name: /Brew Potion/ });

describe('CauldronPage', () => {
  it('renders a single h1 with the page title id', () => {
    const { container } = setup();
    const h1s = container.querySelectorAll('h1');
    expect(h1s).toHaveLength(1);
    expect(h1s[0].id).toBe('cauldron-page-title');
    expect(h1s[0].textContent).toBe('Haunted Cauldron');
  });

  it('starts at 74% Optimal with empty slots, caption and disabled Brew with reason', () => {
    const { container } = setup();
    expect(container.textContent).toContain('74% Optimal');
    expect(container.querySelectorAll('.rune-slots__empty')).toHaveLength(3);
    expect(container.textContent).toContain('Simmering: Needs 3 Catalyst Reagents');
    expect((brewBtn() as HTMLButtonElement).disabled).toBe(true);
    expect(container.textContent).toContain('Fill all 3 rune slots to brew');
  });

  it('adds reagents into slots, updates the caption, and purge clears them', async () => {
    const user = userEvent.setup();
    const { container } = setup();
    await user.click(addBtn('Eye of Newt'));
    expect(container.querySelectorAll('.rune-slots__filled')).toHaveLength(1);
    expect(container.textContent).toContain('Simmering: Needs 2 Catalyst Reagents');
    await user.click(addBtn('Cold Brew Crypt'));
    expect(container.textContent).toContain('Simmering: Needs 1 Catalyst Reagent');
    await user.click(screen.getByRole('button', { name: 'Purge Slots' }));
    expect(container.querySelectorAll('.rune-slots__empty')).toHaveLength(3);
    expect(container.textContent).toContain('Simmering: Needs 3 Catalyst Reagents');
  });

  it('disables add for an out-of-stock reagent', () => {
    setup({ ingredients: { ...FULL, eyeOfNewt: 0 } });
    expect((addBtn('Eye of Newt') as HTMLButtonElement).disabled).toBe(true);
    expect((addBtn('Cold Brew Crypt') as HTMLButtonElement).disabled).toBe(false);
  });

  it('enables Brew once three slots are filled', async () => {
    const user = userEvent.setup();
    setup();
    await user.click(addBtn('Eye of Newt'));
    await user.click(addBtn('Cold Brew Crypt'));
    expect((brewBtn() as HTMLButtonElement).disabled).toBe(true);
    await user.click(addBtn('Pumpkin Ember'));
    expect((brewBtn() as HTMLButtonElement).disabled).toBe(false);
  });

  it('brews: calls onBrew with the consume map and 150 XP, clears slots, toasts', async () => {
    const user = userEvent.setup();
    const { container, onBrew, onToast } = setup();
    await user.click(addBtn('Eye of Newt'));
    await user.click(addBtn('Eye of Newt'));
    await user.click(addBtn('Spider Silk Yarn'));
    await user.click(brewBtn());
    expect(onBrew).toHaveBeenCalledTimes(1);
    expect(onBrew).toHaveBeenCalledWith({ consume: { eyeOfNewt: 2 }, xpAward: 150 });
    expect(onToast).toHaveBeenCalledWith('Brewed! +150 Focus XP.');
    expect(container.querySelectorAll('.rune-slots__empty')).toHaveLength(3);
  });

  it('failed brew toasts the missing reagent and keeps the slots', async () => {
    const user = userEvent.setup();
    const { container, onToast } = setup({
      onBrew: () => ({ ok: false, state: undefined as never, missingIngredientKey: 'coldBrew' }),
    });
    await user.click(addBtn('Eye of Newt'));
    await user.click(addBtn('Cold Brew Crypt'));
    await user.click(addBtn('Pumpkin Ember'));
    await user.click(brewBtn());
    expect(onToast).toHaveBeenCalledTimes(1);
    expect(onToast.mock.calls[0][0]).toContain('Cold Brew Crypt');
    expect(container.querySelectorAll('.rune-slots__filled')).toHaveLength(3);
  });

  it('calls onReturn from the return button', async () => {
    const user = userEvent.setup();
    const { onReturn } = setup();
    await user.click(screen.getByRole('button', { name: /Drink & Return to Crypt/ }));
    expect(onReturn).toHaveBeenCalledTimes(1);
  });

  it('decays stability by 1 every 5s, stir adds 5, and the interval is cleared on unmount', () => {
    vi.useFakeTimers();
    const { container, unmount } = setup();
    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(container.textContent).toContain('73%');
    fireEvent.click(screen.getByRole('button', { name: /Stir Broth/ }));
    expect(container.textContent).toContain('78%');
    unmount();
    expect(vi.getTimerCount()).toBe(0);
  });

  it('never writes to localStorage', async () => {
    const spy = vi.spyOn(Storage.prototype, 'setItem');
    const user = userEvent.setup();
    setup();
    await user.click(addBtn('Eye of Newt'));
    await user.click(screen.getByRole('button', { name: /Stir Broth/ }));
    await user.click(screen.getByRole('button', { name: 'Purge Slots' }));
    expect(spy).not.toHaveBeenCalled();
  });
});

