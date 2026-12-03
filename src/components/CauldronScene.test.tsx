import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, render } from '@testing-library/react'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import CauldronScene from './CauldronScene'

afterEach(cleanup)

const root = (c: HTMLElement) => c.querySelector('.cauldron-scene') as HTMLElement

describe('CauldronScene', () => {
  it('hides the svg from assistive tech and draws at least 3 flames', () => {
    const { container } = render(<CauldronScene stability={74} stirKey={0} reducedMotion={false} />)
    expect(container.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true')
    expect(container.querySelectorAll('.cs-flame').length).toBeGreaterThanOrEqual(3)
  })

  it.each([
    [30, 'cool'],
    [74, 'amber'],
    [95, 'red'],
  ])('stability %i has tone %s', (stability, tone) => {
    const { container } = render(<CauldronScene stability={stability} stirKey={0} reducedMotion={false} />)
    expect(root(container).getAttribute('data-tone')).toBe(tone)
  })

  it('provides a text alternative caption', () => {
    const { container } = render(<CauldronScene stability={74} stirKey={0} reducedMotion={false} />)
    expect(container.querySelector('.cauldron-scene__caption')?.textContent).toBe(
      'Cauldron simmering, heat 74%',
    )
  })

  it('has the live class normally and omits it under reduced motion', () => {
    const live = render(<CauldronScene stability={74} stirKey={0} reducedMotion={false} />)
    expect(root(live.container).classList.contains('cauldron-scene--live')).toBe(true)
    cleanup()
    const still = render(<CauldronScene stability={74} stirKey={0} reducedMotion={true} />)
    expect(root(still.container).classList.contains('cauldron-scene--live')).toBe(false)
  })

  it('renders no stir burst under reduced motion', () => {
    const { container } = render(<CauldronScene stability={74} stirKey={3} reducedMotion={true} />)
    expect(container.querySelector('.cs-burst')).toBeNull()
    expect(container.querySelector('.cs-ladle--stir')).toBeNull()
  })

  it('renders a stir burst when motion is allowed', () => {
    const { container } = render(<CauldronScene stability={74} stirKey={3} reducedMotion={false} />)
    expect(container.querySelector('.cs-burst')).not.toBeNull()
  })

  it('renders more bubbles at red than amber', () => {
    const amber = render(<CauldronScene stability={74} stirKey={0} reducedMotion={false} />)
    const amberCount = amber.container.querySelectorAll('.cs-bubble').length
    cleanup()
    const red = render(<CauldronScene stability={95} stirKey={0} reducedMotion={false} />)
    expect(red.container.querySelectorAll('.cs-bubble').length).toBeGreaterThan(amberCount)
  })

  it('stylesheet disables animation in the prefers-reduced-motion block', () => {
    const css = readFileSync(resolve(__dirname, '../styles/cauldronScene.css'), 'utf8')
    const start = css.indexOf('@media (prefers-reduced-motion: reduce)')
    expect(start).toBeGreaterThan(-1)
    expect(css.slice(start)).toMatch(/animation:\s*none/)
  })
})
