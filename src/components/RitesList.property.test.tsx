import { describe, it, expect, vi } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import fc from 'fast-check';
import type { Subject } from '../types';
import { sortByExamProximity } from '../utils/sortByExamProximity';
import { RitesList } from './RitesList';

const NOW = new Date('2025-10-20T12:00:00Z');
const DAY_MS = 86_400_000;
const TODAY_UTC = Math.floor(NOW.getTime() / DAY_MS) * DAY_MS;

// Subjects with unique names and real calendar dates 20 days either side of NOW
const subjectsArb = fc
  .array(
    fc.record({
      offset: fc.integer({ min: -20, max: 20 }),
      studied: fc.array(fc.boolean(), { maxLength: 3 }),
    }),
    { maxLength: 5 },
  )
  .map((items): Subject[] =>
    items.map((item, i) => ({
      id: `id-${i}`,
      name: `Subject${i}`,
      examDate: new Date(TODAY_UTC + item.offset * DAY_MS).toISOString().slice(0, 10),
      topics: item.studied.map((studied, j) => ({ id: `t-${i}-${j}`, name: `Topic${j}`, studied })),
      curseLevel: 50,
    })),
  );

function renderList(subjects: Subject[]) {
  return render(
    <RitesList
      subjects={subjects}
      now={NOW}
      onToggleTopic={vi.fn()}
      onOpenAddDrawer={vi.fn()}
      onToast={vi.fn()}
    />,
  );
}

describe('RitesList properties', () => {
  // Feature: witching-hour-page, Property 13: Rites list ordering and active count match reused helpers
  it('Property 13: Rites list ordering and active count match reused helpers', () => {
    // **Validates: Requirements 5.1, 5.2, 5.10**
    fc.assert(
      fc.property(subjectsArb, (subjects) => {
        const { container, unmount } = renderList(subjects);
        try {
          const expected = sortByExamProximity(
            subjects.filter((s) => !Number.isNaN(Date.parse(s.examDate))),
            NOW,
          );
          const rendered = Array.from(container.querySelectorAll('.exam-card__name')).map(
            (el) => el.textContent ?? '',
          );
          expect(rendered).toHaveLength(expected.length);
          expected.forEach((s, i) => expect(rendered[i].startsWith(`${s.name} (`)).toBe(true));

          const futureCount = subjects.filter((s) => Date.parse(s.examDate) >= TODAY_UTC).length;
          expect(container.querySelector('.rites-list__count')?.textContent).toBe(
            `${futureCount} Active Curses`,
          );
        } finally {
          unmount();
          cleanup();
        }
      }),
      { numRuns: 40 },
    );
  }, 60000);

  // Feature: witching-hour-page, Property 14: Exactly one Purge_Button is styled primary
  it('Property 14: Exactly one Purge_Button is styled primary', () => {
    // **Validates: Requirements 6.1**
    fc.assert(
      fc.property(subjectsArb, (subjects) => {
        const { container, unmount } = renderList(subjects);
        try {
          const hasUpcoming = subjects.some((s) => Date.parse(s.examDate) >= TODAY_UTC);
          const primary = container.querySelectorAll('.exam-card__purge.btn-primary');
          expect(primary).toHaveLength(hasUpcoming ? 1 : 0);

          if (hasUpcoming) {
            const first = sortByExamProximity(subjects, NOW).find(
              (s) => Date.parse(s.examDate) >= TODAY_UTC,
            )!;
            const card = primary[0].closest('.exam-card');
            expect(card?.querySelector('.exam-card__name')?.textContent?.startsWith(`${first.name} (`)).toBe(true);
          }
        } finally {
          unmount();
          cleanup();
        }
      }),
      { numRuns: 40 },
    );
  }, 60000);
});
