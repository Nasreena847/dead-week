/** Next tab index: Left/Right move by one with wraparound, Home/End jump to the bounds. */
export function moveTabIndex(
  current: number,
  key: 'ArrowLeft' | 'ArrowRight' | 'Home' | 'End',
  count: number,
): number {
  if (count <= 0) return 0;
  switch (key) {
    case 'ArrowLeft':
      return (current - 1 + count) % count;
    case 'ArrowRight':
      return (current + 1) % count;
    case 'Home':
      return 0;
    case 'End':
      return count - 1;
  }
}
