import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { WitchingPage } from './WitchingPage';
import type { Subject } from '../types';

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

const subjects: Subject[] = [
  {
    id: 's1',
    name: 'Necromancy',
    examDate: '2030-01-01T12:00:00.000Z',
    topics: [
      { id: 't1', name: 'Bones', studied: true },
      { id: 't2', name: 'Ichor', studied: false },
    ],
    curseLevel: 50,
  },
];

function renderPage(props: Partial<React.ComponentProps<typeof WitchingPage>> = {}) {
  const handlers = {
    onToggleTopic: vi.fn(),
    onOpenAddDrawer: vi.fn(),
    onToast: vi.fn(),
  };
  const utils = render(
    <WitchingPage subjects={subjects} reducedMotion={true} {...handlers} {...props} />,
  );
  return { ...utils, ...handlers };
}

/** Text of the SECS digit tile (last of the four tiles). */
function secsTile(container: HTMLElement): string {
  const tiles = container.querySelectorAll('.countdown-matrix__tile');
  return tiles[tiles.length - 1].textContent ?? '';
}

describe('WitchingPage', () => {
  it('renders a single h1 titled "Witching Hour"', () => {
    const { container } = renderPage();
    const h1s = container.querySelectorAll('h1');
    expect(h1s).toHaveLength(1);
    expect(h1s[0].id).toBe('witching-page-title');
    expect(h1s[0].textContent).toBe('Witching Hour');
  });

  it('renders every section', () => {
    const { container } = renderPage();
    expect(screen.getByText('DOOM COUNTDOWN MATRIX')).toBeTruthy();
    expect(container.textContent).toContain('Curse Burden Dispelled');
    expect(container.textContent).toContain('Cursed Lunar Cycle');
    expect(container.textContent).toContain('Impending Rites & Final Exams');
    expect(container.textContent).toContain('Survival Alchemist');
    expect(container.textContent).toContain('Perpetual Candelabra');
    expect(container.textContent).toContain('Casper the Familiar');
    expect(container.querySelector('footer[aria-label="Bell Toll Dispatch"]')).toBeTruthy();
  });

  it('shows the empty state and opens the add drawer from "Carve first tombstone"', () => {
    const { onOpenAddDrawer } = renderPage({ subjects: [] });
    fireEvent.click(screen.getByRole('button', { name: /Carve first tombstone/ }));
    expect(onOpenAddDrawer).toHaveBeenCalledTimes(1);
  });

  it('ticks the seconds tile every second and clears timers on unmount', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2029-12-01T00:00:00.000Z'));
    const { container, unmount } = renderPage();
    const before = secsTile(container);
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(secsTile(container)).not.toBe(before);
    unmount();
    expect(vi.getTimerCount()).toBe(0);
  });

  it('keeps the digits fixed when a now prop is supplied', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2029-12-01T00:00:00.000Z'));
    const now = new Date('2029-12-01T00:00:00.000Z');
    const { container } = renderPage({ now });
    const before = secsTile(container);
    act(() => {
      vi.advanceTimersByTime(3000);
    });
    expect(secsTile(container)).toBe(before);
  });
});
