import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';
import { TombstoneCard } from './TombstoneCard';
import type { Subject } from '../types';

afterEach(cleanup);

const NOW = new Date('2025-10-30T12:00:00Z');

function makeSubject(overrides: Partial<Subject> = {}): Subject {
  return {
    id: 's1',
    name: 'Necromancy 101',
    examDate: '2025-11-20',
    curseLevel: 10,
    topics: [
      { id: 't1', name: 'Raising the dead', studied: true },
      { id: 't2', name: 'Bone binding', studied: false },
      { id: 't3', name: 'Soul jars', studied: false },
    ],
    ...overrides,
  };
}

function setup(subject: Subject, now = NOW) {
  const onToggleNextRite = vi.fn();
  const onDemoAction = vi.fn();
  const view = render(
    <TombstoneCard
      subject={subject}
      onToggleNextRite={onToggleNextRite}
      onDemoAction={onDemoAction}
      xpForNextRite={25}
      now={now}
    />,
  );
  return { ...view, onToggleNextRite, onDemoAction };
}

describe('TombstoneCard status strip', () => {
  it.each([
    [10, 'HAUNTED'],
    [55, 'RESTLESS'],
    [75, 'GRIM HAZARD'],
    [90, 'CRITICAL'],
  ])('level %i shows %s with its percent', (level, label) => {
    const { container } = setup(makeSubject({ curseLevel: level }));
    const strip = container.querySelector('.tomb-card__strip')!;
    expect(strip.textContent).toContain(label);
    expect(strip.textContent).toContain(`${level}% DOOM`);
  });

  it('clamps out-of-range curse levels to 0 to 100', () => {
    const high = setup(makeSubject({ curseLevel: 150 }));
    expect(high.container.querySelector('.tomb-card__strip')!.textContent).toContain('CRITICAL 100% DOOM');
    cleanup();
    const low = setup(makeSubject({ curseLevel: -20 }));
    expect(low.container.querySelector('.tomb-card__strip')!.textContent).toContain('HAUNTED 0% DOOM');
  });
});

describe('TombstoneCard countdown chip', () => {
  const chip = (c: HTMLElement) => c.querySelector('.tomb-card__chip')!.textContent;

  it('shows Already Entombed for a past exam', () => {
    const { container } = setup(makeSubject({ examDate: '2025-10-01' }));
    expect(chip(container)).toBe('Already Entombed');
  });

  it('shows hours when the exam is under 72 hours away', () => {
    const { container } = setup(makeSubject({ examDate: '2025-10-31' }));
    expect(chip(container)).toBe('Demise in 12 Hours');
  });

  it('shows days when the exam is 72 hours or more away', () => {
    const { container } = setup(makeSubject({ examDate: '2025-11-10' }));
    expect(chip(container)).toBe('Death Knell in 10 Days');
  });
});

describe('TombstoneCard next rite', () => {
  it('calls onToggleNextRite with the first unstudied topic', () => {
    const { getByRole, onToggleNextRite, getByText } = setup(makeSubject());
    expect(getByText('Bone binding')).toBeTruthy();
    fireEvent.click(getByRole('button', { name: 'Exorcise Ritual' }));
    expect(onToggleNextRite).toHaveBeenCalledWith('s1', 't2');
  });

  it('shows "All rites performed" and disables the primary button when all topics are studied', () => {
    const subject = makeSubject({
      topics: [{ id: 't1', name: 'Raising the dead', studied: true }],
    });
    const { getByRole, getByText, onToggleNextRite } = setup(subject);
    expect(getByText('All rites performed')).toBeTruthy();
    const button = getByRole('button', { name: 'Exorcise Ritual' }) as HTMLButtonElement;
    expect(button.disabled).toBe(true);
    fireEvent.click(button);
    expect(onToggleNextRite).not.toHaveBeenCalled();
  });
});

describe('TombstoneCard demo footer', () => {
  it('calls onDemoAction from both footer buttons', () => {
    const { container, onDemoAction } = setup(makeSubject());
    const buttons = container.querySelectorAll('.tomb-card__footer button');
    expect(buttons).toHaveLength(2);
    buttons.forEach((b) => fireEvent.click(b));
    expect(onDemoAction).toHaveBeenCalledTimes(2);
    expect(onDemoAction.mock.calls[0][0]).toMatch(/Hex Cards/);
    expect(onDemoAction.mock.calls[1][0]).toMatch(/Grimoire Notes/);
  });
});

describe('TombstoneCard banner hue', () => {
  it('carries --banner-hue from the demo profile', () => {
    const { container } = setup(makeSubject());
    const banner = container.querySelector('.tomb-card__banner') as HTMLElement;
    const hue = Number(banner.style.getPropertyValue('--banner-hue'));
    expect(banner.style.getPropertyValue('--banner-hue')).not.toBe('');
    expect(Number.isInteger(hue)).toBe(true);
    expect(hue).toBeGreaterThanOrEqual(0);
    expect(hue).toBeLessThan(360);
  });
});
