import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { CovenHubPage } from './CovenHubPage';

const karmaPill = () => document.querySelector('.coven-pill--karma')?.textContent ?? '';

describe('CovenHubPage smoke', () => {
  beforeEach(() => localStorage.clear());
  afterEach(cleanup);

  it('enters a room and a whisper increments karma', () => {
    render(
      <CovenHubPage xp={0} onAddXp={vi.fn()} onToast={vi.fn()} reducedMotion now={new Date(0)} random={() => 0} />,
    );
    fireEvent.click(screen.getByLabelText('Enter Chamber: Catacomb Silent Vigil'));
    expect(screen.getByLabelText('Leave Chamber: Catacomb Silent Vigil')).toBeTruthy();
    expect(document.querySelector('[role="status"]')?.textContent).toContain('Entered Catacomb Silent Vigil');

    const before = karmaPill();
    fireEvent.click(screen.getByLabelText('Send Ghost Whisper to Banshee Betty (+5 Karma)'));
    expect(screen.getByLabelText('Whisper sent to Banshee Betty')).toBeTruthy();
    expect(karmaPill()).not.toBe(before);
  });
});
