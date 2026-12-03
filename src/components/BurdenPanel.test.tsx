import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { BurdenPanel } from './BurdenPanel';
import type { Subject } from '../types';

function subject(id: string, studied: boolean[]): Subject {
  return {
    id,
    name: `Subject ${id}`,
    examDate: '2025-11-05',
    curseLevel: 50,
    topics: studied.map((s, i) => ({ id: `${id}-${i}`, name: `T${i}`, studied: s })),
  };
}

describe('BurdenPanel', () => {
  afterEach(cleanup);

  it('shows real values derived from subjects', () => {
    // 4 topics, 2 studied -> 50%; only subject a still has unstudied topics
    render(<BurdenPanel subjects={[subject('a', [true, false, false]), subject('b', [true])]} />);

    expect(screen.getByText('Curse Burden Dispelled')).toBeTruthy();
    expect(screen.getByText('50% Banished')).toBeTruthy();
    expect(screen.getByText('2 Rituals Purged')).toBeTruthy();
    expect(screen.getByText('1 Doom Milestones Left')).toBeTruthy();

    const bar = screen.getByRole('progressbar');
    expect(bar.getAttribute('aria-valuemin')).toBe('0');
    expect(bar.getAttribute('aria-valuemax')).toBe('100');
    expect(bar.getAttribute('aria-valuenow')).toBe('50');
  });

  it('falls back to mock 64% / 9 / 5 when there are no topics', () => {
    render(<BurdenPanel subjects={[subject('a', [])]} />);

    expect(screen.getByText('64% Banished')).toBeTruthy();
    expect(screen.getByText('9 Rituals Purged')).toBeTruthy();
    expect(screen.getByText('5 Doom Milestones Left')).toBeTruthy();
    expect(screen.getByRole('progressbar').getAttribute('aria-valuenow')).toBe('64');
  });

  it('falls back to mock values with an empty subject list', () => {
    render(<BurdenPanel subjects={[]} />);

    expect(screen.getByText('64% Banished')).toBeTruthy();
    expect(screen.getByRole('progressbar').getAttribute('aria-valuenow')).toBe('64');
  });
});
