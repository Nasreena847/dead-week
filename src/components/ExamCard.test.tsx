import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ExamCard } from './ExamCard';
import type { Subject } from '../types';
import { demoProfile } from '../utils/demoProfile';
import { examBadge } from '../utils/examBadge';
import { examCardMockTime, examFacts } from '../utils/examFacts';

afterEach(cleanup);

const NOW = new Date('2025-12-14T12:00:00Z');

function makeSubject(studied: boolean[], examDate = '2025-12-15'): Subject {
  return {
    id: 's1',
    name: 'Necromancy',
    examDate,
    curseLevel: 50,
    topics: studied.map((s, i) => ({ id: `t${i + 1}`, name: `Topic ${i + 1}`, studied: s })),
  };
}

function setup(subject: Subject, isMostUrgent = false, now = NOW) {
  const onToggleTopic = vi.fn();
  const onToast = vi.fn();
  const view = render(
    <ExamCard
      subject={subject}
      now={now}
      isMostUrgent={isMostUrgent}
      onToggleTopic={onToggleTopic}
      onToast={onToast}
    />,
  );
  return { onToggleTopic, onToast, view, user: userEvent.setup() };
}

describe('ExamCard', () => {
  it('shows "Name (CODE)" and the badge', () => {
    const s = makeSubject([false]);
    setup(s);
    expect(screen.getByText(`Necromancy (${demoProfile(s.name).courseCode})`)).toBeTruthy();
    expect(screen.getByText(examBadge(s.name))).toBeTruthy();
  });

  it('shows T-minus label for a future exam', () => {
    setup(makeSubject([false]));
    expect(screen.getByText('T-minus 12h 0m')).toBeTruthy();
  });

  it('shows "Already Entombed" for a past exam', () => {
    setup(makeSubject([false]), false, new Date('2025-12-16T12:00:00Z'));
    expect(screen.getByText('Already Entombed')).toBeTruthy();
    expect(screen.queryByText(/T-minus/)).toBeNull();
  });

  it('shows the date line with mock time', () => {
    const s = makeSubject([false]);
    const { view } = setup(s);
    const date = view.container.querySelector('.exam-card__date');
    expect(date?.textContent).toBe(`Mon, Dec 15 · ${examCardMockTime(s.name)}`);
  });

  it('shows the three facts', () => {
    const s = makeSubject([false]);
    setup(s);
    const f = examFacts(s.name);
    expect(screen.getByText(f.material)).toBeTruthy();
    expect(screen.getByText(`${f.durationMin} min`)).toBeTruthy();
    expect(screen.getByText(`${f.weightPercent}% of grade`)).toBeTruthy();
  });

  it.each([
    [[true, false, false], 33, 'low'],
    [[true, true, false, false], 50, 'mid'],
    [[true, true, true, false], 75, 'high'],
  ])('shows readiness %j as %i%% with tone %s', (studied, percent, tone) => {
    const { view } = setup(makeSubject(studied as boolean[]));
    expect(screen.getByText(`Study Readiness: ${percent}% Spectral Mastery`)).toBeTruthy();
    expect(view.container.querySelector('.exam-card__dot')?.getAttribute('data-tone')).toBe(tone);
  });

  it('Purge toggles the first unstudied topic then toasts subject and topic', async () => {
    const { onToggleTopic, onToast, user } = setup(makeSubject([true, false, false]));
    await user.click(screen.getByRole('button', { name: 'Purge Curse' }));
    expect(onToggleTopic).toHaveBeenCalledWith('s1', 't2');
    expect(onToast).toHaveBeenCalledTimes(1);
    const msg = onToast.mock.calls[0][0] as string;
    expect(msg).toContain('Necromancy');
    expect(msg).toContain('Topic 2');
  });

  it('disables the button with "All rites performed" when all topics are studied', async () => {
    const { onToggleTopic, user } = setup(makeSubject([true, true]));
    const btn = screen.getByRole('button', { name: 'All rites performed' }) as HTMLButtonElement;
    expect(btn.disabled).toBe(true);
    await user.click(btn);
    expect(onToggleTopic).not.toHaveBeenCalled();
  });

  it('uses the primary class only when most urgent', () => {
    setup(makeSubject([false]), true);
    expect(screen.getByRole('button', { name: 'Purge Curse' }).classList.contains('btn-primary')).toBe(true);
    cleanup();
    setup(makeSubject([false]), false);
    expect(screen.getByRole('button', { name: 'Purge Curse' }).classList.contains('btn-primary')).toBe(false);
  });
});
