import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { CasperFamiliarCard } from './CasperFamiliarCard';
import type { Subject } from '../types';

afterEach(cleanup);

const NOW = new Date('2025-10-30T12:00:00Z');

function makeSubject(id: string, name: string, examDate: string): Subject {
  return { id, name, examDate, topics: [], curseLevel: 50 };
}

function setup(subjects: Subject[]) {
  const onToast = vi.fn();
  const utils = render(<CasperFamiliarCard subjects={subjects} now={NOW} onToast={onToast} />);
  return { ...utils, onToast };
}

describe('CasperFamiliarCard', () => {
  it('shows the title and tag', () => {
    setup([]);
    expect(screen.getByText('Casper the Familiar')).toBeTruthy();
    expect(screen.getByText('Grimoire Guide')).toBeTruthy();
  });

  it('renders the quote in a polite live region', () => {
    const { container } = setup([]);
    expect(container.querySelector('.casper-familiar__quote')!.getAttribute('aria-live')).toBe('polite');
  });

  it('names the nearest upcoming exam subject with a T-minus value', () => {
    const { container } = setup([
      makeSubject('a', 'Alchemy', '2025-12-01'),
      makeSubject('b', 'Necromancy', '2025-11-01'),
      makeSubject('c', 'Past Rites', '2025-10-01'),
    ]);
    const quote = container.querySelector('.casper-familiar__quote')!.textContent!;
    expect(quote).toContain('Necromancy');
    expect(quote).not.toContain('Alchemy');
    expect(quote).not.toContain('Past Rites');
    // 2025-11-01T00:00Z is 36 hours after NOW
    expect(quote).toContain('T-minus 36h 0m');
  });

  it('prompts to carve a tombstone when there is no upcoming exam', () => {
    const { container } = setup([makeSubject('c', 'Past Rites', '2025-10-01')]);
    expect(container.querySelector('.casper-familiar__quote')!.textContent).toMatch(/carve a tombstone/i);
  });

  it('calls onToast once and writes nothing to localStorage when the ward button is clicked', () => {
    const setItem = vi.spyOn(Storage.prototype, 'setItem');
    const { onToast } = setup([makeSubject('b', 'Necromancy', '2025-11-01')]);
    fireEvent.click(screen.getByRole('button', { name: 'Grant +5% Mana Ward' }));
    expect(onToast).toHaveBeenCalledTimes(1);
    expect(typeof onToast.mock.calls[0][0]).toBe('string');
    expect(setItem).not.toHaveBeenCalled();
    setItem.mockRestore();
  });
});
