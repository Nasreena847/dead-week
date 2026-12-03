import { describe, it, expect, afterEach } from 'vitest';
import { render, cleanup } from '@testing-library/react';
import fc from 'fast-check';
import { CasperFamiliarCard } from './CasperFamiliarCard';
import { nearestExamSubject } from '../utils/witchingHour';
import { tMinusLabel } from '../utils/countdownParts';
import type { Subject } from '../types';

afterEach(cleanup);

const NOW = new Date('2025-10-20T12:00:00.000Z');
const DAY = 86_400_000;

/** Real calendar date (YYYY-MM-DD) `offset` days from NOW. */
function dateAt(offset: number): string {
  return new Date(NOW.getTime() + offset * DAY).toISOString().slice(0, 10);
}

/** Build subjects with unique names so name matching in the quote is unambiguous. */
function makeSubjects(offsets: number[]): Subject[] {
  return offsets.map((offset, i) => ({
    id: `id-${i}`,
    name: `Zxq${i}Subject`,
    examDate: dateAt(offset),
    topics: [],
    curseLevel: 0,
  }));
}

function renderQuote(subjects: Subject[]): { quote: string; unmount: () => void } {
  const { container, unmount } = render(
    <CasperFamiliarCard subjects={subjects} now={NOW} onToast={() => {}} />,
  );
  return { quote: container.querySelector('.casper-familiar__quote')?.textContent ?? '', unmount };
}

describe('CasperFamiliarCard property', () => {
  // Feature: witching-hour-page, Property 19: Casper quote names the real nearest exam
  // **Validates: Requirements 9.2**
  it('names the nearest exam and its T-minus when a future exam exists', () => {
    fc.assert(
      fc.property(
        fc.array(fc.integer({ min: -30, max: 200 }), { minLength: 1, maxLength: 5 }),
        fc.integer({ min: 0, max: 200 }),
        (offsets, futureOffset) => {
          // Guarantee at least one future exam.
          const subjects = makeSubjects([...offsets, futureOffset]);
          const exam = nearestExamSubject(subjects, NOW);
          expect(exam).not.toBeNull();
          const { quote, unmount } = renderQuote(subjects);
          try {
            const ms = Math.max(0, Date.parse(exam!.examDate) - NOW.getTime());
            expect(quote).toContain(exam!.name);
            expect(quote).toContain(tMinusLabel(ms));
          } finally {
            unmount();
          }
        },
      ),
      { numRuns: 50 },
    );
  }, 30000);

  it('shows the carve prompt when there is no upcoming exam', () => {
    fc.assert(
      fc.property(
        fc.array(fc.integer({ min: -200, max: -1 }), { maxLength: 4 }),
        (offsets) => {
          const subjects = makeSubjects(offsets);
          const { quote, unmount } = renderQuote(subjects);
          try {
            expect(quote).toContain('Carve a tombstone');
            for (const s of subjects) expect(quote).not.toContain(s.name);
          } finally {
            unmount();
          }
        },
      ),
      { numRuns: 50 },
    );
  }, 30000);
});
