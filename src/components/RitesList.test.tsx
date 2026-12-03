import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { RitesList } from './RitesList';
import type { Subject } from '../types';

afterEach(cleanup);

const now = new Date('2025-10-20T12:00:00Z');

const make = (id: string, name: string, examDate: string): Subject => ({
  id,
  name,
  examDate,
  topics: [{ id: `${id}-t`, name: 'Topic', studied: false }],
  curseLevel: 50,
});

function setup(subjects: Subject[]) {
  const onOpenAddDrawer = vi.fn();
  render(
    <RitesList
      subjects={subjects}
      now={now}
      onToggleTopic={vi.fn()}
      onOpenAddDrawer={onOpenAddDrawer}
      onToast={vi.fn()}
    />,
  );
  return { onOpenAddDrawer };
}

describe('RitesList', () => {
  it('shows heading and active curse count for future exams only', () => {
    setup([
      make('a', 'Alpha', '2025-10-25'),
      make('b', 'Beta', '2025-11-02'),
      make('c', 'Gamma', '2025-10-01'),
    ]);
    expect(screen.getByRole('heading', { level: 2 }).textContent).toContain('Impending Rites & Final Exams');
    expect(screen.getByText('2 Active Curses')).toBeTruthy();
    expect(screen.getByText('Already Entombed')).toBeTruthy();
  });

  it('sorts cards by exam proximity', () => {
    setup([
      make('b', 'Beta', '2025-11-02'),
      make('a', 'Alpha', '2025-10-25'),
    ]);
    const names = screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent ?? '');
    expect(names[0]).toContain('Alpha');
    expect(names[1]).toContain('Beta');
  });

  it('shows empty state with CTA when there are no subjects', () => {
    const { onOpenAddDrawer } = setup([]);
    expect(screen.getByText('0 Active Curses')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Carve first tombstone' }));
    expect(onOpenAddDrawer).toHaveBeenCalledTimes(1);
  });

  it('shows empty state when no subject has an exam date', () => {
    const { onOpenAddDrawer } = setup([make('a', 'Alpha', '')]);
    expect(screen.queryAllByRole('heading', { level: 3 })).toHaveLength(0);
    fireEvent.click(screen.getByRole('button', { name: 'Carve first tombstone' }));
    expect(onOpenAddDrawer).toHaveBeenCalledTimes(1);
  });
});
