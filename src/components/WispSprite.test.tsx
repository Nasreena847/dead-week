import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { WispSprite } from './WispSprite';
import { WISP_LABEL } from '../utils/wispMessages';

afterEach(cleanup);

describe('WispSprite', () => {
  it.each(['calm', 'neutral', 'worried', 'happy'] as const)(
    'renders an inline svg with an accessible name and no img element (%s)',
    (mood) => {
      const { container, getByRole } = render(<WispSprite mood={mood} />);
      const svg = container.querySelector('svg');
      expect(svg).not.toBeNull();
      expect(svg?.getAttribute('aria-label')).toBe(WISP_LABEL);
      expect(svg?.querySelector('title')?.textContent).toBe(WISP_LABEL);
      expect(getByRole('img', { name: WISP_LABEL })).toBe(svg);
      // No raster/image element: the ghost is pure SVG
      expect(container.querySelector('img')).toBeNull();
    },
  );
});
