import { useCallback, useEffect, useRef, useState } from 'react'
import { getAudioContextCtor } from './audioContext'

export const SOUND_UNAVAILABLE_MESSAGE = 'Sound is unavailable'

/** Low organ drone: detuned partials (Hz, detune in cents, waveform, relative level). */
const DRONE_PARTIALS: ReadonlyArray<{
  freq: number
  detune: number
  type: OscillatorType
  level: number
}> = [
    { freq: 55, detune: -6, type: 'sine', level: 0.5 },
    { freq: 55, detune: 7, type: 'triangle', level: 0.25 },
    { freq: 82.41, detune: 3, type: 'sine', level: 0.3 },
    { freq: 110, detune: -4, type: 'triangle', level: 0.15 },
  ]

const MASTER_LEVEL = 0.12
const FADE_IN_SECONDS = 2.5

interface AudioGraph {
  ctx: AudioContext
  oscillators: OscillatorNode[]
}

interface Options {
  onError?: (message: string) => void
}

/** Stops every oscillator and closes the context. Never throws. */
function teardown(graph: AudioGraph): void {
  for (const osc of graph.oscillators) {
    try {
      osc.stop()
    } catch {
      /* already stopped */
    }
    try {
      osc.disconnect()
    } catch {
      /* already disconnected */
    }
  }
  try {
    void Promise.resolve(graph.ctx.close()).catch(() => undefined)
  } catch {
    /* ignore */
  }
}

/** Builds the drone graph. Throws if Web Audio is unavailable or construction fails. */
function buildGraph(): AudioGraph {
  const Ctor = getAudioContextCtor()
  if (!Ctor) throw new Error('AudioContext unavailable')
  const ctx = new Ctor()
  const oscillators: OscillatorNode[] = []
  try {
    const master = ctx.createGain()
    // Slow fade-in from silence so the drone swells rather than clicks.
    master.gain.setValueAtTime(0, ctx.currentTime)
    master.gain.linearRampToValueAtTime(MASTER_LEVEL, ctx.currentTime + FADE_IN_SECONDS)
    master.connect(ctx.destination)

    for (const p of DRONE_PARTIALS) {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = p.type
      osc.frequency.value = p.freq
      osc.detune.value = p.detune
      gain.gain.value = p.level
      osc.connect(gain)
      gain.connect(master)
      osc.start()
      oscillators.push(osc)
    }
  } catch (err) {
    teardown({ ctx, oscillators })
    throw err
  }
  return { ctx, oscillators }
}

/**
 * Ambient organ drone, off by default. Audio nodes are created lazily on the first
 * enable and fully released on disable and unmount. Failures keep sound off and call onError.
 */
export function useAmbientSound({ onError }: Options = {}) {
  const [enabled, setEnabledState] = useState(false)
  const graphRef = useRef<AudioGraph | null>(null)
  // Incremented on every request so a slow resume() cannot override a later disable.
  const requestRef = useRef(0)
  const onErrorRef = useRef(onError)

  useEffect(() => {
    onErrorRef.current = onError
  }, [onError])

  const stop = useCallback(() => {
    const graph = graphRef.current
    graphRef.current = null
    if (graph) teardown(graph)
  }, [])

  const setEnabled = useCallback(
    (on: boolean) => {
      const token = ++requestRef.current
      if (!on) {
        stop()
        setEnabledState(false)
        return
      }
      if (graphRef.current) return

      const fail = () => {
        stop()
        setEnabledState(false)
        onErrorRef.current?.(SOUND_UNAVAILABLE_MESSAGE)
      }

      let graph: AudioGraph
      try {
        graph = buildGraph()
      } catch {
        fail()
        return
      }
      graphRef.current = graph

      let resumed: Promise<void>
      try {
        resumed = Promise.resolve(graph.ctx.resume())
      } catch {
        fail()
        return
      }
      resumed.then(
        () => {
          if (token === requestRef.current && graphRef.current === graph) {
            setEnabledState(true)
          }
        },
        () => {
          if (token === requestRef.current) fail()
        },
      )
    },
    [stop],
  )

  const toggle = useCallback(() => {
    setEnabled(!(graphRef.current !== null))
  }, [setEnabled])

  // Release all audio on unmount and ignore any pending resume.
  useEffect(() => {
    return () => {
      requestRef.current++
      stop()
    }
  }, [stop])

  return { enabled, toggle, setEnabled }
}

export default useAmbientSound
