import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { BellTollFooter } from './BellTollFooter';

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('BellTollFooter', () => {
  it('shows the dispatch text', () => {
    render(<BellTollFooter onToast={vi.fn()} />);
    expect(
      screen.getByText(
        'Bell Toll Dispatch: SMS Alerts active 1 hour prior to each exam gate opening.',
      ),
    ).toBeTruthy();
  });

  it('renders both buttons and each toasts once with a non-empty message', () => {
    const onToast = vi.fn();
    render(<BellTollFooter onToast={onToast} />);

    const sync = screen.getByRole('button', { name: 'Sync with Google Crypt Calendar' });
    const exportBtn = screen.getByRole('button', { name: 'Export Witching Syllabus (PDF)' });

    fireEvent.click(sync);
    expect(onToast).toHaveBeenCalledTimes(1);
    expect(onToast.mock.calls[0][0].length).toBeGreaterThan(0);

    onToast.mockClear();
    fireEvent.click(exportBtn);
    expect(onToast).toHaveBeenCalledTimes(1);
    expect(onToast.mock.calls[0][0].length).toBeGreaterThan(0);
  });

  it('makes no network calls and no localStorage writes', () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    const setItem = vi.spyOn(Storage.prototype, 'setItem');
    const removeItem = vi.spyOn(Storage.prototype, 'removeItem');

    render(<BellTollFooter onToast={vi.fn()} />);
    fireEvent.click(screen.getByRole('button', { name: 'Sync with Google Crypt Calendar' }));
    fireEvent.click(screen.getByRole('button', { name: 'Export Witching Syllabus (PDF)' }));

    expect(fetchMock).not.toHaveBeenCalled();
    expect(setItem).not.toHaveBeenCalled();
    expect(removeItem).not.toHaveBeenCalled();
  });
});
