import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, render } from '@testing-library/react';
import { XpPopup, XP_POPUP_MS } from './XpPopup';

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe('XpPopup', () => {
  it('shows +N XP and disappears after 1.5s, calling onDone', () => {
    vi.useFakeTimers();
    const onDone = vi.fn();
    const { container } = render(<XpPopup amount={10} onDone={onDone} />);
    expect(container.textContent).toBe('+10 XP');
    act(() => {
      vi.advanceTimersByTime(XP_POPUP_MS);
    });
    expect(container.querySelector('.wisp-xp')).toBeNull();
    expect(onDone).toHaveBeenCalledTimes(1);
  });
});
