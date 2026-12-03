import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { SurvivalAlchemist } from './SurvivalAlchemist';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('SurvivalAlchemist', () => {
  it('renders the title and VIGOR BALANCE kicker', () => {
    render(<SurvivalAlchemist />);
    expect(screen.getByText('Survival Alchemist')).toBeTruthy();
    expect(screen.getByText('VIGOR BALANCE')).toBeTruthy();
  });

  it('shows default readouts of 6.0 hrs and 6.5 hrs', () => {
    render(<SurvivalAlchemist />);
    expect(screen.getAllByText('6.0 hrs').length).toBeGreaterThan(0);
    expect(screen.getAllByText('6.5 hrs').length).toBeGreaterThan(0);
  });

  it('associates labels with range inputs via htmlFor', () => {
    render(<SurvivalAlchemist />);
    const study = screen.getByLabelText('Daily Grimoire Study') as HTMLInputElement;
    const sleep = screen.getByLabelText('Soul Sleep Crypt Rest') as HTMLInputElement;
    expect(study.type).toBe('range');
    expect(sleep.type).toBe('range');
    expect(study.value).toBe('6');
    expect(sleep.value).toBe('6.5');
  });

  it('renders the tick labels', () => {
    render(<SurvivalAlchemist />);
    for (const t of [
      '2 hrs (Novice)',
      '8 hrs (Acolyte)',
      '14 hrs (Undead)',
      '3 hrs (Torment)',
      '7 hrs (Balanced)',
      '10 hrs (Hibernation)',
    ]) {
      expect(screen.getByText(t)).toBeTruthy();
    }
  });

  it('updates aria-valuetext on change', () => {
    render(<SurvivalAlchemist />);
    const study = screen.getByLabelText('Daily Grimoire Study');
    expect(study.getAttribute('aria-valuetext')).toBe('6.0 hrs');
    fireEvent.change(study, { target: { value: '9' } });
    expect(study.getAttribute('aria-valuetext')).toBe('9.0 hrs');
    const sleep = screen.getByLabelText('Soul Sleep Crypt Rest');
    fireEvent.change(sleep, { target: { value: '4' } });
    expect(sleep.getAttribute('aria-valuetext')).toBe('4.0 hrs');
  });

  it('updates draughts and sanity badge when sleep is lowered and study raised', () => {
    render(<SurvivalAlchemist />);
    expect(screen.getByText(/— 4 Draughts/)).toBeTruthy();
    expect(screen.getByText('FRAYING MIND')).toBeTruthy();

    fireEvent.change(screen.getByLabelText('Soul Sleep Crypt Rest'), { target: { value: '4' } });
    fireEvent.change(screen.getByLabelText('Daily Grimoire Study'), { target: { value: '12' } });

    expect(screen.getByText(/— 10 Draughts/)).toBeTruthy();
    expect(screen.getByText('BREAKDOWN IMMINENT')).toBeTruthy();
  });

  it('writes nothing to localStorage', () => {
    const spy = vi.spyOn(Storage.prototype, 'setItem');
    render(<SurvivalAlchemist />);
    fireEvent.change(screen.getByLabelText('Daily Grimoire Study'), { target: { value: '10' } });
    fireEvent.change(screen.getByLabelText('Soul Sleep Crypt Rest'), { target: { value: '5' } });
    expect(spy).not.toHaveBeenCalled();
  });
});
