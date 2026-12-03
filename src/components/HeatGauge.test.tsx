import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { HeatGauge } from './HeatGauge';

afterEach(cleanup);

describe('HeatGauge', () => {
  it('exposes progressbar aria values and a valuetext containing the label', () => {
    render(<HeatGauge stability={74} onStir={() => {}} />);
    const bar = screen.getByRole('progressbar');
    expect(bar.getAttribute('aria-valuemin')).toBe('0');
    expect(bar.getAttribute('aria-valuemax')).toBe('100');
    expect(bar.getAttribute('aria-valuenow')).toBe('74');
    expect(bar.getAttribute('aria-valuetext')).toContain('OPTIMAL');
  });

  it('sets the bar width to the stability percentage', () => {
    render(<HeatGauge stability={74} onStir={() => {}} />);
    const fill = screen.getByRole('progressbar').firstElementChild as HTMLElement;
    expect(fill.style.width).toBe('74%');
  });

  it('shows the "74% Optimal" badge', () => {
    render(<HeatGauge stability={74} onStir={() => {}} />);
    expect(screen.getByText('74% Optimal')).toBeTruthy();
  });

  it('calls onStir when the stir button is clicked', async () => {
    const onStir = vi.fn();
    render(<HeatGauge stability={50} onStir={onStir} />);
    await userEvent.setup().click(screen.getByRole('button', { name: 'Stir Broth (+5% Stability)' }));
    expect(onStir).toHaveBeenCalledTimes(1);
  });

  it('clamps out-of-range values', () => {
    const { rerender } = render(<HeatGauge stability={150} onStir={() => {}} />);
    let bar = screen.getByRole('progressbar');
    expect(bar.getAttribute('aria-valuenow')).toBe('100');
    expect((bar.firstElementChild as HTMLElement).style.width).toBe('100%');
    rerender(<HeatGauge stability={-20} onStir={() => {}} />);
    bar = screen.getByRole('progressbar');
    expect(bar.getAttribute('aria-valuenow')).toBe('0');
    expect((bar.firstElementChild as HTMLElement).style.width).toBe('0%');
  });
});
