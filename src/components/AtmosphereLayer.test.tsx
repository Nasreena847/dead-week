import { afterEach, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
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

  it('renders 20 to 60 stars and 3 to 8 wisps', () => {
    const { container } = render(<AtmosphereLayer />);
    const stars = container.querySelectorAll('.atmo-star').length;
    const wisps = container.querySelectorAll('.bg-wisp').length;
    expect(stars).toBeGreaterThanOrEqual(20);
    expect(stars).toBeLessThanOrEqual(60);
    expect(wisps).toBeGreaterThanOrEqual(3);
    expect(wisps).toBeLessThanOrEqual(8);
  });

  it('has no pointer events in markup or CSS', () => {
    const { container } = render(<AtmosphereLayer />);
    const root = container.querySelector('.atmosphere') as HTMLElement;
    expect(root.style.pointerEvents).toBe('none');
    const css = readFileSync(resolve(__dirname, '../styles/atmosphere.css'), 'utf8');
    expect(css).toMatch(/\.atmosphere\s*{[^}]*pointer-events:\s*none/);
  });

  it('disables star, fog and wisp animation under reduced motion', () => {
    const read = (f: string) => readFileSync(resolve(__dirname, '../styles', f), 'utf8');
    const reduced = (css: string) =>
      [...css.matchAll(/@media \(prefers-reduced-motion: reduce\)\s*{([\s\S]*?)\n}/g)]
        .map((m) => m[1])
        .join('\n');
    const atmo = reduced(read('atmosphere.css'));
    expect(atmo).toMatch(/\.fog[\s\S]*\.atmo-star[\s\S]*animation:\s*none/);
    expect(reduced(read('wisp.css'))).toMatch(/\.bg-wisp\s*{[^}]*animation:\s*none/);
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
