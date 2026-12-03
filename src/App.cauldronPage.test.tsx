import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App';

// Navigation to the Cauldron page (Req 1.2-1.7, 1.9, 1.10, 14.3, 16.3).

const skipIntro = (user: ReturnType<typeof userEvent.setup>) =>
  user.click(screen.getByRole('button', { name: 'Skip' }));

const cauldronTitle = () => document.getElementById('cauldron-page-title');
const tombstonesHeading = () => screen.queryByRole('heading', { name: 'Graveyard of Finals' });
// The Grimoire's existing widget is an h2 with this id; the page title is an h1.
const grimoireWidget = () => document.getElementById('cauldron-title');

async function loadAt(hash: string) {
  window.location.hash = hash;
  const user = userEvent.setup();
  render(<App />);
  await skipIntro(user);
  return user;
}

async function changeHash(hash: string) {
  await act(async () => {
    window.location.hash = hash;
  });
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

describe('App navigation to the Cauldron page', () => {
  it('loading with #/cauldron shows the Cauldron page directly', async () => {
    await loadAt('#/cauldron');

    expect(cauldronTitle()).not.toBeNull();
    expect(grimoireWidget()).toBeNull();
    expect(tombstonesHeading()).toBeNull();
  });

  it('nav click sets #/cauldron, shows the heading and moves focus to it', async () => {
    const user = await loadAt('');

    await user.click(screen.getAllByRole('button', { name: 'Haunted Cauldron' })[0]);

    expect(window.location.hash).toBe('#/cauldron');
    expect(screen.getByRole('heading', { name: 'Haunted Cauldron', level: 1 })).toBeTruthy();
    expect(document.activeElement?.id).toBe('cauldron-page-title');
  });

  it('hashchange cycles between Grimoire, Tombstones and Cauldron pages', async () => {
    await loadAt('');
    expect(document.getElementById('hero-card-title')).not.toBeNull();

    await changeHash('#/cauldron');
    await waitFor(() => expect(cauldronTitle()).not.toBeNull());

    await changeHash('#/tombstones');
    await waitFor(() => expect(tombstonesHeading()).not.toBeNull());
    expect(cauldronTitle()).toBeNull();

    await changeHash('#/cauldron');
    await waitFor(() => expect(cauldronTitle()).not.toBeNull());
    expect(tombstonesHeading()).toBeNull();

    await changeHash('');
    await waitFor(() => expect(document.getElementById('hero-card-title')).not.toBeNull());
    expect(cauldronTitle()).toBeNull();
  });

  it('Grimoire and Tombstones nav release the Cauldron page', async () => {
    const user = await loadAt('#/cauldron');

    await user.click(screen.getAllByRole('button', { name: 'Tombstones' })[0]);
    expect(cauldronTitle()).toBeNull();
    expect(tombstonesHeading()).not.toBeNull();
    expect(window.location.hash).toBe('#/tombstones');

    await user.click(screen.getAllByRole('button', { name: 'Haunted Cauldron' })[0]);
    expect(cauldronTitle()).not.toBeNull();

    await user.click(screen.getAllByRole('button', { name: 'Grimoire' })[0]);
    expect(cauldronTitle()).toBeNull();
    expect(document.getElementById('hero-card-title')).not.toBeNull();
    expect(window.location.hash).toBe('');
  });

  it('the Grimoire page still shows the existing HauntedCauldron widget', async () => {
    await loadAt('');

    expect(grimoireWidget()).not.toBeNull();
    expect(screen.getByRole('button', { name: /Stir Cauldron/ })).toBeTruthy();
    expect(cauldronTitle()).toBeNull();
  });

  it('"Drink & Return to Crypt" returns to the Grimoire with an empty hash', async () => {
    const user = await loadAt('#/cauldron');

    await user.click(screen.getByRole('button', { name: 'Drink & Return to Crypt' }));

    expect(cauldronTitle()).toBeNull();
    expect(document.getElementById('hero-card-title')).not.toBeNull();
    expect(window.location.hash).toBe('');
  });

  it('the sidebar footer keeps both switches and the version on the Cauldron page', async () => {
    await loadAt('#/cauldron');

    const sidebar = screen.getAllByLabelText('Sidebar')[0];
    const switches = within(sidebar).getAllByRole('switch');
    expect(switches.map((s) => s.getAttribute('aria-labelledby'))).toEqual([
      'cursed-surge-label',
      'ambient-audio-label',
    ]);
    expect(within(sidebar).getByText(/Cursed Surge/)).toBeTruthy();
    expect(within(sidebar).getByText('Ambient Audio')).toBeTruthy();
    expect(within(sidebar).getByText('v2.8.3-HEX')).toBeTruthy();
  });
});
