import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { Tombstone } from './Tombstone';
import { STATE_ICON } from '../utils/curseVisuals';
import type { Subject, TombstoneState } from '../types';

const css = readFileSync(resolve(__dirname, '../styles/tombstone.css'), 'utf8');
const tokens = readFileSync(resolve(__dirname, '../styles/tokens.css'), 'utf8');

const LEVELS: Record<TombstoneState, number> = { calm: 10, flickering: 40, cracked: 60, haunted: 90 };

function subjectAt(level: number): Subject {
  return {
    id: 's',
    name: 'Math',
    examDate: '2099-10-31',
    topics: [{ id: 't1', name: 'Limits', studied: false }],
    curseLevel: level,
  };
}

function renderAt(level: number, onDelete: () => void = () => {}) {
  return render(
    <Tombstone
      subject={subjectAt(level)}
      onDelete={onDelete}
      onAddTopic={() => {}}
      onRemoveTopic={() => {}}
      onToggleTopic={() => {}}
    />,
  );
}

// Returns the body of the first reduced-motion media block
function reducedMotionBlock(): string {
  const start = css.indexOf('@media (prefers-reduced-motion: reduce)');
  expect(start).toBeGreaterThan(-1);
  return css.slice(start);
}

describe('Tombstone (grave ledger) unit tests', () => {
  afterEach(cleanup);

  // Validates: Requirements 8.4
  it('confirm calls onDelete once; cancel does not and restores the button', () => {
    const onDelete = vi.fn();
    const { container, getByText } = renderAt(10, onDelete);
    fireEvent.click(container.querySelector('button.tombstone-delete')!);
    fireEvent.click(getByText('Cancel'));
    expect(onDelete).not.toHaveBeenCalled();
    expect(container.querySelector('.tombstone-delete-confirm')).toBeNull();

    fireEvent.click(container.querySelector('button.tombstone-delete')!);
    fireEvent.click(getByText('Yes, delete'));
    expect(onDelete).toHaveBeenCalledTimes(1);
  });

  // Validates: Requirements 8.7
  it('topic checkbox has the target class and a 44px size via --touch-target', () => {
    const { container } = renderAt(10);
    expect(container.querySelector('input[type="checkbox"].topic-checkbox')).not.toBeNull();
    expect(tokens).toMatch(/--touch-target:\s*44px/);
    const rule = css.match(/input\[type="checkbox"\]\.topic-checkbox\s*\{([^}]*)\}/)![1];
    expect(rule).toMatch(/width:\s*var\(--touch-target\)/);
    expect(rule).toMatch(/height:\s*var\(--touch-target\)/);
  });

  // Validates: Requirements 8.9
  it('shows a distinct STATE_ICON per state in the CurseMeter', () => {
    const seen = new Set<string>();
    for (const state of Object.keys(LEVELS) as TombstoneState[]) {
      const { container, unmount } = renderAt(LEVELS[state]);
      const icon = container.querySelector('.curse-meter__icon')!.textContent!;
      expect(icon).toBe(STATE_ICON[state]);
      seen.add(icon);
      unmount();
    }
    expect(seen.size).toBe(4);
  });

  // Validates: Requirements 8.11
  it('applies glow/flicker/cracks/aura classes per state', () => {
    const expected: Record<TombstoneState, string[]> = {
      calm: ['glow'],
      flickering: ['glow', 'flicker'],
      cracked: ['glow', 'cracks'],
      haunted: ['glow', 'cracks', 'aura'],
    };
    for (const state of Object.keys(LEVELS) as TombstoneState[]) {
      const { container, unmount } = renderAt(LEVELS[state]);
      const el = container.querySelector('article.tombstone')!;
      for (const fx of ['glow', 'flicker', 'cracks', 'aura']) {
        expect(el.classList.contains(`tombstone--${fx}`), `${state} ${fx}`).toBe(expected[state].includes(fx));
      }
      unmount();
    }
  });

  // Validates: Requirements 9.7
  it('reduced-motion CSS removes animation but keeps static cracks and aura visuals', () => {
    const block = reducedMotionBlock();
    expect(block).toMatch(/animation:\s*none/);
    // Cracks overlay and aura are not removed by the reduced-motion block
    expect(block).not.toMatch(/tombstone--cracks[^{]*\{[^}]*display:\s*none/);
    expect(block).not.toMatch(/::after[^{]*\{[^}]*content:\s*none/);
    // Aura keeps a static strong red glow
    const aura = block.match(/\.tombstone--aura\s*\{([^}]*)\}/)![1];
    expect(aura).toMatch(/box-shadow:[^;]*--curse-haunted/);
    expect(aura).not.toMatch(/animation/);
    // Cracks visuals are defined outside the block and remain in effect
    expect(css).toMatch(/\.tombstone--cracks::after\s*\{[^}]*background-image/);
  });
});
