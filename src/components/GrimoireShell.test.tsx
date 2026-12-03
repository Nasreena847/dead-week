import { useRef, useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Sidebar, NAV_ITEMS } from './Sidebar';
import { SidebarDrawer } from './SidebarDrawer';
import { TopBar } from './TopBar';
import { HeroCard, type HeroCardProps } from './HeroCard';
import { Toast } from './Toast';
import type { Subject } from '../types';

afterEach(cleanup);

const sidebarProps = {
  level: 4,
  rankTitle: 'Ghoul',
  activeSection: 'grimoire' as const,
  cursedSurge: false,
  onNavigate: () => { },
  onToggleCursedSurge: () => { },
  ambientSoundOn: false,
  onToggleAmbientSound: () => { },
};

describe('Sidebar', () => {
  it('renders all five nav items and marks only the active one', () => {
    render(<Sidebar {...sidebarProps} activeSection="cauldron" />);
    const nav = screen.getByRole('navigation', { name: 'Sections' });
    const buttons = within(nav).getAllByRole('button');
    expect(buttons.map((b) => b.textContent)).toEqual(NAV_ITEMS.map((i) => i.label));
    const current = buttons.filter((b) => b.getAttribute('aria-current') === 'page');
    expect(current).toHaveLength(1);
    expect(current[0].textContent).toBe('Haunted Cauldron');
    expect(current[0].className).toContain('sidebar__nav-item--active');
  });

  it('calls onNavigate with the clicked section id', async () => {
    const onNavigate = vi.fn();
    render(<Sidebar {...sidebarProps} onNavigate={onNavigate} />);
    await userEvent.click(screen.getByRole('button', { name: 'Haunted Cauldron' }));
    expect(onNavigate).toHaveBeenCalledWith('cauldron');
    await userEvent.click(screen.getByRole('button', { name: 'Witching Hour' }));
    expect(onNavigate).toHaveBeenCalledWith('witching');
  });

  it('shows level, rank and a Cursed Surge switch', async () => {
    const onToggle = vi.fn();
    render(<Sidebar {...sidebarProps} cursedSurge onToggleCursedSurge={onToggle} />);
    expect(screen.getByText(/Lv\. 4 · Ghoul/)).toBeTruthy();
    const sw = screen.getByRole('switch', { name: /Cursed Surge/ });
    expect(sw.getAttribute('aria-checked')).toBe('true');
    await userEvent.click(sw);
    expect(onToggle).toHaveBeenCalled();
  });

  it('shows an Ambient Audio switch and the version label in the footer', async () => {
    const onToggle = vi.fn();
    render(<Sidebar {...sidebarProps} ambientSoundOn onToggleAmbientSound={onToggle} />);
    const sw = screen.getByRole('switch', { name: 'Ambient Audio' });
    expect(sw.getAttribute('aria-checked')).toBe('true');
    await userEvent.click(sw);
    expect(onToggle).toHaveBeenCalled();
    expect(screen.getByText('v2.8.3-HEX')).toBeTruthy();
  });
});

describe('SidebarDrawer', () => {
  function Harness() {
    const [open, setOpen] = useState(false);
    const burger = useRef<HTMLButtonElement>(null);
    return (
      <>
        <TopBar
          streak={1}
          levelLabel="Lv 1"
          xpIntoLevel={0}
          xpForLevel={100}
          ambientSoundOn={false}
          onToggleSound={() => { }}
          onOpenMenu={() => setOpen(true)}
          burgerRef={burger}
        />
        <SidebarDrawer
          {...sidebarProps}
          open={open}
          onClose={() => setOpen(false)}
          returnFocusTo={burger.current}
        />
      </>
    );
  }

  it('is not rendered when closed', () => {
    render(<Harness />);
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('opens as a modal dialog, focuses inside, and traps Tab', async () => {
    render(<Harness />);
    await userEvent.click(screen.getByRole('button', { name: 'Open menu' }));
    const dialog = screen.getByRole('dialog', { name: 'Navigation' });
    expect(dialog.getAttribute('aria-modal')).toBe('true');
    expect(dialog.contains(document.activeElement)).toBe(true);

    const focusables = Array.from(dialog.querySelectorAll<HTMLElement>('button'));
    const last = focusables[focusables.length - 1];
    last.focus();
    await userEvent.tab();
    expect(document.activeElement).toBe(focusables[0]);
    await userEvent.tab({ shift: true });
    expect(document.activeElement).toBe(last);
  });

  it('closes on Escape and returns focus to the burger', async () => {
    render(<Harness />);
    const burger = screen.getByRole('button', { name: 'Open menu' });
    await userEvent.click(burger);
    expect(screen.getByRole('dialog')).toBeTruthy();
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(document.activeElement).toBe(burger);
  });

  it('closes on navigation and on backdrop click', async () => {
    const onNavigate = vi.fn();
    const onClose = vi.fn();
    render(
      <SidebarDrawer
        {...sidebarProps}
        open
        onNavigate={onNavigate}
        onClose={onClose}
        returnFocusTo={null}
      />,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Tombstones' }));
    expect(onNavigate).toHaveBeenCalledWith('tombstones');
    expect(onClose).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByTestId('sidebar-backdrop'));
    expect(onClose).toHaveBeenCalledTimes(2);
  });
});

describe('TopBar', () => {
  const base = {
    streak: 7,
    levelLabel: 'Lv 3 · Ghoul',
    xpIntoLevel: 1250,
    xpForLevel: 2000,
    ambientSoundOn: false,
    onToggleSound: () => { },
    onOpenMenu: () => { },
  };

  it('shows streak, level chip and XP text with a progressbar', () => {
    render(<TopBar {...base} />);
    expect(screen.getByText('7 Day Curse Streak')).toBeTruthy();
    expect(screen.getByText('Lv 3 · Ghoul')).toBeTruthy();
    expect(screen.getByText('1,250 / 2,000 XP')).toBeTruthy();
    const bar = screen.getByRole('progressbar', { name: 'Experience' });
    expect(bar.getAttribute('aria-valuenow')).toBe('1250');
    expect(bar.getAttribute('aria-valuemax')).toBe('2000');
  });

  it('exposes the burger and reflects sound state via aria-pressed', async () => {
    const onOpenMenu = vi.fn();
    const onToggleSound = vi.fn();
    const { rerender } = render(
      <TopBar {...base} onOpenMenu={onOpenMenu} onToggleSound={onToggleSound} />,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Open menu' }));
    expect(onOpenMenu).toHaveBeenCalled();

    const sound = screen.getByRole('button', { name: 'Ambient sound' });
    expect(sound.getAttribute('aria-pressed')).toBe('false');
    await userEvent.click(sound);
    expect(onToggleSound).toHaveBeenCalled();
    rerender(<TopBar {...base} ambientSoundOn onToggleSound={onToggleSound} />);
    expect(screen.getByRole('button', { name: 'Ambient sound' }).getAttribute('aria-pressed')).toBe(
      'true',
    );
  });

  it('burger is marked with the class that CSS hides at desktop widths', () => {
    render(<TopBar {...base} />);
    const burger = screen.getByRole('button', { name: 'Open menu' });
    expect(burger.className).toContain('grim-topbar__burger');
  });
});

describe('HeroCard', () => {
  const now = new Date('2025-10-20T00:00:00Z');
  const subject: Subject = {
    id: 's1',
    name: 'Necromancy',
    examDate: '2025-10-22',
    topics: [],
    curseLevel: 50,
  };
  const pomodoro = { label: '24:59', running: false, start: vi.fn(), stop: vi.fn() };
  const props: HeroCardProps = {
    subjects: [subject],
    streak: 5,
    cursedSurge: false,
    level: 3,
    rankTitle: 'Ghoul',
    xpIntoLevel: 50,
    xpForLevel: 200,
    dailyRiteClaimed: false,
    onClaimRite: () => { },
    ambientSoundOn: false,
    onToggleAmbientSound: () => { },
    ghostLightMode: false,
    onToggleGhostLightMode: () => { },
    pomodoro,
    now,
  };

  it('renders hero copy, streak, XP line and witching hour', () => {
    render(<HeroCard {...props} />);
    expect(screen.getByRole('heading', { name: 'Spooky studying, Casper' })).toBeTruthy();
    expect(screen.getByText(/Candle flame unquenched for 5 nights/)).toBeTruthy();
    expect(screen.getByText('2 Days')).toBeTruthy();
    expect(screen.getByText('0 hrs till Doom')).toBeTruthy();
    expect(screen.getByText('50 / 200 XP (25%)')).toBeTruthy();
    expect(screen.getByText(/Crypt Temperature: 54F/)).toBeTruthy();
  });

  it('shows the surge bonus only when Cursed Surge is on', () => {
    const { rerender } = render(<HeroCard {...props} />);
    expect(screen.queryByText(/Grim Bonus Active/)).toBeNull();
    rerender(<HeroCard {...props} cursedSurge />);
    expect(screen.getByText(/\+25% XP Grim Bonus Active/)).toBeTruthy();
  });

  it('shows "No doom foretold" with no upcoming exam', () => {
    render(<HeroCard {...props} subjects={[]} />);
    expect(screen.getByText('No doom foretold')).toBeTruthy();
  });

  it('claims the rite, and disables the button once claimed', async () => {
    const onClaimRite = vi.fn();
    const { rerender } = render(<HeroCard {...props} onClaimRite={onClaimRite} />);
    const btn = screen.getByRole('button', { name: 'Claim Rite (+50 XP)' }) as HTMLButtonElement;
    expect(btn.disabled).toBe(false);
    await userEvent.click(btn);
    expect(onClaimRite).toHaveBeenCalledTimes(1);
    rerender(<HeroCard {...props} onClaimRite={onClaimRite} dailyRiteClaimed />);
    const claimed = screen.getByRole('button', { name: 'Claim Rite (+50 XP)' }) as HTMLButtonElement;
    expect(claimed.disabled).toBe(true);
  });

  it('starts the pomodoro, then shows countdown and Stop while running', async () => {
    const start = vi.fn();
    const stop = vi.fn();
    const { rerender } = render(<HeroCard {...props} pomodoro={{ ...pomodoro, start, stop }} />);
    await userEvent.click(screen.getByRole('button', { name: 'Ignite Graveyard Pomodoro (25m)' }));
    expect(start).toHaveBeenCalled();

    rerender(<HeroCard {...props} pomodoro={{ label: '12:34', running: true, start, stop }} />);
    expect(screen.getByRole('timer').textContent).toBe('12:34');
    expect(screen.queryByRole('button', { name: /Ignite Graveyard Pomodoro/ })).toBeNull();
    await userEvent.click(screen.getByRole('button', { name: 'Stop' }));
    expect(stop).toHaveBeenCalled();
  });

  it('toggle buttons expose aria-pressed', () => {
    render(<HeroCard {...props} ambientSoundOn ghostLightMode={false} />);
    expect(
      screen.getByRole('button', { name: 'Crypt Organ & Chimes' }).getAttribute('aria-pressed'),
    ).toBe('true');
    expect(
      screen.getByRole('button', { name: 'Ghost Light Mode' }).getAttribute('aria-pressed'),
    ).toBe('false');
  });
});

describe('Toast', () => {
  it('is an always-mounted polite live region', () => {
    render(<Toast toasts={[]} onDismiss={() => { }} />);
    const region = screen.getByRole('status');
    expect(region.getAttribute('aria-live')).toBe('polite');
  });

  it('renders messages and dismisses by id', async () => {
    const onDismiss = vi.fn();
    render(
      <Toast
        toasts={[
          { id: 1, message: 'Rite claimed' },
          { id: 2, message: 'Level up!' },
        ]}
        onDismiss={onDismiss}
      />,
    );
    expect(screen.getByText('Rite claimed')).toBeTruthy();
    await userEvent.click(screen.getAllByRole('button', { name: 'Dismiss notification' })[1]);
    expect(onDismiss).toHaveBeenCalledWith(2);
  });
});
