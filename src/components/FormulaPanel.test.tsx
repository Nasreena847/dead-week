import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import FormulaPanel from './FormulaPanel';

afterEach(cleanup);

describe('FormulaPanel', () => {
  it('renders the title and XP chip', () => {
    render(<FormulaPanel activeFormulaId="recall" onSelect={() => {}} />);
    expect(screen.getByText('ANCIENT FORMULA TARGET')).toBeTruthy();
    expect(screen.getByText('+150 Focus XP')).toBeTruthy();
  });

  it('exposes tablist, tab and tabpanel roles', () => {
    render(<FormulaPanel activeFormulaId="recall" onSelect={() => {}} />);
    expect(screen.getByRole('tablist')).toBeTruthy();
    expect(screen.getAllByRole('tab')).toHaveLength(3);
    expect(screen.getByRole('tabpanel')).toBeTruthy();
  });

  it('shows the initial formula card', () => {
    render(<FormulaPanel activeFormulaId="recall" onSelect={() => {}} />);
    expect(screen.getByText('Elixir of Focus Recall (Rank 2)')).toBeTruthy();
    expect(screen.getByText('Optimal: Eye of Newt + Cold Brew + Spores')).toBeTruthy();
  });

  it('calls onSelect when a tab is clicked', async () => {
    const onSelect = vi.fn();
    render(<FormulaPanel activeFormulaId="recall" onSelect={onSelect} />);
    await userEvent.click(screen.getByRole('tab', { name: 'Night Draught' }));
    expect(onSelect).toHaveBeenCalledWith('night');
  });

  it.each([
    ['recall', '{ArrowLeft}', 'astral', 'Astral Tonic'],
    ['astral', '{ArrowRight}', 'recall', 'Recall Elixir'],
    ['night', '{Home}', 'recall', 'Recall Elixir'],
    ['night', '{End}', 'astral', 'Astral Tonic'],
  ])('from %s, %s selects %s and moves focus', async (active, key, expectedId, label) => {
    const onSelect = vi.fn();
    render(<FormulaPanel activeFormulaId={active} onSelect={onSelect} />);
    screen.getByRole('tab', { selected: true }).focus();
    await userEvent.keyboard(key);
    expect(onSelect).toHaveBeenCalledWith(expectedId);
    expect(document.activeElement).toBe(screen.getByRole('tab', { name: label }));
  });
});
