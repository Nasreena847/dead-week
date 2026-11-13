import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { AtmosphereLayer } from './AtmosphereLayer';

describe('AtmosphereLayer', () => {
  afterEach(cleanup);

  it('is decorative and contains background wisps', () => {
    const { container } = render(<AtmosphereLayer />);
    const root = container.querySelector('.atmosphere')!;
    expect(root.getAttribute('aria-hidden')).toBe('true');
    expect(root.querySelectorAll('[class*="bg-wisp"]').length).toBeGreaterThan(0);
  });

  it('contains no green ghost markup', () => {
    const { container } = render(<AtmosphereLayer />);
    expect(container.querySelector('[class*="ghost"]')).toBeNull();
    expect(container.innerHTML).not.toMatch(/ghost/i);
    // Background wisps are white only; no green fills
    container.querySelectorAll('svg').forEach((svg) => {
      expect(svg.getAttribute('fill')).toMatch(/^rgba\(255, 255, 255,/);
    });
  });
});
