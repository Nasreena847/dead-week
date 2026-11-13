export interface Rect {
  left: number
  top: number
  width: number
  height: number
}

export interface BubblePlacement {
  /** Viewport x of the bubble's left edge. */
  left: number
  /** Viewport y of the bubble's top edge. */
  top: number
  /** Tail x, relative to the bubble's left edge. */
  tailX: number
  side: 'above' | 'below'
}

// Clamp that tolerates an inverted range (min wins) instead of returning garbage.
function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(value, max))
}

/** Pure: places the speech bubble next to Wisp, inside the viewport. */
export function placeBubble({
  wisp,
  bubble,
  viewport,
  margin = 8,
  gap = 8,
  tailInset = 16,
}: {
  wisp: Rect
  bubble: { width: number; height: number }
  viewport: { width: number; height: number }
  margin?: number
  gap?: number
  tailInset?: number
}): BubblePlacement {
  const wispCenterX = wisp.left + wisp.width / 2

  // Center on Wisp, then keep the whole bubble inside the viewport.
  const left = clamp(
    wispCenterX - bubble.width / 2,
    margin,
    viewport.width - bubble.width - margin,
  )

  // Prefer above; fall back to below when there is no room.
  const fitsAbove = wisp.top - gap - bubble.height >= margin
  const side: 'above' | 'below' = fitsAbove ? 'above' : 'below'
  const rawTop = fitsAbove
    ? wisp.top - gap - bubble.height
    : wisp.top + wisp.height + gap
  const top = clamp(rawTop, margin, viewport.height - bubble.height - margin)

  // Tail points at Wisp but stays off the rounded corners.
  const tailX = clamp(wispCenterX - left, tailInset, bubble.width - tailInset)

  return { left, top, tailX, side }
}
