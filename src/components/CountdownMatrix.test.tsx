import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { CountdownMatrix } from './CountdownMatrix';
import type { Subject } from '../types';

afterEach(cleanup);

const subject = (examDate: string): Subject => ({
  id: 's1',
  name: 'Necromancy',
  examDate,
  topics: [],
  curseLevel: 50,
});

const tiles = (c: HTMLElement) =>
  Array.from(c.querySelectorAll('.countdown-matrix__tile')).map((t) => t.textContent);

describe('CountdownMatrix', () => {
  it('renders the chips and label', () => {
    const { container } = render(
      <CountdownMatrix subjects={[subject('2025-12-15')]} now={new Date('2025-12-10T00:00:00Z')} reducedMotion={false} />,
    );
    const text = container.textContent ?? '';
    expect(text).toContain('TERM TERMINUS IMPENDING');
    expect(text).toContain('Curse Ward Active (Tier III)');
    expect(text).toContain('DOOM COUNTDOWN MATRIX');
  });

  it('shows digits for an exact 5-day gap', () => {
    const { container } = render(
      <CountdownMatrix subjects={[subject('2025-12-15')]} now={new Date('2025-12-10T00:00:00Z')} reducedMotion={false} />,
    );
    expect(tiles(container)).toEqual(['05', '00', '00', '00']);
    const units = Array.from(container.querySelectorAll('.countdown-matrix__unit')).map((u) => u.textContent);
    expect(units).toEqual(['DAYS', 'HOURS', 'MINS', 'SECS']);
  });

  it('shows digits for a partial gap', () => {
    // 4d 02h 03m 04s before 2025-12-15T00:00Z
    const { container } = render(
      <CountdownMatrix subjects={[subject('2025-12-15')]} now={new Date('2025-12-10T21:56:56Z')} reducedMotion={false} />,
    );
    expect(tiles(container)).toEqual(['04', '02', '03', '04']);
  });

  it('exposes one aria-label on the digit row and hides digit groups', () => {
    const { container } = render(
      <CountdownMatrix subjects={[subject('2025-12-15')]} now={new Date('2025-12-10T00:00:00Z')} reducedMotion={false} />,
    );
    const rows = container.querySelectorAll('[aria-label]');
    expect(rows).toHaveLength(1);
    expect(rows[0].getAttribute('aria-label')).toContain('Necromancy');
    expect(rows[0].classList.contains('countdown-matrix__digits')).toBe(true);
    const groups = container.querySelectorAll('.countdown-matrix__group');
    expect(groups).toHaveLength(4);
    groups.forEach((g) => expect(g.getAttribute('aria-hidden')).toBe('true'));
  });

  it('shows "No doom foretold", zeros and fallback range with no exams', () => {
    const { container } = render(
      <CountdownMatrix subjects={[]} now={new Date('2025-12-10T00:00:00Z')} reducedMotion={false} />,
    );
    expect(container.textContent).toContain('No doom foretold');
    expect(container.textContent).toContain('Dec 13–19');
    expect(tiles(container)).toEqual(['00', '00', '00', '00']);
    expect(container.querySelector('[aria-label]')?.getAttribute('aria-label')).toBe('No doom foretold');
  });

  it('shows zeros once the exam has passed', () => {
    const past = render(
      <CountdownMatrix subjects={[subject('2025-12-01')]} now={new Date('2025-12-10T00:00:00Z')} reducedMotion={false} />,
    );
    expect(tiles(past.container)).toEqual(['00', '00', '00', '00']);
    cleanup();
    // exam midnight already elapsed on the same UTC day
    const sameDay = render(
      <CountdownMatrix subjects={[subject('2025-12-10')]} now={new Date('2025-12-10T12:00:00Z')} reducedMotion={false} />,
    );
    expect(tiles(sameDay.container)).toEqual(['00', '00', '00', '00']);
  });

  it('omits tile--flip with reducedMotion and includes it otherwise', () => {
    const props = { subjects: [subject('2025-12-15')], now: new Date('2025-12-10T00:00:00Z') };
    const reduced = render(<CountdownMatrix {...props} reducedMotion={true} />);
    expect(reduced.container.querySelector('.countdown-matrix__tile--flip')).toBeNull();
    cleanup();
    const normal = render(<CountdownMatrix {...props} reducedMotion={false} />);
    expect(normal.container.querySelector('.countdown-matrix__tile--flip')).not.toBeNull();
  });

  it('renders children in the slot', () => {
    const { container } = render(
      <CountdownMatrix subjects={[]} now={new Date('2025-12-10T00:00:00Z')} reducedMotion={false}>
        <p>burden here</p>
      </CountdownMatrix>,
    );
    expect(container.querySelector('.countdown-matrix__slot')?.textContent).toBe('burden here');
  });
});
