import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import fc from 'fast-check';
import { BurdenPanel } from './BurdenPanel';
import { burdenStats } from '../utils/burdenStats';
import type { Subject } from '../types';

const topicArb = fc.record({
  id: fc.uuid(),
  name: fc.string({ minLength: 1, maxLength: 10 }),
  studied: fc.boolean(),
});

const subjectArb: fc.Arbitrary<Subject> = fc.record({
  id: fc.uuid(),
  name: fc.string({ minLength: 1, maxLength: 10 }),
  examDate: fc.constant('2025-10-31'),
  topics: fc.array(topicArb, { maxLength: 5 }),
  curseLevel: fc.integer({ min: 0, max: 100 }),
});

describe('BurdenPanel property tests', () => {
  // Feature: witching-hour-page, Property 8: Rendered progress bar attributes mirror burden stats
  // **Validates: Requirements 3.6**
  it('progress bar attributes and text mirror burdenStats percent', () => {
    fc.assert(
      fc.property(fc.array(subjectArb, { maxLength: 4 }), (subjects) => {
        const { percent } = burdenStats(subjects);
        const { unmount } = render(<BurdenPanel subjects={subjects} />);
        try {
          const bar = screen.getByRole('progressbar');
          expect(bar.getAttribute('aria-valuemin')).toBe('0');
          expect(bar.getAttribute('aria-valuemax')).toBe('100');
          expect(bar.getAttribute('aria-valuenow')).toBe(String(percent));
          expect(screen.getByText(`${percent}% Banished`)).toBeTruthy();
        } finally {
          unmount();
        }
      }),
      { numRuns: 50 },
    );
  }, 30000);
});
