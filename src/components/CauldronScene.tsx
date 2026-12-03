import type { CSSProperties } from 'react'
import { heatToneFor, sceneCaption, sceneIntensityFor } from '../utils/cauldron'
import '../styles/cauldronScene.css'

interface CauldronSceneProps {
  /** Brew heat stability, 0-100. Drives heat tone and intensity. */
  stability: number
  /** Increments on every stir; changing it replays the one-shot stir and splash burst. */
  stirKey: number
  /** When true, no animation class is added and a still frame is rendered. */
  reducedMotion: boolean
}

/** Per-element animation parameters, passed to CSS as custom properties. */
type Vars = CSSProperties & Record<`--${string}`, string | number>

// Fixed layouts keep the scene deterministic (no random per render).
const EMBERS = [
  { x: 128, dx: -14, dur: 3.2, delay: 0 },
  { x: 142, dx: 10, dur: 2.6, delay: 0.7 },
  { x: 156, dx: -6, dur: 3.6, delay: 1.3 },
  { x: 170, dx: 16, dur: 2.9, delay: 0.3 },
  { x: 184, dx: -12, dur: 3.4, delay: 1.9 },
  { x: 198, dx: 8, dur: 2.7, delay: 1.0 },
  { x: 150, dx: 20, dur: 3.8, delay: 2.2 },
  { x: 176, dx: -20, dur: 3.1, delay: 1.6 },
]

const BUBBLES = [
  { x: 120, r: 5, dur: 2.4, delay: 0 },
  { x: 142, r: 4, dur: 1.9, delay: 0.5 },
  { x: 160, r: 6, dur: 2.7, delay: 1.1 },
  { x: 180, r: 4, dur: 2.1, delay: 0.3 },
  { x: 198, r: 5, dur: 2.5, delay: 0.9 },
  { x: 132, r: 3, dur: 1.7, delay: 1.4 },
  { x: 170, r: 3, dur: 1.8, delay: 1.7 },
  { x: 190, r: 6, dur: 2.9, delay: 0.2 },
  { x: 150, r: 4, dur: 2.2, delay: 2.0 },
  { x: 208, r: 3, dur: 1.6, delay: 1.2 },
]

const SPLASHES = [
  { x: 124, dx: -22, dy: 30, dur: 1.5, delay: 0 },
  { x: 196, dx: 24, dy: 34, dur: 1.7, delay: 0.4 },
  { x: 150, dx: -10, dy: 40, dur: 1.4, delay: 0.8 },
  { x: 172, dx: 12, dy: 38, dur: 1.6, delay: 1.1 },
  { x: 138, dx: -30, dy: 26, dur: 1.3, delay: 0.2 },
  { x: 206, dx: 30, dy: 28, dur: 1.5, delay: 0.6 },
  { x: 160, dx: 4, dy: 46, dur: 1.2, delay: 0.9 },
  { x: 184, dx: 18, dy: 44, dur: 1.4, delay: 1.3 },
]

const STIR_DROPS = [
  { x: 132, dx: -34, dy: 44 },
  { x: 150, dx: -14, dy: 56 },
  { x: 170, dx: 10, dy: 60 },
  { x: 190, dx: 30, dy: 50 },
  { x: 205, dx: 42, dy: 38 },
  { x: 160, dx: -2, dy: 66 },
]

const STEAM = [
  { x: 130, dur: 4.2, delay: 0 },
  { x: 160, dur: 5, delay: 1.2 },
  { x: 190, dur: 4.6, delay: 2.1 },
]

/** Splash count per tone: more droplets as the brew heats up. */
const SPLASH_COUNT = { cool: 2, amber: 4, red: 8 } as const
/** Bubble count per tone. */
const BUBBLE_COUNT = { cool: 5, amber: 7, red: 10 } as const
/** Flame height multiplier per tone. */
const FLAME_SCALE = { cool: 0.75, amber: 1, red: 1.35 } as const

/** Live animated cauldron: fire, boiling brew, steam, ladle and crosshair. Pure SVG + CSS. */
export default function CauldronScene({ stability, stirKey, reducedMotion }: CauldronSceneProps) {
  const tone = heatToneFor(stability)
  const intensity = sceneIntensityFor(stability)
  const caption = sceneCaption(stability)

  const classes = ['cauldron-scene', `cauldron-scene--${tone}`]
  if (!reducedMotion) classes.push('cauldron-scene--live')

  const rootVars: Vars = {
    '--intensity': intensity,
    '--flame-scale': FLAME_SCALE[tone],
  }

  const stirred = stirKey > 0 && !reducedMotion

  return (
    <div className={classes.join(' ')} style={rootVars} data-tone={tone}>
      <svg
        className="cauldron-scene__svg"
        viewBox="0 0 320 300"
        aria-hidden="true"
        focusable="false"
      >
        <defs>
          <radialGradient id="cs-ground" cx="50%" cy="50%" r="50%">
            <stop offset="0%" className="cs-stop-glow" stopOpacity="0.9" />
            <stop offset="100%" className="cs-stop-glow" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="cs-brew" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" className="cs-stop-brew-hi" />
            <stop offset="100%" className="cs-stop-brew-lo" />
          </linearGradient>
          <linearGradient id="cs-iron" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" className="cs-stop-iron-edge" />
            <stop offset="35%" className="cs-stop-iron-mid" />
            <stop offset="100%" className="cs-stop-iron-edge" />
          </linearGradient>
        </defs>

        {/* Crosshair target */}
        <g className="cs-crosshair">
          <circle cx="52" cy="62" r="16" />
          <circle cx="52" cy="62" r="4" />
          <path d="M52 38 V50 M52 74 V86 M28 62 H40 M64 62 H76" />
        </g>

        {/* Ground glow */}
        <ellipse className="cs-ground" cx="160" cy="276" rx="130" ry="20" fill="url(#cs-ground)" />

        {/* Fire: four layered flames, each flickering at its own speed */}
        <g transform="translate(0 10)">
        <g className="cs-fire">
          <path className="cs-flame cs-flame--outer" d="M108 266 C96 240 118 226 112 204 C132 220 140 236 138 246 C146 226 150 214 160 190 C170 214 176 226 182 246 C180 236 188 220 208 204 C202 226 224 240 212 266 Z" />
          <path className="cs-flame cs-flame--mid" d="M126 266 C118 246 136 238 132 220 C146 230 152 242 152 250 C156 236 158 226 160 208 C164 226 168 236 168 250 C168 242 174 230 188 220 C184 238 202 246 194 266 Z" />
          <path className="cs-flame cs-flame--inner" d="M142 266 C138 252 150 246 148 232 C156 240 158 248 160 252 C162 248 164 240 172 232 C170 246 182 252 178 266 Z" />
          <path className="cs-flame cs-flame--core" d="M152 266 C150 258 157 254 160 244 C163 254 170 258 168 266 Z" />
        </g>
        </g>

        {/* Rising embers */}
        <g className="cs-embers">
          {EMBERS.map((e, i) => (
            <circle
              key={i}
              className="cs-ember"
              cx={e.x}
              cy={262}
              r={2}
              style={{ '--dx': `${e.dx}px`, '--dur': `${e.dur}s`, '--delay': `${e.delay}s` } as Vars}
            />
          ))}
        </g>

        {/* Pot legs and body */}
        <path className="cs-iron" d="M100 210 L88 254 L102 254 L118 224 Z M220 210 L232 254 L218 254 L202 224 Z" />
        <path className="cs-pot" d="M68 140 C64 200 92 232 160 232 C228 232 256 200 252 140 Z" fill="url(#cs-iron)" />
        <path className="cs-pot-shine" d="M82 156 C82 190 100 212 126 220" />
        {/* Rim and brew surface */}
        <ellipse className="cs-rim" cx="160" cy="140" rx="94" ry="20" />
        <ellipse className="cs-brew" cx="160" cy="141" rx="84" ry="14" fill="url(#cs-brew)" />
        <ellipse className="cs-brew-shine" cx="140" cy="137" rx="38" ry="4" />

        {/* Bubbles rising and popping at the surface */}
        <g className="cs-bubbles">
          {BUBBLES.slice(0, BUBBLE_COUNT[tone]).map((b, i) => (
            <circle
              key={i}
              className="cs-bubble"
              cx={b.x}
              cy={143}
              r={b.r}
              style={{ '--dur': `${b.dur}s`, '--delay': `${b.delay}s` } as Vars}
            />
          ))}
        </g>

        {/* Boiling splashes leaping from the surface */}
        <g className="cs-splashes">
          {SPLASHES.slice(0, SPLASH_COUNT[tone]).map((s, i) => (
            <circle
              key={i}
              className="cs-splash"
              cx={s.x}
              cy={136}
              r={2.5}
              style={{ '--dx': `${s.dx}px`, '--dy': `${-s.dy}px`, '--dur': `${s.dur}s`, '--delay': `${s.delay}s` } as Vars}
            />
          ))}
        </g>

        {/* Steam wisps */}
        <g className="cs-steam">
          {STEAM.map((s, i) => (
            <path
              key={i}
              className="cs-wisp"
              d={`M${s.x} 124 C${s.x - 12} 106 ${s.x + 12} 94 ${s.x} 74 C${s.x - 10} 58 ${s.x + 8} 50 ${s.x} 34`}
              style={{ '--dur': `${s.dur}s`, '--delay': `${s.delay}s` } as Vars}
            />
          ))}
        </g>

        {/* Stir burst: remounts on each stirKey change so the one-shot replays */}
        {stirred && (
          <g key={`burst-${stirKey}`} className="cs-burst">
            {STIR_DROPS.map((d, i) => (
              <circle
                key={i}
                className="cs-burst-drop"
                cx={d.x}
                cy={136}
                r={3}
                style={{ '--dx': `${d.dx}px`, '--dy': `${-d.dy}px` } as Vars}
              />
            ))}
          </g>
        )}

        {/* Ladle: sways continuously; the stir class replays when the key changes */}
        <g key={`ladle-${stirKey}`} className={`cs-ladle${stirred ? ' cs-ladle--stir' : ''}`}>
          <path className="cs-ladle-handle" d="M262 30 L184 134" />
          <ellipse className="cs-ladle-bowl" cx="180" cy="140" rx="12" ry="7" />
        </g>
      </svg>
      <span className="cauldron-scene__caption">{caption}</span>
    </div>
  )
}
