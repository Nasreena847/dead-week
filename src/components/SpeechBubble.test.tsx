import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { SpeechBubble } from './SpeechBubble';

afterEach(cleanup);

// WCAG relative luminance contrast ratio between two #rrggbb colors
function luminance(hex: string): number {
  const channels = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

function contrastRatio(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

describe('SpeechBubble', () => {
  it('keeps a polite live region when visible', () => {
    const { container } = render(
      <SpeechBubble text="Boo!" visible side="above" left={10} top={20} tailX={16} />,
    );
    const region = container.querySelector('[aria-live]');
    expect(region?.getAttribute('aria-live')).toBe('polite');
    expect(region?.textContent).toBe('Boo!');
  });

  it('keeps the live region mounted with aria-live polite when hidden', () => {
    const { container } = render(
      <SpeechBubble text="Boo!" visible={false} side="below" left={0} top={0} tailX={16} />,
    );
    const bubble = container.querySelector('.wisp-bubble');
    expect(bubble?.getAttribute('data-visible')).toBe('false');
    expect(container.querySelector('[aria-live="polite"]')).not.toBeNull();
  });

  it('text #1a0d2e on #f1e9ff has at least 4.5:1 contrast', () => {
    expect(contrastRatio('#1a0d2e', '#f1e9ff')).toBeGreaterThanOrEqual(4.5);
  });
});
