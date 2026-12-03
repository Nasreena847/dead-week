import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { HauntedCauldron } from './HauntedCauldron';
import { ArcaneFeats } from './ArcaneFeats';
import { CovenPanel } from './CovenPanel';
import { RitualChecklist } from './RitualChecklist';
import { WispCard, WISP_TIPS, TIP_ROTATION_MS } from './WispCard';
import { WispSprite } from './WispSprite';
import { Wisp } from './Wisp';
import { FEAT_DEFINITIONS, type Feat } from '../utils/feats';
import type { Subject } from '../types';

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('HauntedCauldron', () => {
  it('disables the brew button and lists missing ingredients', () => {
    const onDrink = vi.fn();
    render(<HauntedCauldron ingredients={{ eyeOfNewt: 1, coldBrew: 0, pumpkinAsh: 0 }} onDrink={onDrink} />);
    const btn = screen.getByRole('button', { name: /Stir Cauldron/ }) as HTMLButtonElement;
    expect(btn.disabled).toBe(true);
    expect(screen.getByText('Missing: Cold Brew, Pumpkin Ash')).toBeTruthy();
    fireEvent.click(btn);
    expect(onDrink).not.toHaveBeenCalled();
  });

  it('enables the button with all ingredients and calls onDrink', () => {
    const onDrink = vi.fn();
    render(<HauntedCauldron ingredients={{ eyeOfNewt: 1, coldBrew: 2, pumpkinAsh: 1 }} onDrink={onDrink} />);
    const btn = screen.getByRole('button', { name: /Stir Cauldron/ }) as HTMLButtonElement;
    expect(btn.disabled).toBe(false);
    expect(screen.queryByText(/Missing:/)).toBeNull();
    fireEvent.click(btn);
    expect(onDrink).toHaveBeenCalledTimes(1);
  });
});

describe('ArcaneFeats', () => {
  const feats = (unlockedCount: number): Feat[] =>
    FEAT_DEFINITIONS.map((d, i) => ({
      id: d.id,
      name: d.name,
      progress: i < unlockedCount ? 100 : 0,
      unlocked: i < unlockedCount,
    }));

  it('shows "<n> / 12 Unlocked"', () => {
    render(<ArcaneFeats feats={feats(5)} />);
    expect(screen.getByText('5 / 12 Unlocked')).toBeTruthy();
  });

  it('shows 0 / 12 and Locked tags when nothing is unlocked', () => {
    render(<ArcaneFeats feats={feats(0)} />);
    expect(screen.getByText('0 / 12 Unlocked')).toBeTruthy();
    expect(screen.getAllByText('Locked')).toHaveLength(12);
  });
});

describe('CovenPanel', () => {
  it('renders three demo familiars and only calls onWhisper when whispering', () => {
    const onWhisper = vi.fn();
    render(<CovenPanel onWhisper={onWhisper} />);
    expect(screen.getByText('Banshee Betty')).toBeTruthy();
    expect(screen.getByText('Poltergeist Pete')).toBeTruthy();
    expect(screen.getByText('Spooky Sally')).toBeTruthy();
    expect(document.querySelectorAll('.coven__row')).toHaveLength(3);
    // Whisper shows no inline message; the app shows the Toast
    fireEvent.click(screen.getByRole('button', { name: 'Send Ghost Whisper' }));
    expect(onWhisper).toHaveBeenCalledTimes(1);
    expect(document.querySelector('[role="status"], [role="alert"]')).toBeNull();
  });
});

describe('RitualChecklist', () => {
  const NOW = new Date('2030-10-01T00:00:00Z');
  const subject = (over: Partial<Subject> = {}): Subject => ({
    id: 's1',
    name: 'Necromancy',
    examDate: '2030-10-31',
    curseLevel: 50,
    topics: [{ id: 't1', name: 'Raise Dead', studied: false }],
    ...over,
  });

  it('adds a trimmed ritual and clears the input', () => {
    const onAddTopic = vi.fn(() => null);
    render(<RitualChecklist subjects={[subject()]} onToggleTopic={vi.fn()} onAddTopic={onAddTopic} now={NOW} />);
    const input = screen.getByLabelText('New ritual name') as HTMLInputElement;
    fireEvent.change(input, { target: { value: '  Banish Spirits ' } });
    fireEvent.click(screen.getByRole('button', { name: 'Inscribe' }));
    expect(onAddTopic).toHaveBeenCalledWith('s1', 'Banish Spirits');
    expect(input.value).toBe('');
  });

  it('toggles a ritual through its checkbox', () => {
    const onToggle = vi.fn();
    render(<RitualChecklist subjects={[subject()]} onToggleTopic={onToggle} onAddTopic={vi.fn()} now={NOW} />);
    fireEvent.click(screen.getByLabelText('Mark Raise Dead as studied'));
    expect(onToggle).toHaveBeenCalledWith('s1', 't1');
  });

  it('shows an error for a duplicate name and does not add', () => {
    const onAddTopic = vi.fn(() => null);
    render(<RitualChecklist subjects={[subject()]} onToggleTopic={vi.fn()} onAddTopic={onAddTopic} now={NOW} />);
    fireEvent.change(screen.getByLabelText('New ritual name'), { target: { value: 'Raise Dead' } });
    fireEvent.click(screen.getByRole('button', { name: 'Inscribe' }));
    expect(screen.getByRole('alert').textContent).toBe('A topic with that name already exists.');
    expect(onAddTopic).not.toHaveBeenCalled();
  });

  it('shows an error for an empty or whitespace name', () => {
    const onAddTopic = vi.fn(() => null);
    render(<RitualChecklist subjects={[subject()]} onToggleTopic={vi.fn()} onAddTopic={onAddTopic} now={NOW} />);
    fireEvent.click(screen.getByRole('button', { name: 'Inscribe' }));
    expect(screen.getByRole('alert').textContent).toBe('Topic name cannot be empty.');
    fireEvent.change(screen.getByLabelText('New ritual name'), { target: { value: '   ' } });
    fireEvent.click(screen.getByRole('button', { name: 'Inscribe' }));
    expect(screen.getByRole('alert')).toBeTruthy();
    expect(onAddTopic).not.toHaveBeenCalled();
  });

  it('shows Exorcised, Urgent and Pending status tags', () => {
    const subjects = [
      subject({
        examDate: '2030-10-02',
        topics: [
          { id: 'a', name: 'Done', studied: true },
          { id: 'b', name: 'Soon', studied: false },
        ],
      }),
      subject({ id: 's2', name: 'Alchemy', examDate: '2030-12-01', topics: [{ id: 'c', name: 'Later', studied: false }] }),
    ];
    render(<RitualChecklist subjects={subjects} onToggleTopic={vi.fn()} onAddTopic={vi.fn()} now={NOW} />);
    expect(screen.getByText('Exorcised')).toBeTruthy();
    expect(screen.getByText('Urgent')).toBeTruthy();
    expect(screen.getByText('Pending')).toBeTruthy();
    expect(screen.getByText('1 / 3 Rituals Dispelled')).toBeTruthy();
  });

  it('with no subjects, disables the form and prompts to carve a tombstone', () => {
    const onNewTombstone = vi.fn();
    render(<RitualChecklist subjects={[]} onToggleTopic={vi.fn()} onAddTopic={vi.fn()} onNewTombstone={onNewTombstone} now={NOW} />);
    expect((screen.getByLabelText('New ritual name') as HTMLInputElement).disabled).toBe(true);
    expect((screen.getByRole('button', { name: 'Inscribe' }) as HTMLButtonElement).disabled).toBe(true);
    fireEvent.click(screen.getByRole('button', { name: 'Carve a tombstone first' }));
    expect(onNewTombstone).toHaveBeenCalledTimes(1);
  });
});

describe('WispCard', () => {
  const stubReducedMotion = (matches: boolean) =>
    vi.stubGlobal('matchMedia', (query: string) => ({
      matches,
      media: query,
      addEventListener: () => {},
      removeEventListener: () => {},
      addListener: () => {},
      removeListener: () => {},
      onchange: null,
      dispatchEvent: () => false,
    }));

  beforeEach(() => {
    vi.useFakeTimers();
  });

  it('rotates tips every interval inside an aria-live region and wraps around', () => {
    const { container } = render(<WispCard />);
    const tip = () => container.querySelector('[aria-live="polite"]') as HTMLElement;
    expect(tip().textContent).toContain(WISP_TIPS[0]);
    act(() => {
      vi.advanceTimersByTime(TIP_ROTATION_MS - 1);
    });
    expect(tip().textContent).toContain(WISP_TIPS[0]);
    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(tip().textContent).toContain(WISP_TIPS[1]);
    act(() => {
      vi.advanceTimersByTime(TIP_ROTATION_MS * (WISP_TIPS.length - 1));
    });
    expect(tip().textContent).toContain(WISP_TIPS[0]);
  });

  it('skips the fade class under reduced motion', () => {
    stubReducedMotion(true);
    const { container } = render(<WispCard />);
    expect(container.querySelector('.wisp-card__tip--fade')).toBeNull();
    expect(container.querySelector('.wisp-card__tip')).not.toBeNull();
    const css = readFileSync(resolve(process.cwd(), 'src/styles/wispCard.css'), 'utf8');
    expect(css).toMatch(/prefers-reduced-motion: reduce\)\s*\{\s*\.wisp-card__tip--fade\s*\{\s*animation: none/);
  });

  it('fades the tip when motion is allowed', () => {
    stubReducedMotion(false);
    const { container } = render(<WispCard />);
    expect(container.querySelector('.wisp-card__tip--fade')).not.toBeNull();
  });
});

describe('redrawn Wisp', () => {
  it('sprite has eyes, blush and two arms', () => {
    const { container } = render(<WispSprite mood="calm" />);
    expect(container.querySelector('.wisp-eyes')).not.toBeNull();
    expect(container.querySelectorAll('ellipse[fill="#ff9ec4"]')).toHaveLength(2);
    expect(container.querySelectorAll('.wisp-arm')).toHaveLength(2);
  });

  it('companion renders and its animations are disabled under reduced motion', () => {
    vi.useFakeTimers();
    const { container } = render(<Wisp subjects={[]} />);
    expect(container.querySelector('button.wisp-body svg')).not.toBeNull();
    const css = readFileSync(resolve(process.cwd(), 'src/styles/wisp.css'), 'utf8');
    const block = css.slice(css.indexOf('Reduced motion: Wisp stays static'));
    for (const sel of ['.wisp-eyes', '.wisp-arm', '.wisp-flame', '.wisp-sparkle', '.wisp-body']) {
      expect(block.slice(0, block.indexOf('}'))).toContain(sel);
    }
    expect(block).toMatch(/animation: none !important/);
  });
});
