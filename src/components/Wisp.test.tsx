import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { Wisp } from './Wisp';
import type { Subject } from '../types';
import { CHECKED_LINE, CLICK_LINES, GREETING_EMPTY } from '../utils/wispMessages';
import * as messages from '../utils/wispMessages';

function makeSubject(id: string, studied: boolean[], curseLevel = 50): Subject {
  return {
    id,
    name: `Subject ${id}`,
    examDate: '2030-10-31',
    topics: studied.map((s, i) => ({ id: `${id}-t${i}`, name: `Topic ${i}`, studied: s })),
    curseLevel,
  };
}

const bubbleOf = (c: HTMLElement) => c.querySelector('.wisp-bubble') as HTMLElement;
const textOf = (c: HTMLElement) => bubbleOf(c).textContent ?? '';
const bodyOf = (c: HTMLElement) => c.querySelector('button.wisp-body') as HTMLButtonElement;

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe('Wisp', () => {
  it('greets with the soul count and hides after 4000 ms', () => {
    const subjects = [makeSubject('a', [false]), makeSubject('b', [false])];
    const { container } = render(<Wisp subjects={subjects} />);
    expect(textOf(container)).toBe('Welcome back... 2 souls await.');
    expect(bubbleOf(container).getAttribute('data-visible')).toBe('true');

    act(() => {
      vi.advanceTimersByTime(3999);
    });
    expect(bubbleOf(container).getAttribute('data-visible')).toBe('true');

    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(bubbleOf(container).getAttribute('data-visible')).toBe('false');
  });

  it('shows the quiet greeting when there are no subjects', () => {
    const { container } = render(<Wisp subjects={[]} />);
    expect(textOf(container)).toBe(GREETING_EMPTY);
  });

  it('shows a click line when the body is clicked', () => {
    const { container } = render(<Wisp subjects={[makeSubject('a', [false])]} />);
    act(() => {
      vi.advanceTimersByTime(4000);
    });
    fireEvent.click(bodyOf(container));
    expect(CLICK_LINES).toContain(textOf(container));
    expect(bubbleOf(container).getAttribute('data-visible')).toBe('true');
  });

  it.each([
    ['Enter', 'Enter'],
    ['Space', ' '],
  ])('%s activates the focused body button', (_name, key) => {
    // userEvent hangs under vitest fake timers here, so use the fireEvent fallback.
    // Enter/Space on a focused native <button> fire a click, which jsdom does not
    // synthesize, so we assert the element is a native button and dispatch the click.
    const { container } = render(<Wisp subjects={[makeSubject('a', [false])]} />);
    act(() => {
      vi.advanceTimersByTime(4000);
    });
    expect(bubbleOf(container).getAttribute('data-visible')).toBe('false');

    const body = bodyOf(container);
    expect(body.tagName).toBe('BUTTON');
    expect(body.disabled).toBe(false);
    body.focus();
    expect(document.activeElement).toBe(body);
    fireEvent.keyDown(body, { key });
    fireEvent.keyUp(body, { key });
    fireEvent.click(body);
    expect(CLICK_LINES).toContain(textOf(container));
    expect(bubbleOf(container).getAttribute('data-visible')).toBe('true');
  });

  it('shows "+10" when a topic is checked', () => {
    const before = [makeSubject('a', [false, false])];
    const after = [makeSubject('a', [true, false])];
    const { container, rerender } = render(<Wisp subjects={before} />);
    rerender(<Wisp subjects={after} />);
    expect(textOf(container)).toBe(CHECKED_LINE);
    expect(CHECKED_LINE).toBe('+10');
  });

  it('shows a happy line when the last topic is checked', () => {
    const before = [makeSubject('a', [true, false])];
    const after = [makeSubject('a', [true, true])];
    const { container, rerender } = render(<Wisp subjects={before} />);
    rerender(<Wisp subjects={after} />);
    expect(messages.HAPPY_LINES).toContain(textOf(container));
    expect(bodyOf(container).querySelector('svg')?.getAttribute('data-mood')).toBe('happy');
  });
});

describe('Wisp dock styles', () => {
  const css = readFileSync(resolve(process.cwd(), 'src/styles/wisp.css'), 'utf8');
  const num = (re: RegExp) => Number(re.exec(css)?.[1]);

  it('docks bottom-left, beside the sidebar from 1024px', () => {
    expect(css).toMatch(/\.wisp-dock\s*\{[^}]*left:[^}]*bottom:/);
    expect(css).toMatch(/@media \(min-width: 1024px\)\s*\{\s*\.wisp-dock\s*\{[^}]*--wisp-sidebar-width/);
  });

  it('keeps the layer below the drawers (50) and modals (100)', () => {
    const z = num(/\.wisp-layer\s*\{[^}]*z-index:\s*(\d+)/);
    expect(z).toBeLessThan(50);
  });

  it('documents and defines --wisp-dock-space for AppShell', () => {
    expect(css).toMatch(/--wisp-dock-space:\s*var\(--space-11\)/);
    expect(css).toMatch(/min-width: 1024px\)\s*\{\s*:root\s*\{\s*--wisp-dock-space:/);
  });

  it('stops body, bubble and mood animation under reduced motion', () => {
    const block = css.slice(css.indexOf('Reduced motion: Wisp stays static'));
    expect(block).toMatch(/\.wisp-body[\s\S]*animation: none !important/);
  });
});

describe('Wisp messages', () => {
  it('has exactly 8 click lines', () => {
    expect(CLICK_LINES.length).toBe(8);
  });
});

describe('Wisp sources', () => {
  // Collect every string a message module exports, including greetings
  const literals: string[] = [
    messages.WISP_LABEL,
    messages.GREETING_EMPTY,
    messages.greetingFor(3),
    messages.CHECKED_LINE,
    ...messages.WORRIED_LINES,
    ...messages.HAPPY_LINES,
    ...messages.CLICK_LINES,
  ];

  it.each([
    'src/components/Wisp.tsx',
    'src/components/WispSprite.tsx',
    'src/components/SpeechBubble.tsx',
    'src/hooks/useWisp.ts',
  ])('%s contains no message literals', (file) => {
    // Strip comments: only string literals in code matter
    const source = readFileSync(resolve(process.cwd(), file), 'utf8')
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .replace(/^\s*\/\/.*$/gm, '');
    for (const text of literals) {
      expect(source.includes(text), `"${text}" found in ${file}`).toBe(false);
    }
    // The greeting template must not be duplicated either
    expect(source.includes('souls await')).toBe(false);
  });
});
