import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, renderHook } from '@testing-library/react';
import { useRef } from 'react';
import { usePrefersReducedMotion } from './usePrefersReducedMotion';
import { useIntroPhase } from './useIntroPhase';
import { useFocusTrap } from './useFocusTrap';
import { INTRO_PHASES } from '../utils/introTimeline';

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('usePrefersReducedMotion', () => {
  const stub = (matches: boolean) =>
    vi.stubGlobal('matchMedia', () => ({
      matches,
      addEventListener: () => {},
      removeEventListener: () => {},
    }));

  it('returns true when the query matches', () => {
    stub(true);
    expect(renderHook(() => usePrefersReducedMotion()).result.current).toBe(true);
  });

  it('returns false when the query does not match', () => {
    stub(false);
    expect(renderHook(() => usePrefersReducedMotion()).result.current).toBe(false);
  });

  it('returns false when matchMedia is missing', () => {
    vi.stubGlobal('matchMedia', undefined);
    expect(renderHook(() => usePrefersReducedMotion()).result.current).toBe(false);
  });

  it('returns false when matchMedia throws', () => {
    vi.stubGlobal('matchMedia', () => {
      throw new Error('boom');
    });
    expect(renderHook(() => usePrefersReducedMotion()).result.current).toBe(false);
  });
});

describe('useIntroPhase', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  it('walks the phases in order and finishes once', () => {
    const onFinish = vi.fn();
    const { result } = renderHook(() => useIntroPhase({ reducedMotion: false, onFinish }));
    expect(result.current.phase).toBe(INTRO_PHASES[0].phase);
    let elapsed = 0;
    INTRO_PHASES.forEach((p, i) => {
      elapsed += p.ms;
      act(() => {
        vi.advanceTimersByTime(i === 0 ? p.ms : p.ms);
      });
      const next = INTRO_PHASES[i + 1]?.phase ?? 'done';
      expect(result.current.phase).toBe(next);
    });
    expect(elapsed).toBeGreaterThan(0);
    expect(onFinish).toHaveBeenCalledTimes(1);
  });

  it('finish() clears timers and calls onFinish once', () => {
    const onFinish = vi.fn();
    const { result } = renderHook(() => useIntroPhase({ reducedMotion: false, onFinish }));
    act(() => result.current.finish());
    expect(result.current.phase).toBe('done');
    expect(vi.getTimerCount()).toBe(0);
    act(() => {
      vi.advanceTimersByTime(10000);
    });
    expect(onFinish).toHaveBeenCalledTimes(1);
  });

  it('starts no timers under reduced motion and shows the write frame', () => {
    const { result } = renderHook(() =>
      useIntroPhase({ reducedMotion: true, onFinish: () => {} }),
    );
    expect(result.current.phase).toBe('write');
    expect(vi.getTimerCount()).toBe(0);
  });

  it('never calls localStorage.setItem', () => {
    const spy = vi.spyOn(Storage.prototype, 'setItem');
    const { result } = renderHook(() =>
      useIntroPhase({ reducedMotion: false, onFinish: () => {} }),
    );
    act(() => {
      vi.advanceTimersByTime(10000);
    });
    act(() => result.current.finish());
    expect(spy).not.toHaveBeenCalled();
  });
});

describe('useFocusTrap', () => {
  function Harness({ open, withFallback = false }: { open: boolean; withFallback?: boolean }) {
    const ref = useRef<HTMLDivElement>(null);
    const fallback = useRef<HTMLButtonElement>(null);
    useFocusTrap(ref, open, withFallback ? fallback : undefined);
    return (
      <div>
        <button data-testid="opener">opener</button>
        <button ref={fallback} data-testid="fallback">fallback</button>
        {open && (
          <div ref={ref}>
            <button data-testid="first">first</button>
            <button data-testid="middle">middle</button>
            <button data-testid="last">last</button>
          </div>
        )}
      </div>
    );
  }

  // The hook reads the ref in an effect, so the container must exist when isOpen flips.
  function open(props: { withFallback?: boolean } = {}) {
    const utils = render(<Harness open={false} {...props} />);
    const opener = utils.getByTestId('opener');
    opener.focus();
    utils.rerender(<Harness open {...props} />);
    return { ...utils, opener };
  }

  it('focuses the first element on open and wraps Tab forward', () => {
    const { getByTestId } = open();
    expect(document.activeElement).toBe(getByTestId('first'));
    getByTestId('last').focus();
    fireEvent.keyDown(document, { key: 'Tab' });
    expect(document.activeElement).toBe(getByTestId('first'));
  });

  it('wraps Shift+Tab backward from the first element', () => {
    const { getByTestId } = open();
    fireEvent.keyDown(document, { key: 'Tab', shiftKey: true });
    expect(document.activeElement).toBe(getByTestId('last'));
  });

  it('returns focus to the opener on close', () => {
    const { rerender, opener } = open();
    rerender(<Harness open={false} />);
    expect(document.activeElement).toBe(opener);
  });

  it('focuses the fallback when the opener was removed', () => {
    const utils = render(<Harness open={false} withFallback />);
    // A temporary opener that is removed while the trap is open.
    const temp = document.createElement('button');
    document.body.appendChild(temp);
    temp.focus();
    utils.rerender(<Harness open withFallback />);
    temp.remove();
    utils.rerender(<Harness open={false} withFallback />);
    expect(document.activeElement).toBe(utils.getByTestId('fallback'));
  });
});
