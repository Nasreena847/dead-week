import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { PerpetualCandelabra } from './PerpetualCandelabra'

const state = vi.hoisted(() => ({
  enabled: false,
  toggle: vi.fn(),
  onError: undefined as undefined | ((message: string) => void),
}))

vi.mock('../hooks/useSoundscape', () => ({
  useSoundscape: (opts?: { onError?: (message: string) => void }) => {
    state.onError = opts?.onError
    return { enabled: state.enabled, toggle: state.toggle }
  },
}))

afterEach(() => {
  cleanup()
  state.enabled = false
  state.toggle.mockReset()
  state.onError = undefined
})

describe('PerpetualCandelabra', () => {
  it('starts off with aria-pressed false', () => {
    render(<PerpetualCandelabra reducedMotion={false} onToast={vi.fn()} />)
    const btn = screen.getByRole('button', { name: 'Soundscape Off' })
    expect(btn.getAttribute('aria-pressed')).toBe('false')
  })

  it('shows On and aria-pressed true when enabled', () => {
    state.enabled = true
    render(<PerpetualCandelabra reducedMotion={false} onToast={vi.fn()} />)
    const btn = screen.getByRole('button', { name: 'Soundscape On' })
    expect(btn.getAttribute('aria-pressed')).toBe('true')
  })

  it('calls toggle on click', () => {
    render(<PerpetualCandelabra reducedMotion={false} onToast={vi.fn()} />)
    fireEvent.click(screen.getByRole('button'))
    expect(state.toggle).toHaveBeenCalledTimes(1)
  })

  it('forwards hook errors to onToast', () => {
    const onToast = vi.fn()
    render(<PerpetualCandelabra reducedMotion={false} onToast={onToast} />)
    state.onError?.('Soundscape is unavailable')
    expect(onToast).toHaveBeenCalledWith('Soundscape is unavailable')
  })

  it('renders three candles, caption and frequency', () => {
    render(<PerpetualCandelabra reducedMotion={false} onToast={vi.fn()} />)
    const items = screen.getAllByRole('listitem').map((li) => li.textContent)
    expect(items).toEqual(['Focus', 'Solitude', 'Calm'])
    expect(screen.getByText('Catacombs Rain & Hearth Echoes')).toBeTruthy()
    expect(screen.getByText('432Hz Spell Frequency')).toBeTruthy()
  })

  it('applies the flicker class only when motion is allowed', () => {
    const { container, rerender } = render(
      <PerpetualCandelabra reducedMotion={false} onToast={vi.fn()} />,
    )
    const root = container.querySelector('.perpetual-candelabra')!
    expect(root.classList.contains('perpetual-candelabra--flicker')).toBe(true)
    rerender(<PerpetualCandelabra reducedMotion={true} onToast={vi.fn()} />)
    expect(
      container.querySelector('.perpetual-candelabra')!.classList.contains('perpetual-candelabra--flicker'),
    ).toBe(false)
  })
})
