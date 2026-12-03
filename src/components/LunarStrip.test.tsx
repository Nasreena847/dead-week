import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import LunarStrip from './LunarStrip';
import type { Subject } from '../types';

afterEach(cleanup);

const subject = (id: string, name: string, examDate: string): Subject => ({
  id,
  name,
  examDate,
  topics: [],
  curseLevel: 50,
});

const now = new Date('2025-10-30T12:00:00Z');
const subjects = [
  subject('1', 'Necromancy', '2025-10-31'),
  subject('2', 'Alchemy', '2025-11-02'),
  subject('3', 'Divination', '2025-11-04'),
];

describe('LunarStrip', () => {
  it('renders heading, sub label, alert and seven cards', () => {
    render(<LunarStrip subjects={subjects} now={now} />);
    expect(screen.getByRole('heading', { name: 'Cursed Lunar Cycle' })).toBeTruthy();
    expect(screen.getByText('Dead Week Observance Grid')).toBeTruthy();
    expect(screen.getByText('Active Bell Toll Alert')).toBeTruthy();
    expect(screen.getAllByRole('listitem')).toHaveLength(7);
  });

  it('labels exam days with ordinals and real subject names, final day as FINAL EXEC', () => {
    render(<LunarStrip subjects={subjects} now={now} />);
    expect(screen.getByText('EXAM I')).toBeTruthy();
    expect(screen.getByText('EXAM II')).toBeTruthy();
    // Last exam day shows FINAL EXEC, with its ordinal alongside.
    expect(screen.getByText('FINAL EXEC')).toBeTruthy();
    expect(screen.getByText('EXAM III')).toBeTruthy();
    expect(screen.getByText('Necromancy')).toBeTruthy();
    expect(screen.getByText('Alchemy')).toBeTruthy();
    expect(screen.getByText('Divination')).toBeTruthy();
  });

  it('with no exams starts today, shows seven cards, no exam labels, and NOW badge on today', () => {
    const { container } = render(<LunarStrip subjects={[]} now={now} />);
    const cards = screen.getAllByRole('listitem');
    expect(cards).toHaveLength(7);
    expect(container.textContent).not.toMatch(/EXAM I|FINAL EXEC/);
    expect(screen.getAllByText('NOW')).toHaveLength(1);
    expect(cards[0].className).toContain('day-card--now');
    expect(cards[0].getAttribute('aria-label')).toContain('OCT 30');
  });

  it('exposes a labelled, focusable scroller region', () => {
    render(<LunarStrip subjects={subjects} now={now} />);
    const region = screen.getByRole('region', { name: /scroll horizontally/i });
    expect(region.getAttribute('aria-label')).toBeTruthy();
    expect(region.getAttribute('tabindex')).toBe('0');
  });
});
