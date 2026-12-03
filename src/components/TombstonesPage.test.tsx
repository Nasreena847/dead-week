import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TombstonesPage, type TombstonesPageProps } from './TombstonesPage';
import type { Subject } from '../types';

afterEach(cleanup);

const NOW = new Date('2025-10-30T12:00:00Z');

function subject(id: string, name: string, curseLevel: number, examDate: string): Subject {
  return {
    id,
    name,
    examDate,
    curseLevel,
    topics: [
      { id: `${id}-t1`, name: `${name} topic`, studied: false },
    ],
  };
}

// Doom buckets: Alpha imminent (90), Beta cursed (40), Gamma exorcised (0).
// Exam order (soonest first): Beta, Gamma, Alpha.
const SUBJECTS: Subject[] = [
  subject('a', 'Alpha', 90, '2025-12-20'),
  subject('b', 'Beta', 40, '2025-11-10'),
  subject('g', 'Gamma', 0, '2025-11-25'),
];

function setup(overrides: Partial<TombstonesPageProps> = {}) {
  const props: TombstonesPageProps = {
    subjects: SUBJECTS,
    onToggleTopic: vi.fn(),
    onNewTombstone: vi.fn(),
    onDemoAction: vi.fn(),
    reducedMotion: false,
    now: NOW,
    ...overrides,
  };
  const view = render(<TombstonesPage {...props} />);
  return { ...view, props, user: userEvent.setup() };
}

const cardNames = (c: HTMLElement) =>
  Array.from(c.querySelectorAll('.tomb-card__name')).map((n) => n.textContent);

describe('TombstonesPage filtering and sorting', () => {
  it('orders cards by exam proximity', () => {
    const { container } = setup();
    expect(cardNames(container)).toEqual(['Beta', 'Gamma', 'Alpha']);
  });

  it.each([
    ['Imminent Peril', ['Alpha']],
    ['Cursed Rites', ['Beta']],
    ['Exorcised', ['Gamma']],
    ['All Epitaphs', ['Beta', 'Gamma', 'Alpha']],
  ])('tab %s shows only matching cards', async (label, expected) => {
    const { container, user } = setup();
    await user.click(screen.getByRole('tab', { name: new RegExp(label) }));
    expect(cardNames(container)).toEqual(expected);
  });

  it('shows a themed message naming the tab when nothing matches', async () => {
    const { container, user } = setup({ subjects: [SUBJECTS[1]] });
    await user.click(screen.getByRole('tab', { name: /Imminent Peril/ }));
    expect(container.querySelector('.tomb-card')).toBeNull();
    expect(container.querySelector('.tombstones-page__no-match')!.textContent).toContain('Imminent Peril');
  });
});

describe('TombstonesPage empty state', () => {
  it('shows the empty state and Carve button calls onNewTombstone', async () => {
    const { container, props, user } = setup({ subjects: [] });
    const empty = container.querySelector('.tombstones-page__empty') as HTMLElement;
    expect(empty).toBeTruthy();
    await user.click(within(empty).getByRole('button', { name: /Carve New Tombstone/ }));
    expect(props.onNewTombstone).toHaveBeenCalledTimes(1);
  });

  it('keeps the tabpanel in the DOM so aria-controls resolves', () => {
    const { container } = setup({ subjects: [] });
    const controls = screen.getAllByRole('tab')[0].getAttribute('aria-controls')!;
    expect(container.querySelector(`#${controls}`)).toBeTruthy();
  });
});

describe('TombstonesPage structure', () => {
  it('renders a labelled tabpanel matching the tabs', async () => {
    const { container, user } = setup();
    const panel = screen.getByRole('tabpanel');
    const controls = screen.getAllByRole('tab')[0].getAttribute('aria-controls');
    expect(panel.id).toBe(controls);
    expect(panel.getAttribute('aria-labelledby')).toBe(screen.getByRole('tab', { selected: true }).id);

    await user.click(screen.getByRole('tab', { name: /Cursed Rites/ }));
    expect(panel.getAttribute('aria-labelledby')).toBe(screen.getByRole('tab', { name: /Cursed Rites/ }).id);
    expect(container.querySelector('.tombstones-page__panel > .tombstones-page__grid')).toBeTruthy();
  });

  it('adds the reduced-motion class only when reducedMotion is true', () => {
    const on = setup({ reducedMotion: true });
    expect(on.container.querySelector('.tombstones-page--reduced')).toBeTruthy();
    cleanup();
    const off = setup({ reducedMotion: false });
    expect(off.container.querySelector('.tombstones-page--reduced')).toBeNull();
  });
});

describe('TombstonesPage card actions', () => {
  it('primary action calls onToggleTopic with subject and topic ids', async () => {
    const { props, user } = setup({ subjects: [SUBJECTS[1]] });
    await user.click(screen.getByRole('button', { name: 'Exorcise Ritual' }));
    expect(props.onToggleTopic).toHaveBeenCalledWith('b', 'b-t1');
  });
});
