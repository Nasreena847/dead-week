import { afterEach, describe, it } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';
import fc from 'fast-check';
import { AddSubjectForm } from './AddSubjectForm';
import { AddTopicForm } from './AddTopicForm';

const opts = { numRuns: 100 };

// Names: empty, whitespace-only, too long, or valid
const nameArb = fc.oneof(
  fc.constant(''),
  fc.array(fc.constantFrom(' ', '\t'), { maxLength: 5 }).map((a) => a.join('')),
  fc.integer({ min: 101, max: 130 }).map((n) => 'a'.repeat(n)),
  fc.stringMatching(/^[A-Za-z][A-Za-z0-9 ]{0,30}$/),
);

// Dates: empty or a valid yyyy-mm-dd string
const dateArb = fc.oneof(
  fc.constant(''),
  fc
    .tuple(fc.integer({ min: 2000, max: 2099 }), fc.integer({ min: 1, max: 12 }), fc.integer({ min: 1, max: 28 }))
    .map(([y, m, d]) => `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`),
);

// 0-2 distinct topics
const topicsArb = fc.uniqueArray(fc.stringMatching(/^[a-z]{1,10}$/), { maxLength: 2 });

describe('AddSubjectForm properties', () => {
  afterEach(cleanup);

  // Feature: ui-overhaul, Property 1: Form errors are adjacent for all invalid submissions
  // **Validates: Requirements 3.5**
  it('Property 1: each failing field has an adjacent visible error', () => {
    fc.assert(
      fc.property(nameArb, dateArb, topicsArb, (name, date, topics) => {
        const { container, unmount } = render(<AddSubjectForm onAdd={() => {}} />);
        const q = (sel: string) => container.querySelector<HTMLInputElement>(sel)!;

        fireEvent.change(q('#subject-name'), { target: { value: name } });
        fireEvent.change(q('#exam-date'), { target: { value: date } });
        for (const t of topics) {
          fireEvent.change(q('#topic-input'), { target: { value: t } });
          fireEvent.click(container.querySelector('button[aria-label="Add topic"]')!);
        }
        fireEvent.submit(container.querySelector('form')!);

        const failing: Array<[string, boolean]> = [
          ['#subject-name', name.trim().length === 0 || name.length > 100],
          ['#exam-date', date === ''],
          ['#topic-input', topics.length === 0],
        ];

        let ok = true;
        for (const [sel, fails] of failing) {
          if (!fails) continue;
          const field = q(sel).closest('.form-field');
          const err = field?.querySelector('.field-error[role="alert"]');
          if (!err || !err.textContent) ok = false;
        }
        unmount();
        return ok;
      }),
      opts,
    );
  });

  // Feature: ui-overhaul, Property 15: All form inputs have an accessible label
  // **Validates: Requirements 14.3**
  it('Property 15: every input has an accessible label', () => {
    const forms = [
      () => <AddSubjectForm onAdd={() => {}} />,
      (existing: string[]) => <AddTopicForm existingTopics={existing} onAdd={() => {}} />,
    ];
    fc.assert(
      fc.property(
        fc.constantFrom(0, 1),
        fc.array(fc.stringMatching(/^[a-z]{1,8}$/), { maxLength: 3 }),
        (which, existing) => {
          const { container, unmount } = render(forms[which](existing));
          const inputs = Array.from(container.querySelectorAll('input'));
          const ok =
            inputs.length > 0 &&
            inputs.every((input) => {
              if ((input.getAttribute('aria-label') ?? '').trim() !== '') return true;
              if (!input.id) return false;
              return Array.from(container.querySelectorAll('label')).some(
                (l) => l.htmlFor === input.id && (l.textContent ?? '').trim() !== '',
              );
            });
          unmount();
          return ok;
        },
      ),
      opts,
    );
  });
});
