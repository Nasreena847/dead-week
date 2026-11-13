import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import fc from 'fast-check';
import { CurseMeter } from './CurseMeter';
import { getTombstoneState } from '../utils/getTombstoneState';

const LABELS = {
  calm: 'Calm',
  flickering: 'Flickering',
  cracked: 'Cracked',
  haunted: 'Haunted',
} as const;

const levelArb = fc.integer({ min: 0, max: 100 });
const opts = { numRuns: 100 };

// Renders a meter for a level, deriving state via the real util
function renderMeter(level: number) {
  const state = getTombstoneState(level);
  return { state, ...render(<CurseMeter curseLevel={level} state={state} />) };
}

describe('CurseMeter properties', () => {
  // Unmount between iterations so queries never hit stale nodes
  afterEach(cleanup);

  // Feature: ui-overhaul, Property 9: CurseMeter displays the correct numeric level for all values 0–100
  // **Validates: Requirements 9.2**
  it('Property 9: displays the correct numeric level', () => {
    fc.assert(
      fc.property(levelArb, (level) => {
        const { container, unmount } = renderMeter(level);
        const num = container.querySelector('.curse-meter__number');
        const ok = num?.textContent === String(level);
        unmount();
        return ok;
      }),
      opts,
    );
  });

  // Feature: ui-overhaul, Property 10: CurseMeter state label matches getTombstoneState for all curse levels
  // **Validates: Requirements 9.3**
  it('Property 10: state label matches getTombstoneState', () => {
    fc.assert(
      fc.property(levelArb, (level) => {
        const { container, state, unmount } = renderMeter(level);
        const label = container.querySelector('.curse-meter__state');
        const ok = label?.textContent === LABELS[state];
        unmount();
        return ok;
      }),
      opts,
    );
  });

  // Feature: ui-overhaul, Property 11: CurseMeter fill width equals curse level percentage
  // **Validates: Requirements 9.5**
  it('Property 11: fill width equals curse level percentage', () => {
    fc.assert(
      fc.property(levelArb, (level) => {
        const { container, unmount } = renderMeter(level);
        const fill = container.querySelector<HTMLElement>('.curse-meter__fill');
        const ok = fill?.style.width === `${level}%`;
        unmount();
        return ok;
      }),
      opts,
    );
  });

  // Feature: ui-overhaul, Property 12: CurseMeter aria-label includes both level and state for all values
  // **Validates: Requirements 9.6**
  it('Property 12: aria-label includes level and state', () => {
    fc.assert(
      fc.property(levelArb, (level) => {
        const { container, state, unmount } = renderMeter(level);
        const aria = container.querySelector('[role="meter"]')?.getAttribute('aria-label') ?? '';
        const ok = aria.includes(String(level)) && aria.includes(LABELS[state]);
        unmount();
        return ok;
      }),
      opts,
    );
  });

  it('exposes meter semantics', () => {
    const { container } = renderMeter(42);
    const el = container.querySelector('[role="meter"]');
    expect(el?.getAttribute('aria-valuenow')).toBe('42');
  });

  it('exposes aria-valuemin 0 and aria-valuemax 100', () => {
    const { container } = renderMeter(77);
    const el = container.querySelector('[role="meter"]');
    expect(el?.getAttribute('aria-valuemin')).toBe('0');
    expect(el?.getAttribute('aria-valuemax')).toBe('100');
    expect(el?.getAttribute('aria-valuenow')).toBe('77');
  });

  // Row layout: track and label are sibling children of the meter, and the label holds number + state
  it('renders track beside a label holding number and state', () => {
    const { container } = renderMeter(0);
    const meter = container.querySelector('.curse-meter')!;
    const kids = Array.from(meter.children).map((c) => c.className);
    expect(kids).toEqual(['curse-meter__track', 'curse-meter__label']);
    const label = meter.querySelector('.curse-meter__label')!;
    expect(label.querySelector('.curse-meter__number')?.textContent).toBe('0');
    expect(label.querySelector('.curse-meter__state')?.textContent).toBe('Calm');
    expect(meter.querySelector<HTMLElement>('.curse-meter__fill')?.style.width).toBe('0%');
  });
});
