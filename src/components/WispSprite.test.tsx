import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { MOUTH_PATHS, WispSprite } from './WispSprite';
import { WISP_LABEL } from '../utils/wispMessages';

afterEach(cleanup);

const MOODS = ['calm', 'neutral', 'worried', 'happy'] as const;

const pathsOf = (container: HTMLElement) =>
  Array.from(container.querySelectorAll('path')).map((p) => p.getAttribute('d'));

describe('WispSprite', () => {
  it.each(MOODS)('renders an inline svg with an accessible name and no img element (%s)', (mood) => {
    const { container, getByRole } = render(<WispSprite mood={mood} />);
    const svg = container.querySelector('svg');
    expect(svg).not.toBeNull();
    expect(svg?.getAttribute('aria-label')).toBe(WISP_LABEL);
    expect(svg?.querySelector('title')?.textContent).toBe(WISP_LABEL);
    expect(getByRole('img', { name: WISP_LABEL })).toBe(svg);
    expect(container.querySelector('img')).toBeNull();
  });

  it('has blush, two arms and sparkles', () => {
    const { container } = render(<WispSprite mood="calm" />);
    expect(container.querySelectorAll('.wisp-arm')).toHaveLength(2);
    expect(container.querySelectorAll('.wisp-sparkle').length).toBeGreaterThan(0);
    expect(container.querySelectorAll('ellipse[fill="#ff9ec4"]')).toHaveLength(2);
  });

  it.each(['calm', 'neutral', 'worried'] as const)('has big eyes with two highlights each (%s)', (mood) => {
    const { container } = render(<WispSprite mood={mood} />);
    const eyes = container.querySelector('.wisp-eyes');
    expect(eyes?.querySelectorAll('ellipse')).toHaveLength(2);
    expect(eyes?.querySelectorAll('circle')).toHaveLength(4);
  });

  it.each(MOODS)('renders only its own mouth (%s)', (mood) => {
    const { container } = render(<WispSprite mood={mood} />);
    const paths = pathsOf(container);
    expect(paths).toContain(MOUTH_PATHS[mood]);
    for (const other of MOODS.filter((m) => m !== mood)) {
      expect(paths).not.toContain(MOUTH_PATHS[other]);
    }
  });

  it('shows a sweat drop only when worried', () => {
    expect(render(<WispSprite mood="worried" />).container.querySelector('.wisp-sweat')).not.toBeNull();
    cleanup();
    expect(render(<WispSprite mood="calm" />).container.querySelector('.wisp-sweat')).toBeNull();
  });
});
