import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App';
import { STORAGE_KEY } from './types';
import { GRIMOIRE_STORAGE_KEY } from './utils/gameStore';

// Page switching: Grimoire <-> Tombstones (Req 1.2-1.10).

const skipIntro = (user: ReturnType<typeof userEvent.setup>) =>
  user.click(screen.getByRole('button', { name: 'Skip' }));

const TOMBSTONES_HEADING = { name: 'Graveyard of Finals' };

let scrollSpy: ReturnType<typeof vi.fn>;

beforeEach(() => {
  localStorage.clear();
  window.location.hash = '';
  scrollSpy = vi.fn();
  Element.prototype.scrollIntoView = scrollSpy as unknown as typeof Element.prototype.scrollIntoView;
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  localStorage.clear();
  window.location.hash = '';
});

describe('App page switching', () => {
  it('Tombstones nav shows the page and sets the hash', async () => {
    const user = userEvent.setup();
    render(<App />);
    await skipIntro(user);

    await user.click(screen.getAllByRole('button', { name: 'Tombstones' })[0]);

    expect(screen.getByRole('heading', TOMBSTONES_HEADING)).toBeTruthy();
    expect(window.location.hash).toBe('#/tombstones');
    expect(document.activeElement?.id).toBe('tombstones-page-title');
  });

  it('loading with #/tombstones opens the Tombstones page directly', async () => {
    window.location.hash = '#/tombstones';
    const user = userEvent.setup();
    render(<App />);
    await skipIntro(user);

    expect(screen.getByRole('heading', TOMBSTONES_HEADING)).toBeTruthy();
    expect(screen.queryByRole('heading', { name: 'Haunted Cauldron' })).toBeNull();
  });

  it('Grimoire nav returns to the Grimoire, clears the hash and focuses its heading', async () => {
    window.location.hash = '#/tombstones';
    const user = userEvent.setup();
    render(<App />);
    await skipIntro(user);

    await user.click(screen.getAllByRole('button', { name: 'Grimoire' })[0]);

    expect(screen.queryByRole('heading', TOMBSTONES_HEADING)).toBeNull();
    expect(screen.getByRole('heading', { name: 'Haunted Cauldron' })).toBeTruthy();
    expect(window.location.hash).toBe('');
    expect(document.activeElement?.id).toBe('hero-card-title');
  });

  it('Haunted Cauldron nav from Tombstones opens the Cauldron page and sets the hash', async () => {
    window.location.hash = '#/tombstones';
    const user = userEvent.setup();
    render(<App />);
    await skipIntro(user);

    await user.click(screen.getAllByRole('button', { name: 'Haunted Cauldron' })[0]);

    expect(document.getElementById('cauldron-page-title')).not.toBeNull();
    expect(screen.queryByRole('heading', TOMBSTONES_HEADING)).toBeNull();
    expect(window.location.hash).toBe('#/cauldron');
    expect(scrollSpy).not.toHaveBeenCalled();
  });

  it('Witching Hour nav opens the page, sets the hash and focuses the h1', async () => {
    const user = userEvent.setup();
    render(<App />);
    await skipIntro(user);
    await user.click(screen.getAllByRole('button', { name: 'Witching Hour' })[0]);
    expect(screen.getByRole('heading', { level: 1, name: 'Witching Hour' })).toBeTruthy();
    expect(window.location.hash).toBe('#/witching');
    expect(document.activeElement?.id).toBe('witching-page-title');
    expect(scrollSpy).not.toHaveBeenCalled();
  });

  it('loading with #/witching opens the Witching Hour page directly', async () => {
    window.location.hash = '#/witching';
    const user = userEvent.setup();
    render(<App />);
    await skipIntro(user);
    expect(document.getElementById('witching-page-title')).not.toBeNull();
    expect(screen.queryByRole('heading', { name: 'Haunted Cauldron' })).toBeNull();
  });

  it('closes the burger drawer after navigating from it', async () => {
    const user = userEvent.setup();
    render(<App />);
    await skipIntro(user);

    await user.click(screen.getByRole('button', { name: 'Open menu' }));
    const drawer = screen.getByRole('dialog', { name: 'Navigation' });
    await user.click(within(drawer).getByRole('button', { name: 'Tombstones' }));

    expect(screen.queryByRole('dialog', { name: 'Navigation' })).toBeNull();
    expect(screen.getByRole('heading', TOMBSTONES_HEADING)).toBeTruthy();
  });

  it('adds no localStorage keys beyond subjects and grimoire', async () => {
    const user = userEvent.setup();
    render(<App />);
    await skipIntro(user);

    await user.click(screen.getAllByRole('button', { name: 'Tombstones' })[0]);
    await user.click(screen.getAllByRole('button', { name: 'Grimoire' })[0]);

    const keys = Object.keys(localStorage);
    const allowed = [STORAGE_KEY, GRIMOIRE_STORAGE_KEY];
    expect(keys.filter((k) => !allowed.includes(k))).toEqual([]);
  });
});
