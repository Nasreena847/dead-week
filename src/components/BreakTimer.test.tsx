import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BreakTimer } from './BreakTimer';

afterEach(cleanup);

function setup(running: boolean) {
  const onToggle = vi.fn();
  const onReset = vi.fn();
  render(<BreakTimer label="05:00" running={running} onToggle={onToggle} onReset={onReset} />);
  return { onToggle, onReset, user: userEvent.setup() };
}

describe('BreakTimer', () => {
  it('shows the BREAK TIMER heading and the time label', () => {
    setup(false);
    expect(screen.getByText('BREAK TIMER')).toBeTruthy();
    expect(screen.getByText('05:00')).toBeTruthy();
  });

  it('names the play button "Start break timer" when paused', () => {
    setup(false);
    expect(screen.getByRole('button', { name: 'Start break timer' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Pause break timer' })).toBeNull();
  });

  it('names the play button "Pause break timer" when running', () => {
    setup(true);
    expect(screen.getByRole('button', { name: 'Pause break timer' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Start break timer' })).toBeNull();
  });

  it('has a reset button named "Reset break timer"', () => {
    setup(false);
    expect(screen.getByRole('button', { name: 'Reset break timer' })).toBeTruthy();
  });

  it('fires onToggle and onReset when the buttons are clicked', async () => {
    const { onToggle, onReset, user } = setup(false);
    await user.click(screen.getByRole('button', { name: 'Start break timer' }));
    expect(onToggle).toHaveBeenCalledTimes(1);
    expect(onReset).not.toHaveBeenCalled();
    await user.click(screen.getByRole('button', { name: 'Reset break timer' }));
    expect(onReset).toHaveBeenCalledTimes(1);
  });
});
