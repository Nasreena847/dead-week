import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { AggregateDoomMeter } from './AggregateDoomMeter';
import type { Subject } from '../types';

const NOW = new Date('2025-10-30T00:00:00Z');

function subject(id: string, curseLevel: number, examDate: string, studied: boolean[] = []): Subject {
  return {
    id,
    name: `Subject ${id}`,
    examDate,
    curseLevel,
    topics: studied.map((s, i) => ({ id: `${id}-${i}`, name: `T${i}`, studied: s })),
  };
}

/** Finds the <dd> value paired with a <dt> label. */
function statValue(label: string): string {
  const dt = screen.getByText(label, { selector: 'dt' });
  return dt.nextElementSibling?.textContent ?? '';
}

describe('AggregateDoomMeter', () => {
  afterEach(cleanup);

  it('shows STIRRING at aggregate 79 and IMMINENT PERIL at 80', () => {
    const { unmount } = render(
      <AggregateDoomMeter subjects={[subject('a', 79, '2025-11-05')]} now={NOW} />,
    );
    expect(screen.getByText('STIRRING')).toBeTruthy();
    expect(screen.queryByText('IMMINENT PERIL')).toBeNull();
    expect(screen.getByText('79% DOOM')).toBeTruthy();
    unmount();

    render(<AggregateDoomMeter subjects={[subject('a', 80, '2025-11-05')]} now={NOW} />);
    expect(screen.getByText('IMMINENT PERIL')).toBeTruthy();
    expect(screen.queryByText('STIRRING')).toBeNull();
  });

  it('exposes the bar as a progressbar with ARIA values and label', () => {
    render(
      <AggregateDoomMeter
        subjects={[subject('a', 40, '2025-11-05'), subject('b', 61, '2025-11-06')]}
        now={NOW}
      />,
    );
    const bar = screen.getByRole('progressbar');
    expect(bar.getAttribute('aria-valuemin')).toBe('0');
    expect(bar.getAttribute('aria-valuemax')).toBe('100');
    // mean(40, 61) = 50.5 -> 51
    expect(bar.getAttribute('aria-valuenow')).toBe('51');
    expect(screen.getByText('Aggregate Doom Meter')).toBeTruthy();
    expect(screen.getByText('Spectral Serenity (0%)')).toBeTruthy();
    expect(screen.getByText('Critical Mass Reached (80%+)')).toBeTruthy();
    expect(screen.getByText('Total Cataclysm (100%)')).toBeTruthy();
  });

  it('shows the four mini stats', () => {
    render(
      <AggregateDoomMeter
        subjects={[
          // 48 hours after NOW
          subject('a', 60, '2025-11-01', [true, false, false]),
          subject('b', 40, '2025-11-10', [false]),
        ]}
        now={NOW}
      />,
    );
    expect(statValue('First R.I.P.')).toBe('48h');
    expect(statValue('Rites Unfinished')).toBe('3');
    expect(statValue('Survival Odds')).toBe('50%');
    expect(statValue('Subjects Entombed')).toBe('2');
  });

  it('handles zero subjects', () => {
    render(<AggregateDoomMeter subjects={[]} now={NOW} />);
    expect(screen.getByText('0% DOOM')).toBeTruthy();
    expect(statValue('Survival Odds')).toBe('100%');
    expect(statValue('First R.I.P.')).toBe('—');
    expect(statValue('Subjects Entombed')).toBe('0');
    expect(screen.getByRole('progressbar').getAttribute('aria-valuenow')).toBe('0');
  });

  it('shows an em dash for First R.I.P. when no exam is in the future', () => {
    render(<AggregateDoomMeter subjects={[subject('a', 30, '2025-01-01', [false])]} now={NOW} />);
    expect(statValue('First R.I.P.')).toBe('—');
    expect(statValue('Rites Unfinished')).toBe('1');
  });
});
