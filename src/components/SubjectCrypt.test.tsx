import { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { Subject } from '../types';
import { SubjectCard } from './SubjectCard';
import { SubjectsOfTheCrypt } from './SubjectsOfTheCrypt';
import { AddSubjectDrawer } from './AddSubjectDrawer';
import { formatExamDate } from '../utils/formatDaysLeft';

afterEach(cleanup);

function makeSubject(over: Partial<Subject> = {}): Subject {
  return {
    id: 's1',
    name: 'Calc 2',
    examDate: '2030-05-01',
    curseLevel: 40,
    topics: [
      { id: 't1', name: 'Limits', studied: true },
      { id: 't2', name: 'Integrals', studied: false },
      { id: 't3', name: 'Series', studied: false },
    ],
    ...over,
  };
}

function renderCard(subject: Subject, onDelete = vi.fn()) {
  render(
    <SubjectCard
      subject={subject}
      onDelete={onDelete}
      onAddTopic={() => null}
      onRemoveTopic={() => {}}
      onToggleTopic={() => {}}
    />,
  );
  return onDelete;
}

describe('SubjectCard', () => {
  it('shows R.I.P. code, name, topic count, date chip, rites and doom severity', () => {
    renderCard(makeSubject());
    expect(screen.getByText('R.I.P. CAL2')).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Calc 2' })).toBeTruthy();
    expect(screen.getByText('3 topics')).toBeTruthy();
    expect(screen.getByText(formatExamDate('2030-05-01'))).toBeTruthy();
    expect(screen.getByText('1/3 Rites')).toBeTruthy();
    expect(screen.getByText('DOOM SEVERITY')).toBeTruthy();
    expect(screen.getByText('40%')).toBeTruthy();
  });

  it('shows CRITICAL only above 75', () => {
    renderCard(makeSubject({ curseLevel: 76 }));
    expect(screen.getByText('CRITICAL')).toBeTruthy();
    cleanup();
    renderCard(makeSubject({ curseLevel: 75 }));
    expect(screen.queryByText('CRITICAL')).toBeNull();
  });

  it('shows the first unstudied topic as Next', () => {
    renderCard(makeSubject());
    expect(screen.getByText('Next: Integrals')).toBeTruthy();
  });

  it('shows "Next: All rites performed" when every topic is studied', () => {
    renderCard(makeSubject({ topics: [{ id: 't1', name: 'Limits', studied: true }] }));
    expect(screen.getByText('Next: All rites performed')).toBeTruthy();
  });

  it('flame button opens the details', async () => {
    const user = userEvent.setup();
    renderCard(makeSubject());
    const flame = screen.getByRole('button', { name: 'Open details for Calc 2' });
    expect(flame.getAttribute('aria-expanded')).toBe('false');
    await user.click(flame);
    expect(flame.getAttribute('aria-expanded')).toBe('true');
  });

  it('deletes only after confirmation', async () => {
    const user = userEvent.setup();
    const onDelete = renderCard(makeSubject());
    await user.click(screen.getByRole('button', { name: 'Delete subject: Calc 2' }));
    expect(onDelete).not.toHaveBeenCalled();
    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(onDelete).not.toHaveBeenCalled();
    await user.click(screen.getByRole('button', { name: 'Delete subject: Calc 2' }));
    await user.click(screen.getByRole('button', { name: 'Yes, delete' }));
    expect(onDelete).toHaveBeenCalledTimes(1);
  });
});

describe('SubjectsOfTheCrypt', () => {
  const noop = () => {};
  const base = {
    onNewTombstone: noop,
    onDelete: noop,
    onAddTopic: () => null,
    onRemoveTopic: noop,
    onToggleTopic: noop,
  };

  it('shows the header with the subject count and one card per subject', () => {
    render(
      <SubjectsOfTheCrypt
        {...base}
        subjects={[makeSubject(), makeSubject({ id: 's2', name: 'Bio 101' })]}
      />,
    );
    expect(screen.getByRole('heading', { name: 'Subjects of the Crypt' })).toBeTruthy();
    expect(
      screen.getByText('2 final examinations entombed. Quell the doom threshold before the bells toll.'),
    ).toBeTruthy();
    expect(screen.getAllByRole('article')).toHaveLength(2);
  });

  it('shows the empty state with a carve prompt when there are no subjects', async () => {
    const onNewTombstone = vi.fn();
    const user = userEvent.setup();
    render(<SubjectsOfTheCrypt {...base} onNewTombstone={onNewTombstone} subjects={[]} />);
    expect(screen.queryByRole('article')).toBeNull();
    const empty = screen.getByRole('region', { name: /graveyard is empty/i });
    await user.click(within(empty).getByRole('button'));
    expect(onNewTombstone).toHaveBeenCalledTimes(1);
  });
});

describe('AddSubjectDrawer', () => {
  function Harness({ onAdd = vi.fn() }: { onAdd?: (d: unknown) => void }) {
    const [open, setOpen] = useState(false);
    return (
      <div>
        <button onClick={() => setOpen(true)}>Trigger</button>
        <AddSubjectDrawer open={open} onAdd={onAdd} returnFocusTo={null} onClose={() => setOpen(false)} />
      </div>
    );
  }

  async function openDrawer(onAdd = vi.fn()) {
    const user = userEvent.setup();
    render(<Harness onAdd={onAdd} />);
    await user.click(screen.getByRole('button', { name: 'Trigger' }));
    return { user, onAdd };
  }

  it('shows inline errors and does not save when name and date are missing', async () => {
    const { user, onAdd } = await openDrawer();
    await user.click(screen.getByRole('button', { name: 'Carve Tombstone' }));
    expect(screen.getAllByRole('alert')).toHaveLength(2);
    expect(onAdd).not.toHaveBeenCalled();
    expect(screen.getByRole('dialog')).toBeTruthy();
  });

  it('has no professor or location fields', async () => {
    await openDrawer();
    expect(screen.queryByLabelText(/professor/i)).toBeNull();
    expect(screen.queryByLabelText(/location/i)).toBeNull();
    expect(screen.getByLabelText('Subject name')).toBeTruthy();
    expect(screen.getByLabelText('Exam date')).toBeTruthy();
    expect(screen.getByLabelText('Topics (optional)')).toBeTruthy();
  });

  it('traps focus, closes on Escape and returns focus to the trigger', async () => {
    const { user } = await openDrawer();
    const first = screen.getByRole('button', { name: 'Close' });
    const last = screen.getByRole('button', { name: 'Carve Tombstone' });
    last.focus();
    await user.tab();
    expect(document.activeElement).toBe(first);
    await user.tab({ shift: true });
    expect(document.activeElement).toBe(last);
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Trigger' }));
  });
});
