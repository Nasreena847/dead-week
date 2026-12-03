import { describe, it, expect, afterEach } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import DayCard from './DayCard';
import { dayTheme } from '../utils/moonCycle';
import type { Subject } from '../types';

afterEach(cleanup);

const DATE = new Date('2025-10-31T00:00:00Z');
const HOUR = 3600 * 1000;

function makeSubject(examDate: string): Subject {
  return { id: 's1', name: 'Necromancy 101', examDate, topics: [], curseLevel: 50 };
}

function renderCard(props: Partial<React.ComponentProps<typeof DayCard>> = {}) {
  const utils = render(
    <ul>
      <DayCard
        date={DATE}
        now={new Date('2025-10-20T00:00:00Z')}
        examSubject={null}
        examLabel={null}
        isFinal={false}
        isToday={false}
        {...props}
      />
    </ul>,
  );
  return { ...utils, card: utils.container.querySelector('li') as HTMLElement };
}

describe('DayCard', () => {
  it('shows NOW badge and today class when isToday', () => {
    const { card, container } = renderCard({ isToday: true });
    expect(container.querySelector('.day-card__now-badge')?.textContent).toBe('NOW');
    expect(card.classList.contains('day-card--now')).toBe(true);
  });

  it('has no NOW badge when not today', () => {
    const { card, container } = renderCard();
    expect(container.querySelector('.day-card__now-badge')).toBeNull();
    expect(card.classList.contains('day-card--now')).toBe(false);
  });

  it('shows exam label and subject name on exam days', () => {
    const { container } = renderCard({
      examSubject: makeSubject('2025-10-31T00:00:00Z'),
      examLabel: 'EXAM II',
    });
    expect(container.querySelector('.day-card__exam-label')?.textContent).toBe('EXAM II');
    expect(container.querySelector('.day-card__title')?.textContent).toBe('Necromancy 101');
  });

  it('shows FINAL EXEC with medal and final class for the final exam', () => {
    const { card, container } = renderCard({
      examSubject: makeSubject('2025-10-31T00:00:00Z'),
      examLabel: 'EXAM III',
      isFinal: true,
    });
    expect(container.querySelector('.day-card__exam-label')?.textContent).toBe('FINAL EXEC');
    expect(card.classList.contains('day-card--final')).toBe(true);
    // Medal icon is the only one containing a <circle>
    expect(container.querySelector('.day-card__icon circle')).not.toBeNull();
  });

  it('applies urgent class when the exam is under 48h away', () => {
    const now = new Date(DATE.getTime() - 10 * HOUR);
    const { card } = renderCard({
      now,
      examSubject: makeSubject(DATE.toISOString()),
      examLabel: 'EXAM I',
    });
    expect(card.classList.contains('day-card--urgent')).toBe(true);
  });

  it('does not apply urgent class when the exam is 48h or more away', () => {
    const now = new Date(DATE.getTime() - 48 * HOUR);
    const { card } = renderCard({
      now,
      examSubject: makeSubject(DATE.toISOString()),
      examLabel: 'EXAM I',
    });
    expect(card.classList.contains('day-card--urgent')).toBe(false);
  });

  it('shows the mock vigil label on non-exam days', () => {
    const { container } = renderCard();
    expect(container.querySelector('.day-card__pill')?.textContent).toBe(dayTheme(DATE).vigilLabel);
    expect(container.querySelector('.day-card__exam-label')).toBeNull();
  });

  it('is focusable with tabIndex 0', () => {
    const { card } = renderCard();
    expect(card.tabIndex).toBe(0);
    card.focus();
    expect(document.activeElement).toBe(card);
  });
});
