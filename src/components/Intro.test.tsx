import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { Intro } from './Intro';
import { IntroErrorBoundary } from './IntroErrorBoundary';

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('Intro (motion)', () => {
  it('shows a visible, focusable Skip button', () => {
    render(<Intro onFinish={() => {}} reducedMotion={false} />);
    const skip = screen.getByRole('button', { name: 'Skip' });
    expect(skip).toBeTruthy();
    skip.focus();
    expect(document.activeElement).toBe(skip);
  });

  it('click on Skip calls onFinish once', () => {
    const onFinish = vi.fn();
    render(<Intro onFinish={onFinish} reducedMotion={false} />);
    fireEvent.click(screen.getByRole('button', { name: 'Skip' }));
    expect(onFinish).toHaveBeenCalledTimes(1);
  });

  it('Enter key skips once', () => {
    const onFinish = vi.fn();
    render(<Intro onFinish={onFinish} reducedMotion={false} />);
    fireEvent.keyDown(document, { key: 'Enter' });
    fireEvent.keyDown(document, { key: 'Enter' });
    expect(onFinish).toHaveBeenCalledTimes(1);
  });

  it('Space key skips once', () => {
    const onFinish = vi.fn();
    render(<Intro onFinish={onFinish} reducedMotion={false} />);
    fireEvent.keyDown(document, { key: ' ', code: 'Space' });
    expect(onFinish).toHaveBeenCalledTimes(1);
  });
});

describe('Intro (reduced motion)', () => {
  it('shows three lines and an Enter button with no timers', () => {
    vi.useFakeTimers();
    const onFinish = vi.fn();
    const { container } = render(<Intro onFinish={onFinish} reducedMotion />);
    expect(container.querySelectorAll('.intro-lines__line')).toHaveLength(3);
    expect(screen.getByRole('button', { name: 'Enter' })).toBeTruthy();
    expect(vi.getTimerCount()).toBe(0);
    vi.advanceTimersByTime(60_000);
    expect(onFinish).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Enter' }));
    expect(onFinish).toHaveBeenCalledTimes(1);
  });
});

describe('Intro storage', () => {
  it('never writes to localStorage', () => {
    const setItem = vi.spyOn(Storage.prototype, 'setItem');
    const onFinish = vi.fn();
    const { unmount } = render(<Intro onFinish={onFinish} reducedMotion={false} />);
    fireEvent.click(screen.getByRole('button', { name: 'Skip' }));
    unmount();
    render(<Intro onFinish={onFinish} reducedMotion />);
    fireEvent.click(screen.getByRole('button', { name: 'Enter' }));
    expect(setItem).not.toHaveBeenCalled();
  });
});

describe('IntroErrorBoundary', () => {
  it('calls onError when a child throws', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const onError = vi.fn();
    function Boom(): never {
      throw new Error('boom');
    }
    const { container } = render(
      <IntroErrorBoundary onError={onError}>
        <Boom />
      </IntroErrorBoundary>,
    );
    expect(onError).toHaveBeenCalledTimes(1);
    expect(container.innerHTML).toBe('');
  });
});
