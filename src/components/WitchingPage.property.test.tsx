import { describe, it, expect, afterEach, vi } from 'vitest';
import { render, cleanup, fireEvent, screen } from '@testing-library/react';
import fc from 'fast-check';
import WitchingPage from './WitchingPage';
import type { Subject } from '../types';

// Feature: witching-hour-page, Property 20: No new localStorage keys are ever created
// **Validates: Requirements 7.7, 12.9**

const NOW = new Date('2025-10-20T12:00:00Z');

const topicArb = fc.record({
  id: fc.uuid(),
  name: fc.string({ minLength: 1, maxLength: 12 }),
  studied: fc.boolean(),
});

const subjectArb: fc.Arbitrary<Subject> = fc.record({
  id: fc.uuid(),
  name: fc.string({ minLength: 1, maxLength: 12 }),
  examDate: fc
    .integer({ min: 0, max: 40 })
    .map((d) => new Date(NOW.getTime() + (d - 5) * 86_400_000).toISOString().slice(0, 10)),
  topics: fc.array(topicArb, { maxLength: 3 }),
  curseLevel: fc.integer({ min: 0, max: 100 }),
});

type Action =
  | { kind: 'study'; value: number }
  | { kind: 'sleep'; value: number }
  | { kind: 'ward' }
  | { kind: 'sync' }
  | { kind: 'export' }
  | { kind: 'sound' }
  | { kind: 'purge'; index: number };

const actionArb: fc.Arbitrary<Action> = fc.oneof(
  fc.record({ kind: fc.constant('study' as const), value: fc.integer({ min: 0, max: 14 }) }),
  fc.record({ kind: fc.constant('sleep' as const), value: fc.integer({ min: 3, max: 10 }) }),
  fc.constant({ kind: 'ward' as const }),
  fc.constant({ kind: 'sync' as const }),
  fc.constant({ kind: 'export' as const }),
  fc.constant({ kind: 'sound' as const }),
  fc.record({ kind: fc.constant('purge' as const), index: fc.nat({ max: 5 }) }),
);

function perform(action: Action) {
  switch (action.kind) {
    case 'study':
      fireEvent.change(screen.getByLabelText('Daily Grimoire Study'), {
        target: { value: String(action.value) },
      });
      break;
    case 'sleep':
      fireEvent.change(screen.getByLabelText('Soul Sleep Crypt Rest'), {
        target: { value: String(action.value) },
      });
      break;
    case 'ward':
      fireEvent.click(screen.getByRole('button', { name: /Grant \+5% Mana Ward/ }));
      break;
    case 'sync':
      fireEvent.click(screen.getByRole('button', { name: /Sync with Google Crypt Calendar/ }));
      break;
    case 'export':
      fireEvent.click(screen.getByRole('button', { name: /Export Witching Syllabus/ }));
      break;
    case 'sound':
      fireEvent.click(screen.getByRole('button', { name: /Soundscape/ }));
      break;
    case 'purge': {
      const buttons = screen.queryAllByRole('button', { name: /Purge Curse/ });
      if (buttons.length > 0) fireEvent.click(buttons[action.index % buttons.length]);
      break;
    }
  }
}

describe('WitchingPage property tests', () => {
  afterEach(() => {
    cleanup();
    localStorage.clear();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('Property 20: never writes to localStorage', () => {
    // Web Audio absent: the soundscape toggle must fall back without touching storage.
    vi.stubGlobal('AudioContext', undefined);
    vi.stubGlobal('webkitAudioContext', undefined);

    fc.assert(
      fc.property(
        fc.array(subjectArb, { maxLength: 3 }),
        fc.array(actionArb, { maxLength: 15 }),
        (subjects, actions) => {
          localStorage.clear();
          const setItem = vi.spyOn(Storage.prototype, 'setItem');
          try {
            const onToggleTopic = vi.fn();
            render(
              <WitchingPage
                subjects={subjects}
                onToggleTopic={onToggleTopic}
                onOpenAddDrawer={() => {}}
                onToast={() => {}}
                reducedMotion
                now={NOW}
              />,
            );
            actions.forEach(perform);
            expect(setItem).not.toHaveBeenCalled();
            expect(localStorage.length).toBe(0);
          } finally {
            setItem.mockRestore();
            cleanup();
            localStorage.clear();
          }
        },
      ),
      { numRuns: 25 },
    );
  }, 60000);
});
