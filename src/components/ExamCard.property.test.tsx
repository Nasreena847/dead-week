import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import fc from 'fast-check';
import { ExamCard } from './ExamCard';
import type { Subject } from '../types';

// Feature: witching-hour-page, Property 15: Purge button disables exactly when no unstudied topic remains
// **Validates: Requirements 6.2, 6.4, 6.5**
describe('ExamCard Purge button (property)', () => {
  it(
    'is disabled iff no unstudied topic remains; otherwise click toggles first unstudied once',
    () => {
      fc.assert(
        fc.property(fc.array(fc.boolean(), { maxLength: 6 }), (flags) => {
          const subject: Subject = {
            id: 'subject-1',
            name: 'Necromancy',
            examDate: '2030-10-31',
            topics: flags.map((studied, i) => ({ id: `t${i}`, name: `Topic ${i}`, studied })),
            curseLevel: 50,
          } as Subject;
          const firstUnstudied = subject.topics.find((t) => !t.studied);
          const onToggleTopic = vi.fn();
          const onToast = vi.fn();
          const { unmount } = render(
            <ExamCard
              subject={subject}
              now={new Date('2030-10-01T00:00:00Z')}
              isMostUrgent={false}
              onToggleTopic={onToggleTopic}
              onToast={onToast}
            />,
          );
          try {
            const button = screen.getByRole('button') as HTMLButtonElement;
            if (!firstUnstudied) {
              expect(button.disabled).toBe(true);
              expect(button.textContent).toBe('All rites performed');
              fireEvent.click(button);
              expect(onToggleTopic).not.toHaveBeenCalled();
              expect(onToast).not.toHaveBeenCalled();
            } else {
              expect(button.disabled).toBe(false);
              fireEvent.click(button);
              expect(onToggleTopic).toHaveBeenCalledTimes(1);
              expect(onToggleTopic).toHaveBeenCalledWith(subject.id, firstUnstudied.id);
              expect(onToast).toHaveBeenCalledTimes(1);
            }
          } finally {
            unmount();
          }
        }),
        { numRuns: 50 },
      );
    },
    30000,
  );
});
