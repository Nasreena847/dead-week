import { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { SubjectModal } from './SubjectModal';

afterEach(cleanup);

/** Text of the element(s) referenced by aria-describedby. */
function describedBy(el: HTMLElement): string {
  const ids = (el.getAttribute('aria-describedby') ?? '').split(' ').filter(Boolean);
  return ids.map((id) => document.getElementById(id)?.textContent ?? '').join(' ');
}

interface HarnessProps {
  onAdd?: (draft: unknown) => void;
  /** When true, the opener is removed from the DOM as the modal closes. */
  removeOpenerOnClose?: boolean;
}

/** Opener button + modal + a separate "New Subject" fallback button. */
function Harness({ onAdd = () => {}, removeOpenerOnClose = false }: HarnessProps) {
  const [open, setOpen] = useState(false);
  const [openerVisible, setOpenerVisible] = useState(true);
  const [fallback, setFallback] = useState<HTMLElement | null>(null);
  return (
    <div>
      {openerVisible && <button onClick={() => setOpen(true)}>Opener</button>}
      <button ref={setFallback}>Fallback</button>
      <SubjectModal
        open={open}
        onAdd={onAdd}
        returnFocusTo={fallback}
        onClose={() => {
          setOpen(false);
          if (removeOpenerOnClose) setOpenerVisible(false);
        }}
      />
    </div>
  );
}

async function openModal(props: HarnessProps = {}) {
  const user = userEvent.setup();
  render(<Harness {...props} />);
  await user.click(screen.getByRole('button', { name: 'Opener' }));
  return user;
}

describe('SubjectModal', () => {
  it('renders nothing while closed', () => {
    render(<Harness />);
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('exposes dialog ARIA attributes with a labelled, non-empty title', async () => {
    await openModal();
    const dialog = screen.getByRole('dialog');
    expect(dialog.getAttribute('aria-modal')).toBe('true');
    const titleId = dialog.getAttribute('aria-labelledby');
    expect(titleId).toBeTruthy();
    const title = document.getElementById(titleId!);
    expect(title).not.toBeNull();
    expect(title!.textContent!.trim().length).toBeGreaterThan(0);
  });

  it('moves focus to the first focusable element (Close) on open', async () => {
    await openModal();
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Close' }));
  });

  it('traps Tab and Shift+Tab inside the dialog', async () => {
    const user = await openModal();
    const first = screen.getByRole('button', { name: 'Close' });
    const last = screen.getByRole('button', { name: 'Carve Tombstone' });
    last.focus();
    await user.tab();
    expect(document.activeElement).toBe(first);
    await user.tab({ shift: true });
    expect(document.activeElement).toBe(last);
  });

  it('closes on Escape without calling onAdd', async () => {
    const onAdd = vi.fn();
    const user = await openModal({ onAdd });
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(onAdd).not.toHaveBeenCalled();
  });

  it('closes on backdrop click but not on panel click', async () => {
    const onAdd = vi.fn();
    const user = await openModal({ onAdd });
    await user.click(screen.getByRole('dialog'));
    expect(screen.getByRole('dialog')).not.toBeNull();
    await user.click(screen.getByRole('dialog').parentElement!);
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(onAdd).not.toHaveBeenCalled();
  });

  it('returns focus to the opener after Escape', async () => {
    const user = await openModal();
    await user.keyboard('{Escape}');
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Opener' }));
  });

  it('returns focus to the opener after a successful submit', async () => {
    const onAdd = vi.fn();
    const user = await openModal({ onAdd });
    await user.type(screen.getByLabelText('Subject name'), '  Necromancy ');
    await user.type(screen.getByLabelText('Exam date'), '2030-05-01');
    await user.click(screen.getByRole('button', { name: 'Carve Tombstone' }));
    expect(onAdd).toHaveBeenCalledWith({ name: 'Necromancy', examDate: '2030-05-01', topics: [] });
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Opener' }));
  });

  it('falls back to returnFocusTo when the opener left the DOM', async () => {
    const user = await openModal({ removeOpenerOnClose: true });
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('button', { name: 'Opener' })).toBeNull();
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Fallback' }));
  });

  it('shows name and date errors inline, keeps the modal open and preserves values', async () => {
    const onAdd = vi.fn();
    const user = await openModal({ onAdd });
    await user.type(screen.getByLabelText('Subject name'), '   ');
    await user.type(screen.getByLabelText('Topics (optional)'), 'Ghouls{Enter}');
    await user.click(screen.getByRole('button', { name: 'Carve Tombstone' }));

    expect(screen.getByRole('dialog')).not.toBeNull();
    expect(onAdd).not.toHaveBeenCalled();
    const nameInput = screen.getByLabelText('Subject name');
    const dateInput = screen.getByLabelText('Exam date');
    expect((nameInput as HTMLInputElement).value).toBe('   ');
    expect(describedBy(nameInput)).toMatch(/name/i);
    expect(describedBy(dateInput)).toMatch(/exam date/i);
    expect(screen.getByText('Ghouls')).not.toBeNull();
  });

  it('keeps entered name when only the date is invalid', async () => {
    const user = await openModal();
    await user.type(screen.getByLabelText('Subject name'), 'Alchemy');
    await user.click(screen.getByRole('button', { name: 'Carve Tombstone' }));
    expect((screen.getByLabelText('Subject name') as HTMLInputElement).value).toBe('Alchemy');
    expect(describedBy(screen.getByLabelText('Exam date'))).toMatch(/exam date/i);
    expect(screen.getByLabelText('Subject name').hasAttribute('aria-describedby')).toBe(false);
  });

  it('rejects a case-insensitive duplicate chip, shows an error and keeps the text', async () => {
    const user = await openModal();
    const topic = screen.getByLabelText('Topics (optional)');
    await user.type(topic, 'Ghouls{Enter}');
    expect((topic as HTMLInputElement).value).toBe('');
    await user.type(topic, 'ghouls');
    await user.click(screen.getByRole('button', { name: 'Add topic' }));
    expect((topic as HTMLInputElement).value).toBe('ghouls');
    expect(describedBy(topic)).toMatch(/already exists/i);
    expect(screen.getAllByRole('listitem')).toHaveLength(1);
    expect(document.activeElement).toBe(topic);
  });
});
