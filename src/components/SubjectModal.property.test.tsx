import { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import fc from 'fast-check';
import { SubjectModal } from './SubjectModal';
import type { SubjectDraft } from '../types';

// Feature: product-redesign-grave-ledger, Property 8: Submitted draft preserves entered values
// **Validates: Requirements 7.7**

/** Host that owns the open state, so we can close (via submit) and reopen the modal. */
function Host({ onAdd }: { onAdd(d: SubjectDraft): void }) {
  const [open, setOpen] = useState(true);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        reopen
      </button>
      <SubjectModal
        open={open}
        onClose={() => setOpen(false)}
        onAdd={onAdd}
        returnFocusTo={null}
      />
    </>
  );
}

const word = fc.stringMatching(/^[A-Za-z0-9]{1,8}$/);
// Words joined by single spaces: no leading/trailing whitespace, 1-100 chars.
const text = fc
  .array(word, { minLength: 1, maxLength: 3 })
  .map((parts) => parts.join(' '));
// Optional padding around the name to exercise trimming.
const paddedName = fc
  .tuple(fc.constantFrom('', ' ', '  '), text, fc.constantFrom('', ' ', '  '))
  .map(([a, n, b]) => ({ raw: a + n + b, trimmed: n }));
// Real calendar dates only.
const isoDate = fc
  .date({ min: new Date('2000-01-01T00:00:00Z'), max: new Date('2099-12-31T00:00:00Z'), noInvalidDate: true })
  .map((d) => d.toISOString().slice(0, 10));
// Case-insensitively distinct chips, possibly empty.
const chipList = fc.uniqueArray(text, {
  maxLength: 4,
  selector: (s) => s.toLowerCase(),
});

describe('SubjectModal property: submitted draft', () => {
  afterEach(cleanup);

  it('Property 8: calls onAdd once with the entered values, then fields and chips are empty', () => {
    fc.assert(
      fc.property(paddedName, isoDate, chipList, (name, date, chips) => {
        const onAdd = vi.fn();
        const { unmount } = render(<Host onAdd={onAdd} />);
        try {
          fireEvent.change(screen.getByLabelText('Subject name'), { target: { value: name.raw } });
          fireEvent.change(screen.getByLabelText('Exam date'), { target: { value: date } });
          for (const chip of chips) {
            fireEvent.change(screen.getByLabelText("Topics (optional)"), { target: { value: chip } });
            fireEvent.click(screen.getByRole('button', { name: 'Add topic' }));
          }
          fireEvent.click(screen.getByRole('button', { name: 'Carve Tombstone' }));

          expect(onAdd).toHaveBeenCalledTimes(1);
          expect(onAdd).toHaveBeenCalledWith({ name: name.trimmed, examDate: date, topics: chips });

          // Modal closed; reopening shows a blank form with no chips.
          expect(screen.queryByRole('dialog')).toBeNull();
          fireEvent.click(screen.getByRole('button', { name: 'reopen' }));
          expect((screen.getByLabelText('Subject name') as HTMLInputElement).value).toBe('');
          expect((screen.getByLabelText('Exam date') as HTMLInputElement).value).toBe('');
          expect((screen.getByLabelText("Topics (optional)") as HTMLInputElement).value).toBe('');
          expect(screen.queryByRole('list', { name: 'Topics added' })).toBeNull();
        } finally {
          unmount();
        }
      }),
      { numRuns: 100 },
    );
  }, 60000);
});
