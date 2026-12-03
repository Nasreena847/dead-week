import { useEffect, type RefObject } from 'react';
import { nextFocusIndex } from '../utils/keyboard';

const FOCUSABLE =
  'a[href], button, input, textarea, select, [tabindex]:not([tabindex="-1"])';

/** Focusable, enabled, non-hidden descendants in DOM order. */
function getFocusable(container: HTMLElement): HTMLElement[] {
  return Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
    (el) => !el.hasAttribute('disabled') && el.getAttribute('aria-hidden') !== 'true',
  );
}

/**
 * Traps Tab / Shift+Tab inside `containerRef` while `isOpen` is true.
 * Focuses the first focusable element on open. On close, returns focus to the
 * element that was focused at open time, or to `fallbackRef` if that element
 * is no longer in the document.
 */
export function useFocusTrap(
  containerRef: RefObject<HTMLElement | null>,
  isOpen: boolean,
  fallbackRef?: RefObject<HTMLElement | null>,
): void {
  useEffect(() => {
    if (!isOpen) return;
    const container = containerRef.current;
    if (!container) return;

    const opener = document.activeElement as HTMLElement | null;

    const initial = getFocusable(container);
    if (initial.length > 0) {
      initial[0].focus();
    } else {
      // Nothing focusable: keep focus on the container itself.
      if (!container.hasAttribute('tabindex')) container.setAttribute('tabindex', '-1');
      container.focus();
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return;
      const items = getFocusable(container);
      if (items.length === 0) {
        e.preventDefault();
        return;
      }
      const current = items.indexOf(document.activeElement as HTMLElement);
      // Focus outside the list: go to the first (Tab) or last (Shift+Tab) item.
      const next =
        current === -1
          ? e.shiftKey
            ? items.length - 1
            : 0
          : nextFocusIndex(current, items.length, e.shiftKey);
      e.preventDefault();
      items[next].focus();
    };

    document.addEventListener('keydown', onKeyDown);

    return () => {
      document.removeEventListener('keydown', onKeyDown);
      // `body` as opener means nothing meaningful had focus (e.g. the N shortcut).
      if (
        opener &&
        opener !== document.body &&
        opener.isConnected &&
        typeof opener.focus === 'function'
      ) {
        opener.focus();
      } else {
        fallbackRef?.current?.focus();
      }
    };
  }, [containerRef, isOpen, fallbackRef]);
}
