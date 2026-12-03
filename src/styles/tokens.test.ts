import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

// Read via fs: vitest does not return raw text for CSS `?raw` imports reliably.
const read = (name: string) => readFileSync(join(__dirname, name), 'utf8')
const tokensCss = read('tokens.css')
const globalCss = read('global.css')
const subjectgridCss = read('subjectgrid.css')
const introCss = read('intro.css')
const tombstoneScoped = ['pageHeader','doomMeter','filterTabs','tombstoneCard','casperCard','crowCard','tombstones'].map((n) => [n + '.css', read(n + '.css')] as const)

/**
 * Smoke tests for tokens.css.
 * Validates: Requirements 1.1, 1.2, 1.4, 1.7
 */

/** Parses a #rgb / #rrggbb hex color into [r, g, b] (0-255). */
function parseHex(hex: string): [number, number, number] {
  let h = hex.replace('#', '')
  if (h.length === 3) h = h.split('').map((c) => c + c).join('')
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)) as [number, number, number]
}

/** WCAG relative luminance. */
function luminance([r, g, b]: [number, number, number]): number {
  const [R, G, B] = [r, g, b].map((v) => {
    const s = v / 255
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4)
  })
  return 0.2126 * R + 0.7152 * G + 0.0722 * B
}

/** WCAG contrast ratio between two hex colors. */
function contrastRatio(a: string, b: string): number {
  const la = luminance(parseHex(a))
  const lb = luminance(parseHex(b))
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05)
}

/** Reads all `--name: value;` declarations from tokens.css. */
function readTokens(css: string): Record<string, string> {
  const out: Record<string, string> = {}
  const re = /(--[\w-]+)\s*:\s*([^;]+);/g
  let m: RegExpExecArray | null
  while ((m = re.exec(css))) out[m[1]] = m[2].trim()
  return out
}

const tokens = readTokens(tokensCss.replace(/\/\*[\s\S]*?\*\//g, ''))

describe('tokens.css', () => {
  it('defines all five token categories', () => {
    const names = Object.keys(tokens)
    expect(names.some((n) => n.startsWith('--color-'))).toBe(true)
    expect(names.some((n) => n.startsWith('--radius-'))).toBe(true)
    expect(names.some((n) => n.startsWith('--space-'))).toBe(true)
    expect(names.some((n) => n.startsWith('--shadow-'))).toBe(true)
    expect(names.some((n) => n.startsWith('--font-'))).toBe(true)
  })

  it('uses only multiples of 8px between 8 and 128 for spacing tokens', () => {
    const spaces = Object.entries(tokens).filter(([n]) => n.startsWith('--space-'))
    expect(spaces.length).toBeGreaterThan(0)
    for (const [name, value] of spaces) {
      const m = /^(\d+)px$/.exec(value)
      expect(m, `${name} must be a px value`).not.toBeNull()
      const px = Number(m![1])
      expect(px % 8, `${name} = ${value}`).toBe(0)
      expect(px).toBeGreaterThanOrEqual(8)
      expect(px).toBeLessThanOrEqual(128)
    }
  })

  it('has text/base contrast of at least 4.5:1', () => {
    expect(contrastRatio(tokens['--color-text'], tokens['--color-base'])).toBeGreaterThanOrEqual(4.5)
  })
})

describe('grimoire tokens', () => {
  it('defines panel, accent, status, radius, label and font tokens', () => {
    for (const n of [
      '--color-bg-deep', '--color-panel', '--color-border-subtle', '--color-accent-orange',
      '--shadow-glow-orange', '--status-exorcised', '--status-urgent', '--status-pending',
      '--status-critical', '--radius-panel', '--radius-panel-lg', '--label-size', '--font-ui',
    ]) {
      expect(tokens[n], n).toBeDefined()
    }
  })

  it('uses Space Grotesk for UI text and keeps the gothic display font', () => {
    expect(tokens['--font-ui']).toContain('Space Grotesk')
    expect(tokens['--font-display']).toContain('Creepster')
  })

  it('uses 16px to 20px panel radii', () => {
    for (const n of ['--radius-panel', '--radius-panel-lg']) {
      const px = Number(/^(\d+)px$/.exec(tokens[n])![1])
      expect(px).toBeGreaterThanOrEqual(16)
      expect(px).toBeLessThanOrEqual(20)
    }
  })

  it('gives the four status colors distinct values', () => {
    const vals = ['exorcised', 'urgent', 'pending', 'critical'].map((s) => tokens[`--status-${s}`])
    expect(new Set(vals).size).toBe(4)
  })

  it('keeps body text readable on the new backgrounds (4.5:1)', () => {
    expect(contrastRatio(tokens['--color-text'], tokens['--color-bg-deep'])).toBeGreaterThanOrEqual(4.5)
    expect(contrastRatio(tokens['--color-text'], tokens['--color-panel'])).toBeGreaterThanOrEqual(4.5)
  })

  it('loads Space Grotesk, sets a focus outline and respects reduced motion', () => {
    expect(readFileSync(join(__dirname, '../../index.html'), 'utf8')).toContain('Space+Grotesk')
    expect(globalCss).toMatch(/:focus-visible\s*{[^}]*outline/)
    expect(globalCss).toContain('prefers-reduced-motion: reduce')
  })
})

/**
 * Scan scope: only stylesheets created or rewritten by this spec.
 * Excluded (older specs, not yet converted; still use legacy aliases):
 * App.css, index.css, atmosphere.css, tombstone.css, wisp.css.
 */
const scopedFiles: Record<string, string> = {
  'global.css': globalCss,
  'subjectgrid.css': subjectgridCss,
  'intro.css': introCss,
  ...Object.fromEntries(tombstoneScoped),
}

/** Removes comments and the contents of var(...) so fallbacks are not flagged. */
function stripNoise(css: string): string {
  let s = css.replace(/\/\*[\s\S]*?\*\//g, '')
  let prev = ''
  while (prev !== s) {
    prev = s
    s = s.replace(/var\([^()]*\)/g, 'var()')
  }
  return s
}

/**
 * Allowed exceptions: `border-radius: 50%` (circle shape, not a radius size),
 * and `margin: -1px` (standard visually-hidden pattern).
 * Returns "file: prop: value" strings for hard-coded design values. */
function findViolations(file: string, css: string): string[] {
  const out: string[] = []
  const decl = /([\w-]+)\s*:\s*([^;{}]+)(?=;|})/g
  const body = stripNoise(css)
  let m: RegExpExecArray | null
  while ((m = decl.exec(body))) {
    const prop = m[1]
    const value = m[2].trim()
    if (prop === '--state-color' && value === 'var()') continue // per-card alias to a status token
    if (prop.startsWith('--')) {
      out.push(`${file}: ${prop}: ${value} (custom property declared outside tokens.css)`)
      continue
    }
    if (/#[0-9a-fA-F]{3,8}\b/.test(value) || /\b(rgba?|hsla?)\(/.test(value)) {
      out.push(`${file}: ${prop}: ${value} (color)`)
    }
    if (/radius/.test(prop) && /\d/.test(value) && !/^(0|0px|50%)$/.test(value)) {
      out.push(`${file}: ${prop}: ${value} (radius)`)
    }
    if (/^(padding|margin|gap|row-gap|column-gap)(-|$)/.test(prop) && value !== '-1px' && /\d+(\.\d+)?(px|rem|em)/.test(value)) {
      out.push(`${file}: ${prop}: ${value} (spacing)`)
    }
    if (/shadow/.test(prop) && prop !== 'filter' && value !== 'none' && !/^(var\(\)\s*,?\s*)+$/.test(value)) {
      out.push(`${file}: ${prop}: ${value} (shadow)`)
    }
    if (prop === 'font-family' && !/^var\(\)$/.test(value) && !/^inherit$/.test(value)) {
      out.push(`${file}: ${prop}: ${value} (font family)`)
    }
  }
  return out
}

describe('component CSS scan', () => {
  for (const [file, css] of Object.entries(scopedFiles)) {
    it(`${file} is non-empty and has no hard-coded colors, radii, spacing, shadows, or font families`, () => {
      expect(css.length).toBeGreaterThan(0)
      expect(findViolations(file, css)).toEqual([])
    })
  }
})
