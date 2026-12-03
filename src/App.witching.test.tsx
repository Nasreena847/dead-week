import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App';
import { STORAGE_KEY } from './types';
import type { Subject } from './types';
import { GRIMOIRE_STORAGE_KEY } from './utils/gameStore';

// Navigation to the Witching Hour page (Req 1.2-1.6, 1.8, 6.3).

const skipIntro = (user: ReturnType<typeof userEvent.setup>) =>
  user.click(screen.getByRole('button', { name: 'Skip' }));

async function loadAt(hash: string) {
  window.location.hash = hash;
  const user = userEvent.setup();
  render(<App />);
  await skipIntro(user);
  return user;
}

beforeEach(() => {
  localStorage.clear();
  window.location.hash = '';
  Element.prototype.scrollIntoView = vi.fn() as unknown as typeof Element.prototype.scrollIntoView;
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  localStorage.clear();
  window.location.hash = '';
});

describe('App navigation to the Witching Hour page', () => {
  it('sidebar nav opens the page, sets the hash, marks aria-current and focuses the h1', async () => {
    const user = await loadAt('');

    await user.click(screen.getAllByRole('button', { name: 'Witching Hour' })[0]);

    expect(screen.getByRole('heading', { level: 1, name: 'Witching Hour' })).toBeTruthy();
    expect(window.location.hash).toBe('#/witching');
    expect(screen.getAllByRole('button', { name: 'Witching Hour' })[0].getAttribute('aria-current')).toBe('page');
    expect(document.activeElement?.id).toBe('witching-page-title');
  });

  it('loading with #/witching resolves directly to the page', async () => {
    await loadAt('#/witching');

    expect(document.getElementById('witching-page-title')).not.toBeNull();
    expect(document.getElementById('hero-card-title')).toBeNull();
  });

  it('the Grimoire page still renders the hero card Witching Hour panel', async () => {
    await loadAt('');

    expect(document.getElementById('witching')).not.toBeNull();
    expect(document.getElementById('witching-page-title')).toBeNull();
  });

  it('Purge Curse updates the subject topic and grants XP through the real handler', async () => {
    const subject: Subject = {
      id: 's1',
      name: 'Necromancy',
      examDate: '2999-01-01',
      curseLevel: 100,
      topics: [
        { id: 't1', name: 'Bones', studied: false },
        { id: 't2', name: 'Ashes', studied: false },
      ],
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify([subject]));
    const user = await loadAt('#/witching');

    await user.click(screen.getAllByRole('button', { name: 'Purge Curse' })[0]);

    await waitFor(() => {
      const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]') as Subject[];
      expect(stored[0].topics.filter((t) => t.studied)).toHaveLength(1);
      const grimoire = JSON.parse(localStorage.getItem(GRIMOIRE_STORAGE_KEY) ?? '{}');
      expect(grimoire.xp).toBeGreaterThan(0);
    });
  });

  it('"Carve first tombstone" with no subjects opens the Add Subject dialog', async () => {
    const user = await loadAt('#/witching');

    await user.click(screen.getByRole('button', { name: /Carve first tombstone/ }));

    expect(screen.getByRole('dialog', { name: 'Carve New Tombstone' })).toBeTruthy();
  });
});
