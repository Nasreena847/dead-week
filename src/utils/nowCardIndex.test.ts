import { describe, it, expect } from 'vitest';
import { nowCardIndex } from './nowCardIndex';

// Seven consecutive UTC days, 2025-01-06 .. 2025-01-12, at midnight UTC.
const week: Date[] = Array.from(
  { length: 7 },
  (_, i) => new Date(Date.UTC(2025, 0, 6 + i)),
);

describe('nowCardIndex', () => {
  it.each([0, 1, 2, 3, 4, 5, 6])('returns %i when now is on that week day', (i) => {
    const now = new Date(Date.UTC(2025, 0, 6 + i, 13, 45, 12));
    expect(nowCardIndex(week, now)).toBe(i);
  });

  it('returns -1 when now is before the week', () => {
    expect(nowCardIndex(week, new Date(Date.UTC(2025, 0, 5, 12)))).toBe(-1);
  });

  it('returns -1 when now is after the week', () => {
    expect(nowCardIndex(week, new Date(Date.UTC(2025, 0, 13, 12)))).toBe(-1);
  });

  it('treats 23:59:59.999 UTC as the same day', () => {
    expect(nowCardIndex(week, new Date(Date.UTC(2025, 0, 8, 23, 59, 59, 999)))).toBe(2);
  });

  it('treats 00:00:00.000 UTC as the start of the next day', () => {
    expect(nowCardIndex(week, new Date(Date.UTC(2025, 0, 9, 0, 0, 0, 0)))).toBe(3);
  });

  it('returns -1 just after the last day ends and just before the first begins', () => {
    expect(nowCardIndex(week, new Date(Date.UTC(2025, 0, 13, 0, 0, 0, 0)))).toBe(-1);
    expect(nowCardIndex(week, new Date(Date.UTC(2025, 0, 5, 23, 59, 59, 999)))).toBe(-1);
  });

  it('returns -1 for an empty week', () => {
    expect(nowCardIndex([], new Date(Date.UTC(2025, 0, 8)))).toBe(-1);
  });
});
