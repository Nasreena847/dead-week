import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';
import { CrowOfFocusCard } from './CrowOfFocusCard';

afterEach(cleanup);

describe('CrowOfFocusCard', () => {
  it('renders the title and aura text', () => {
    const { container } = render(<CrowOfFocusCard onDemoAction={() => {}} />);
    expect(container.querySelector('h2')?.textContent).toBe('Crow of Focus');
    expect(container.textContent).toContain('+15% Focus Aura Active');
  });

  it('icon button has an accessible name and reports a demo message on click', () => {
    const onDemoAction = vi.fn();
    const { container } = render(<CrowOfFocusCard onDemoAction={onDemoAction} />);
    const button = container.querySelector('button') as HTMLButtonElement;
    expect(button.getAttribute('aria-label')).toBeTruthy();

    fireEvent.click(button);
    expect(onDemoAction).toHaveBeenCalledTimes(1);
    expect(onDemoAction.mock.calls[0][0]).toMatch(/demo/i);
  });
});
