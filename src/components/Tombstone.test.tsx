import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';
import fc from 'fast-check';
import { Tombstone } from './Tombstone';
import { getTombstoneState } from '../utils/getTombstoneState';
import type { Subject, Topic } from '../types';

const opts = { numRuns: 100 };

const levelArb = fc.integer({ min: 0, max: 100 });
const hauntedLevelArb = fc.integer({ min: 76, max: 100 });

// Topic with a stable unique id; names are non-empty strings
const topicArb = (i: number): fc.Arbitrary<Topic> =>
  fc.record({
    id: fc.constant(`topic-${i}`),
    name: fc.string({ minLength: 1, maxLength: 30 }).map((s) => `${s}-${i}`),
    studied: fc.boolean(),
  });

const topicsArb = fc
  .integer({ min: 0, max: 5 })
  .chain((n) => fc.tuple(...Array.from({ length: n }, (_, i) => topicArb(i))));

// Subject built per src/types.ts; examDate is a fixed valid ISO date
const subjectArb = (level: fc.Arbitrary<number> = levelArb): fc.Arbitrary<Subject> =>
  fc.record({
    id: fc.uuid(),
    name: fc.string({ minLength: 1, maxLength: 100 }),
    examDate: fc.constant('2099-10-31'),
    topics: topicsArb,
    curseLevel: level,
  });

function renderTombstone(subject: Subject, onDelete: () => void = () => {}) {
  return render(
    <Tombstone
      subject={subject}
      onDelete={onDelete}
      onAddTopic={() => {}}
      onRemoveTopic={() => {}}
      onToggleTopic={() => {}}
    />,
  );
}

// Clicks the initial "Delete Subject" button to reveal the confirmation row
function openConfirm(container: HTMLElement) {
  const btn = container.querySelector<HTMLButtonElement>('button.tombstone-delete');
  fireEvent.click(btn!);
}

describe('Tombstone properties', () => {
  // Unmount between iterations so queries never hit stale nodes
  afterEach(cleanup);

  // Feature: ui-overhaul, Property 6: TopicItem applies studied class iff topic is studied
  // **Validates: Requirements 7.2**
  it('Property 6: topic name has `studied` class iff topic is studied', () => {
    fc.assert(
      fc.property(subjectArb(), (subject) => {
        const { container, unmount } = renderTombstone(subject);
        const names = Array.from(container.querySelectorAll('.topic-name'));
        const ok =
          names.length === subject.topics.length &&
          names.every((el, i) => el.classList.contains('studied') === subject.topics[i].studied);
        unmount();
        return ok;
      }),
      opts,
    );
  });

  // Feature: ui-overhaul, Property 7: Confirming delete always invokes onDelete
  // **Validates: Requirements 8.2**
  it('Property 7: confirming delete invokes onDelete exactly once', () => {
    fc.assert(
      fc.property(subjectArb(), (subject) => {
        const onDelete = vi.fn();
        const { container, getByText, unmount } = renderTombstone(subject, onDelete);
        openConfirm(container);
        fireEvent.click(getByText('Yes, delete'));
        const ok = onDelete.mock.calls.length === 1;
        unmount();
        return ok;
      }),
      opts,
    );
  }, 60000);

  // Feature: ui-overhaul, Property 8: Cancelling delete never invokes onDelete
  // **Validates: Requirements 8.3**
  it('Property 8: cancelling delete never invokes onDelete', () => {
    fc.assert(
      fc.property(subjectArb(), (subject) => {
        const onDelete = vi.fn();
        const { container, getByText, unmount } = renderTombstone(subject, onDelete);
        openConfirm(container);
        fireEvent.click(getByText('Cancel'));
        // Confirmation closes and the original button returns
        const restored = container.querySelector('.tombstone-delete-confirm') === null;
        const ok = onDelete.mock.calls.length === 0 && restored;
        unmount();
        return ok;
      }),
      opts,
    );
  });

  // Feature: ui-overhaul, Property 13: Tombstone data-state reflects getTombstoneState for all curse levels
  // **Validates: Requirements 10.1, 10.2, 10.3, 10.4**
  it('Property 13: data-state equals getTombstoneState(curseLevel)', () => {
    fc.assert(
      fc.property(subjectArb(), (subject) => {
        const { container, unmount } = renderTombstone(subject);
        const article = container.querySelector('article.tombstone');
        const ok = article?.getAttribute('data-state') === getTombstoneState(subject.curseLevel);
        unmount();
        return ok;
      }),
      opts,
    );
  });

  // Feature: ui-overhaul, Property 14: Haunted tombstone always contains a ghost element
  // **Validates: Requirements 10.4**
  it('Property 14: haunted tombstone contains a .tombstone-ghost element', () => {
    fc.assert(
      fc.property(subjectArb(hauntedLevelArb), (subject) => {
        const { container, unmount } = renderTombstone(subject);
        const ok =
          getTombstoneState(subject.curseLevel) === 'haunted' &&
          container.querySelector('.tombstone-ghost') !== null;
        unmount();
        return ok;
      }),
      opts,
    );
  });

  it('non-haunted tombstone has no ghost', () => {
    const { container } = renderTombstone({
      id: 'a',
      name: 'Math',
      examDate: '2099-10-31',
      topics: [],
      curseLevel: 10,
    });
    expect(container.querySelector('.tombstone-ghost')).toBeNull();
  });

  it('shows the empty-state message only when there are no topics', () => {
    const base = { id: 'a', name: 'Math', examDate: '2099-10-31', curseLevel: 10 };
    const empty = renderTombstone({ ...base, topics: [] });
    expect(empty.container.querySelector('.topic-list-empty')?.textContent).toBe(
      'No topics yet... the dead have nothing to say.',
    );
    cleanup();
    const full = renderTombstone({ ...base, topics: [{ id: 't', name: 'Limits', studied: false }] });
    expect(full.container.querySelector('.topic-list-empty')).toBeNull();
  });

  it('stacks the title and meter inside the header', () => {
    const { container } = renderTombstone({
      id: 'a', name: 'Math', examDate: '2099-10-31', topics: [], curseLevel: 10,
    });
    const header = container.querySelector('.tombstone-header')!;
    expect(Array.from(header.children).map((c) => c.className)).toEqual(['tombstone-name', 'curse-meter']);
  });
});
