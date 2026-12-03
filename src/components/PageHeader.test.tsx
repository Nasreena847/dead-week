import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, screen, fireEvent, cleanup } from '@testing-library/react'
import { PageHeader } from './PageHeader'

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

describe('PageHeader', () => {
  it('renders eyebrow, heading and subtitle with the live count', () => {
    const { container } = render(
      <PageHeader subjectCount={4} onTollKnell={() => {}} onNewTombstone={() => {}} />,
    )
    expect(screen.getByText('CATACOMB SANCTUM // DEAD WEEK EPOCH')).toBeTruthy()
    const h = screen.getByRole('heading', { name: 'Graveyard of Finals' })
    expect(h.id).toBe('tombstones-page-title')
    const sub = container.querySelector('.page-header__subtitle')!
    expect(sub.textContent?.replace(/\s+/g, ' ').trim()).toBe(
      '4 cursed examinations entombed for this Dead Week. Quell the impending doom threshold before the midnight bells toll.',
    )
  })

  it('Toll Death Knell calls onTollKnell even when AudioContext throws', () => {
    vi.stubGlobal(
      'AudioContext',
      function () {
        throw new Error('blocked')
      },
    )
    const onTollKnell = vi.fn()
    render(<PageHeader subjectCount={0} onTollKnell={onTollKnell} onNewTombstone={() => {}} />)
    fireEvent.click(screen.getByRole('button', { name: 'Toll Death Knell' }))
    expect(onTollKnell).toHaveBeenCalledTimes(1)
  })

  it('Carve button calls onNewTombstone', () => {
    const onNewTombstone = vi.fn()
    render(<PageHeader subjectCount={1} onTollKnell={() => {}} onNewTombstone={onNewTombstone} />)
    fireEvent.click(screen.getByRole('button', { name: '+ Carve New Tombstone' }))
    expect(onNewTombstone).toHaveBeenCalledTimes(1)
  })
})
