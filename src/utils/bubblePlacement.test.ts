// Feature: wisp-mascot-polish, Property 8: Bubble stays inside the viewport and points at Wisp
import { describe, it, expect } from 'vitest'
import * as fc from 'fast-check'
import { placeBubble } from './bubblePlacement'

const MARGIN = 8
const TAIL_INSET = 16

// Builds a consistent scenario: viewport, bubble that fits, Wisp rect inside the viewport.
const scenario = fc
  .record({
    vw: fc.integer({ min: 320, max: 2000 }),
    vh: fc.integer({ min: 200, max: 1400 }),
  })
  .chain(({ vw, vh }) =>
    fc.record({
      vw: fc.constant(vw),
      vh: fc.constant(vh),
      bw: fc.integer({ min: 2 * TAIL_INSET, max: vw - 2 * MARGIN }),
      bh: fc.integer({ min: 1, max: vh - 2 * MARGIN }), // a bubble must fit with margins
      ww: fc.integer({ min: 1, max: Math.min(200, vw) }),
      wh: fc.integer({ min: 1, max: Math.min(200, vh) }),
      fx: fc.double({ min: 0, max: 1, noNaN: true }),
      fy: fc.double({ min: 0, max: 1, noNaN: true }),
    }),
  )

describe('placeBubble', () => {
  it('Property 8: Bubble stays inside the viewport and points at Wisp', () => {
    // **Validates: Requirements 6.2, 14.3**
    fc.assert(
      fc.property(scenario, ({ vw, vh, bw, bh, ww, wh, fx, fy }) => {
        const wisp = {
          left: fx * (vw - ww),
          top: fy * (vh - wh),
          width: ww,
          height: wh,
        }
        const r = placeBubble({
          wisp,
          bubble: { width: bw, height: bh },
          viewport: { width: vw, height: vh },
        })

        expect(r.left).toBeGreaterThanOrEqual(0)
        expect(r.left + bw).toBeLessThanOrEqual(vw)
        expect(r.top).toBeGreaterThanOrEqual(0)
        expect(r.top + bh).toBeLessThanOrEqual(vh)
        expect(r.tailX).toBeGreaterThanOrEqual(TAIL_INSET)
        expect(r.tailX).toBeLessThanOrEqual(bw - TAIL_INSET)

        const ideal = wisp.left + wisp.width / 2 - r.left
        if (ideal >= TAIL_INSET && ideal <= bw - TAIL_INSET) {
          expect(r.tailX).toBeCloseTo(ideal, 9)
        }
      }),
      { numRuns: 200 },
    )
  })
})
