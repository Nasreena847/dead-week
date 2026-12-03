import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App';
import { STORAGE_KEY, type Subject } from './types';
import { GRIMOIRE_STORAGE_KEY } from './utils/gameStore';

// Property 12: Exorcise Ritual on the Tombstones page behaves like toggling on the Grimoire page.
// **Validates: Requirements 5.12, 1.10, 6.6**

const SEEDED: Subject[] = [
  {
    id: 'subj-1',
    name: 'Necromancy 101',
    examDate: '2099-10-31',
    topics: [
      { id: 't-1', name: 'Raising the dead', studied: true },
      { id: 't-2', name: 'Bone binding', studied: false },
      { id: 't-3', name: 'Grave digging', studied: false },
    ],
    curseLevel: 80,
  },
  {
    id: 'subj-2',
    name: 'Alchemy 202',
    examDate: '2099-11-15',
    topics: [
      { id: 't-4', name: 'Brewing', studied: false },
      { id: 't-5', name: 'Distilling', studied: false },
    ],
    curseLevel: 60,
  },
];

beforeEach(() => {
  localStorage.clear();
  localStorage.setItem(STORAGE_KEY, JSON.stringify(SEEDED));
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  localStorage.clear();
});

async function openTombstones(user: ReturnType<typeof userEvent.setup>) {
  render(<App />);
  await user.click(screen.getByRole('button', { name: 'Skip' }));
  await user.click(screen.getAllByRole('button', { name: 'Tombstones' })[0]);
}

describe('Tombstones page integration', () => {
  it('Exorcise Ritual studies only that subject\'s first unstudied topic and updates game state', async () => {
    const user = userEvent.setup();
    await openTombstones(user);

    const buttons = screen.getAllByRole('button', { name: /Exorcise Ritual/ });
    expect(buttons.length).toBe(2);
    await user.click(buttons[0]);

    const subjects: Subject[] = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
    const first = subjects.find((s) => s.id === 'subj-1')!;
    expect(first.topics.map((t) => t.studied)).toEqual([true, true, false]);
    const second = subjects.find((s) => s.id === 'subj-2')!;
    expect(second.topics.map((t) => t.studied)).toEqual([false, false]);

    const saved = JSON.parse(localStorage.getItem(GRIMOIRE_STORAGE_KEY) ?? 'null');
    expect(saved.xp).toBe(10);
    expect(saved.streak).toBe(1);
    const total = (Object.values(saved.ingredients) as number[]).reduce((a, b) => a + b, 0);
    expect(total).toBe(1);
  });

  it('demo footer buttons write nothing to localStorage', async () => {
    const user = userEvent.setup();
    await openTombstones(user);
    const before = localStorage.getItem(STORAGE_KEY);
    const grimBefore = localStorage.getItem(GRIMOIRE_STORAGE_KEY);

    const setItem = vi.spyOn(Storage.prototype, 'setItem');
    const card = screen.getAllByRole('button', { name: /Hex Cards/ })[0];
    await user.click(card);
    await user.click(screen.getAllByRole('button', { name: /Grimoire Notes/ })[0]);

    expect(setItem).not.toHaveBeenCalled();
    expect(localStorage.getItem(STORAGE_KEY)).toBe(before);
    expect(localStorage.getItem(GRIMOIRE_STORAGE_KEY)).toBe(grimBefore);
  });
});
