import { useCallback, useEffect, useRef, useState } from 'react'
import { getAudioContextCtor } from './audioContext'

export const SOUNDSCAPE_UNAVAILABLE_MESSAGE = 'Soundscape is unavailable'

const NOISE_SECONDS = 2
const MASTER_LEVEL = 0.12
const FADE_IN_SECONDS = 1
const RAIN_HIGHPASS_HZ = 1000
const RAIN_BANDPASS_HZ = 4000
const RAIN_LEVEL = 0.5
const HEARTH_LOWPASS_HZ = 400
const HEARTH_LEVEL = 0.8
const TONE_HZ = 432
const TONE_LEVEL = 0.05

interface SoundscapeGraph {
  ctx: AudioContext
  sources: AudioScheduledSourceNode[]
}

export interface UseSoundscapeOptions {
  onError?: (message: string) => void
}

export interface UseSoundscapeResult {
  enabled: boolean
  toggle: () => void
}

/** Stops every source and closes the context. Never throws. */
function teardown(graph: SoundscapeGraph): void {
  for (const src of graph.sources) {
    try {
      src.stop()
    } catch {
      /* already stopped */
    }
    try {
      src.disconnect()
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

/** Looping white-noise source. Each layer gets its own buffer so the layers stay uncorrelated. */
function createNoise(ctx: AudioContext): AudioBufferSourceNode {
  const size = Math.floor(NOISE_SECONDS * ctx.sampleRate)
  const buffer = ctx.createBuffer(1, size, ctx.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < size; i++) data[i] = Math.random() * 2 - 1
  const noise = ctx.createBufferSource()
  noise.buffer = buffer
  noise.loop = true
  return noise
}

/** Builds rain + hearth noise layers and a quiet 432Hz sine behind one master gain. Throws on failure. */
function buildSoundscapeGraph(): SoundscapeGraph {
  const Ctor = getAudioContextCtor()
  if (!Ctor) throw new Error('AudioContext unavailable')
  const ctx = new Ctor()
  const sources: AudioScheduledSourceNode[] = []
  try {
    const master = ctx.createGain()
    master.gain.setValueAtTime(0, ctx.currentTime)
    master.gain.linearRampToValueAtTime(MASTER_LEVEL, ctx.currentTime + FADE_IN_SECONDS)
    master.connect(ctx.destination)

    // Rain: highpass then bandpass leaves a hissing, high-frequency patter.
    const rain = createNoise(ctx)
    const rainHigh = ctx.createBiquadFilter()
    rainHigh.type = 'highpass'
    rainHigh.frequency.value = RAIN_HIGHPASS_HZ
    const rainBand = ctx.createBiquadFilter()
    rainBand.type = 'bandpass'
    rainBand.frequency.value = RAIN_BANDPASS_HZ
    const rainGain = ctx.createGain()
    rainGain.gain.value = RAIN_LEVEL
    rain.connect(rainHigh)
    rainHigh.connect(rainBand)
    rainBand.connect(rainGain)
    rainGain.connect(master)

    // Hearth: lowpassed noise gives a soft, low crackle bed.
    const hearth = createNoise(ctx)
    const hearthLow = ctx.createBiquadFilter()
    hearthLow.type = 'lowpass'
    hearthLow.frequency.value = HEARTH_LOWPASS_HZ
    const hearthGain = ctx.createGain()
    hearthGain.gain.value = HEARTH_LEVEL
    hearth.connect(hearthLow)
    hearthLow.connect(hearthGain)
    hearthGain.connect(master)

    const tone = ctx.createOscillator()
    tone.type = 'sine'
    tone.frequency.value = TONE_HZ
    const toneGain = ctx.createGain()
    toneGain.gain.value = TONE_LEVEL
    tone.connect(toneGain)
    toneGain.connect(master)

    rain.start()
    sources.push(rain)
    hearth.start()
    sources.push(hearth)
    tone.start()
    sources.push(tone)
  } catch (err) {
    teardown({ ctx, sources })
    throw err
  }
  return { ctx, sources }
}

/**
 * Optional candelabra soundscape, off by default. Audio is created lazily on enable and
 * released on disable and unmount. Failures keep sound off and call onError.
 */
export function useSoundscape({ onError }: UseSoundscapeOptions = {}): UseSoundscapeResult {
  const [enabled, setEnabled] = useState(false)
  const graphRef = useRef<SoundscapeGraph | null>(null)
  // Incremented per request so a slow resume() cannot override a later disable.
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

  const toggle = useCallback(() => {
    const token = ++requestRef.current
    if (graphRef.current) {
      stop()
      setEnabled(false)
      return
    }

    const fail = () => {
      stop()
      setEnabled(false)
      onErrorRef.current?.(SOUNDSCAPE_UNAVAILABLE_MESSAGE)
    }

    let graph: SoundscapeGraph
    try {
      graph = buildSoundscapeGraph()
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
        if (token === requestRef.current && graphRef.current === graph) setEnabled(true)
      },
      () => {
        if (token === requestRef.current) fail()
      },
    )
  }, [stop])

  // Release all audio on unmount and ignore any pending resume.
  useEffect(() => {
    return () => {
      requestRef.current++
      stop()
    }
  }, [stop])

  return { enabled, toggle }
}

export default useSoundscape
