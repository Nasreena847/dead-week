import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, render } from '@testing-library/react';
import fc from 'fast-check';
import { Graveyard } from './Graveyard';
import type { Subject } from '../types';

const EMPTY_MESSAGE = 'The graveyard is empty... for now';

const topicArb = fc.record({
  id: fc.uuid(),
  name: fc.string({ minLength: 1, maxLength: 100 }).filter((s) => s.trim().length > 0),
  studied: fc.boolean(),
});

const subjectArb: fc.Arbitrary<Subject> = fc.record({
  id: fc.uuid(),
  name: fc.string({ minLength: 1, maxLength: 100 }).filter((s) => s.trim().length > 0),
  examDate: fc
    .date({ min: new Date('2020-01-01'), max: new Date('2035-12-31'), noInvalidDate: true })
    .map((d) => d.toISOString().slice(0, 10)),
  topics: fc.array(topicArb, { maxLength: 5 }),
  curseLevel: fc.integer({ min: 0, max: 100 }),
});

// Unique ids so React keys never collide
const subjectsArb = fc.uniqueArray(subjectArb, {
  minLength: 1,
  maxLength: 5,
  selector: (s) => s.id,
});

function renderGraveyard(subjects: Subject[]) {
  return render(
    <Graveyard
      subjects={subjects}
      onDelete={vi.fn()}
      onAddTopic={vi.fn()}
      onRemoveTopic={vi.fn()}
      onToggleTopic={vi.fn()}
    />,
  );
}

describe('Graveyard empty state', () => {
  // Unmount between iterations so queries never hit stale nodes
  afterEach(cleanup);

  // Feature: ui-overhaul, Property 2: Non-empty subject list never shows the empty state
  // **Validates: Requirements 5.3**
  it('Property 2: non-empty subject list never shows empty state', () => {
    fc.assert(
      fc.property(subjectsArb, (subjects) => {
        const { container, unmount } = renderGraveyard(subjects);
        const ok =
          !container.textContent?.includes(EMPTY_MESSAGE) &&
          container.querySelector('.graveyard-ghost') === null;
        unmount();
        return ok;
      }),
      { numRuns: 100 },
    );
    // 100 full renders take ~6s, above vitest's 5000 ms default
  }, 30000);

  it('shows the message and ghost for an empty list', () => {
    const { container } = renderGraveyard([]);
    expect(container.textContent).toContain(EMPTY_MESSAGE);
    expect(container.querySelector('.graveyard-ghost')).not.toBeNull();
  });
});

describe('Graveyard intro slots', () => {
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  const subject = (id: string): Subject => ({
    id,
    name: id,
    examDate: '2030-01-01',
    topics: [],
    curseLevel: 10,
  });

  it('wraps each card in a slot with its --card-index', () => {
    const { container } = renderGraveyard([subject('a'), subject('b'), subject('c')]);
    const slots = container.querySelectorAll('.graveyard-slot');
    expect(slots).toHaveLength(3);
    slots.forEach((slot, i) => {
      expect((slot as HTMLElement).style.getPropertyValue('--card-index')).toBe(String(i));
      expect(slot.querySelector('.tombstone')).not.toBeNull();
    });
  });

  it('sets graveyard--intro on first render and removes it after 3000 ms', () => {
    vi.useFakeTimers();
    const { container } = renderGraveyard([subject('a')]);
    const grid = container.querySelector('.graveyard')!;
    expect(grid.classList.contains('graveyard--intro')).toBe(true);
    act(() => {
      vi.advanceTimersByTime(2999);
    });
    expect(grid.classList.contains('graveyard--intro')).toBe(true);
    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(grid.classList.contains('graveyard--intro')).toBe(false);
  });
});
