/** True when the element accepts typed text or a selection, so N must not hijack it. */
function isTextEntry(el: Element | null): boolean {
  if (!el) return false;
  const tag = el.tagName.toLowerCase();
  if (tag === 'input' || tag === 'textarea' || tag === 'select') return true;
  const editable = (el as HTMLElement).isContentEditable;
  if (editable) return true;
  // jsdom does not compute isContentEditable, so also check the attribute.
  const attr = el.getAttribute('contenteditable');
  return attr !== null && attr.toLowerCase() !== 'false';
}

/** Whether a keydown should open the New Subject modal (the N shortcut). */
export function shouldOpenOnN(
  e: { key: string; ctrlKey: boolean; altKey: boolean; metaKey: boolean },
  active: Element | null,
  modalOpen: boolean,
): boolean {
  if (e.key !== 'n' && e.key !== 'N') return false;
  if (e.ctrlKey || e.altKey || e.metaKey) return false;
  if (modalOpen) return false;
  return !isTextEntry(active);
}

/** Next focus index when tabbing inside a trap; wraps at both ends. */
export function nextFocusIndex(current: number, count: number, shift: boolean): number {
  if (count <= 0) return 0;
  const step = shift ? -1 : 1;
  return (((current + step) % count) + count) % count;
}
