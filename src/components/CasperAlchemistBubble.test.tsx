// Tests for CasperAlchemistBubble. Validates: Requirements 6.1, 6.4
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { CasperAlchemistBubble } from './CasperAlchemistBubble';

afterEach(cleanup);

const TOSS = 'Toss 3 cursed reagents into the pot before the brew boils over!';
const BREW = 'The brew is ready. Hit the Brew Potion button!';

describe('CasperAlchemistBubble', () => {
  it.each([0, 1, 2])('shows the toss message at filledCount %i', (n) => {
    render(<CasperAlchemistBubble filledCount={n} />);
    expect(screen.getByRole('status').textContent).toBe(TOSS);
  });

  it('shows the brew prompt at filledCount 3', () => {
    render(<CasperAlchemistBubble filledCount={3} />);
    expect(screen.getByRole('status').textContent).toBe(BREW);
  });

  it('exposes role="status" and aria-live="polite"', () => {
    render(<CasperAlchemistBubble filledCount={0} />);
    const bubble = screen.getByRole('status');
    expect(bubble.getAttribute('role')).toBe('status');
    expect(bubble.getAttribute('aria-live')).toBe('polite');
  });
});
