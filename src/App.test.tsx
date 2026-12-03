import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App';
import { STORAGE_KEY, type Subject } from './types';
import { GRIMOIRE_STORAGE_KEY } from './utils/gameStore';

// Integration tests: Intro -> shell, N shortcut, topic toggle -> game state, storage isolation.

const SEEDED: Subject[] = [
  {
    id: 'subj-1',
    name: 'Necromancy 101',
    examDate: '2099-10-31',
    topics: [
      { id: 't-1', name: 'Raising the dead', studied: false },
      { id: 't-2', name: 'Bone binding', studied: false },
    ],
    curseLevel: 100,
  },
];

function seedSubjects(): string {
  const raw = JSON.stringify(SEEDED);
  localStorage.setItem(STORAGE_KEY, raw);
  return raw;
}

async function enterShell(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole('button', { name: 'Skip' }));
}

const xpText = () => document.querySelector('.grim-topbar__xp-text')?.textContent ?? '';
const countOf = (label: string) => {
  const tile = screen.getByText(label).closest('li') as HTMLElement;
  return within(tile).getByText(/^x\d+$/).textContent;
};

beforeEach(() => {
  localStorage.clear();
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  localStorage.clear();
});

describe('App integration', () => {
  it('shows the Intro first, then the shell after Skip (Req 2.1, 2.2)', async () => {
    const user = userEvent.setup();
    render(<App />);
    expect(screen.getByRole('button', { name: 'Skip' })).toBeTruthy();
    expect(screen.queryByRole('heading', { name: 'Haunted Cauldron' })).toBeNull();

    await enterShell(user);

    expect(screen.queryByRole('button', { name: 'Skip' })).toBeNull();
    expect(screen.getByRole('heading', { name: 'Haunted Cauldron' })).toBeTruthy();
    expect(document.querySelector('.grim-topbar')).not.toBeNull();
  });

  it('switches pages from the sidebar, syncs the hash and moves focus (Req 1.2-1.9)', async () => {
    const user = userEvent.setup();
    render(<App />);
    await enterShell(user);

    await user.click(screen.getAllByRole('button', { name: 'Tombstones' })[0]);
    expect(window.location.hash).toBe('#/tombstones');
    expect(screen.queryByRole('heading', { name: 'Haunted Cauldron' })).toBeNull();
    expect(document.activeElement?.id).toBe('tombstones-page-title');

    // N still works on this page.
    await user.keyboard('n');
    expect(screen.getByRole('dialog')).toBeTruthy();
    await user.keyboard('{Escape}');

    await user.click(screen.getAllByRole('button', { name: 'Grimoire' })[0]);
    expect(window.location.hash).toBe('');
    expect(screen.getByRole('heading', { name: 'Haunted Cauldron' })).toBeTruthy();
    expect(document.activeElement?.id).toBe('hero-card-title');
  });

  it('N opens the Add Subject drawer (Req 5.12)', async () => {
    const user = userEvent.setup();
    render(<App />);
    await enterShell(user);
    expect(screen.queryByRole('dialog')).toBeNull();

    await user.keyboard('n');

    expect(screen.getByRole('dialog')).toBeTruthy();
  });

  it('toggling a topic updates XP, streak and ingredients, and persists under dead-week:grimoire (Req 10.7)', async () => {
    seedSubjects();
    const user = userEvent.setup();
    render(<App />);
    await enterShell(user);

    expect(xpText()).toMatch(/^0 \/ [\d,]+ XP$/);
    expect(countOf('Eye of Newt')).toBe('x0');

    await user.click(screen.getAllByLabelText('Mark Raising the dead as studied')[0]);

    expect(xpText()).toMatch(/^10 \/ [\d,]+ XP$/);
    expect(screen.getAllByText('1 Day Curse Streak').length).toBeGreaterThan(0);
    expect(countOf('Eye of Newt')).toBe('x1');

    const saved = JSON.parse(localStorage.getItem(GRIMOIRE_STORAGE_KEY) ?? 'null');
    expect(saved.xp).toBe(10);
    expect(saved.streak).toBe(1);
    expect(saved.ingredients.eyeOfNewt).toBe(1);
  });

  it('loads pre-seeded subjects unchanged and game state never modifies them (Req 12.11)', async () => {
    const raw = seedSubjects();
    const user = userEvent.setup();
    render(<App />);
    await enterShell(user);

    expect(screen.getAllByText('Necromancy 101').length).toBeGreaterThan(0);
    expect(localStorage.getItem(STORAGE_KEY)).toBe(raw);

    // Game-only actions: claim rite, surge, ghost light.
    const rite = screen.queryByRole('button', { name: /rite/i });
    if (rite) await user.click(rite);
    await user.click(screen.getByRole('button', { name: /ghost light/i }));

    expect(localStorage.getItem(STORAGE_KEY)).toBe(raw);
    expect(localStorage.getItem(GRIMOIRE_STORAGE_KEY)).not.toBeNull();
  });

  it('game actions never write to dead-week:subjects (Req 12.11)', async () => {
    seedSubjects();
    const user = userEvent.setup();
    render(<App />);
    await enterShell(user);

    const setItem = vi.spyOn(Storage.prototype, 'setItem');
    await user.click(screen.getByRole('button', { name: /ghost light/i }));
    const rite = screen.queryByRole('button', { name: /rite/i });
    if (rite) await user.click(rite);

    expect(setItem).toHaveBeenCalled();
    const keys = setItem.mock.calls.map((c) => c[0]);
    expect(keys).toContain(GRIMOIRE_STORAGE_KEY);
    expect(keys).not.toContain(STORAGE_KEY);
  });
});
