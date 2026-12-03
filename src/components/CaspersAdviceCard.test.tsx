import { afterEach, describe, it, expect } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { Subject } from '../types';
import { CaspersAdviceCard, ADVICE_TEMPLATES, INVITATION_ADVICE } from './CaspersAdviceCard';

function subject(id: string, name: string, curseLevel: number): Subject {
  return { id, name, examDate: '2030-01-01', topics: [], curseLevel };
}

const subjects = [
  subject('1', 'Chemistry', 20),
  subject('2', 'Necromancy', 90),
  subject('3', 'History', 50),
];

function getAdvice(container: HTMLElement): HTMLElement {
  return container.querySelector('[aria-live="polite"]') as HTMLElement;
}

describe('CaspersAdviceCard', () => {
  afterEach(cleanup);

  it('names the highest-doom subject in the advice', () => {
    const { container } = render(<CaspersAdviceCard subjects={subjects} />);
    const text = getAdvice(container).textContent ?? '';
    expect(text).toContain('Necromancy');
    expect(text).not.toContain('Chemistry');
    expect(text).not.toContain('{name}');
  });

  it('cycles through at least 3 distinct messages and wraps', async () => {
    const user = userEvent.setup();
    const { container } = render(<CaspersAdviceCard subjects={subjects} />);
    const button = screen.getByRole('button', { name: /consult casper/i });
    const seen: string[] = [getAdvice(container).textContent ?? ''];
    for (let i = 0; i < ADVICE_TEMPLATES.length; i++) {
      await user.click(button);
      seen.push(getAdvice(container).textContent ?? '');
    }
    expect(new Set(seen.slice(0, ADVICE_TEMPLATES.length)).size).toBeGreaterThanOrEqual(3);
    // After a full cycle the first message returns.
    expect(seen[ADVICE_TEMPLATES.length]).toBe(seen[0]);
  });

  it('marks the advice region aria-live="polite"', () => {
    const { container } = render(<CaspersAdviceCard subjects={subjects} />);
    expect(getAdvice(container)).not.toBeNull();
    expect(getAdvice(container).getAttribute('aria-live')).toBe('polite');
  });

  it('shows the invitation advice when there are no subjects', () => {
    const { container } = render(<CaspersAdviceCard subjects={[]} />);
    expect(getAdvice(container).textContent).toContain(INVITATION_ADVICE);
  });
});
