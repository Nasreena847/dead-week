import { useCallback, useEffect, useRef, useState } from 'react'
import { getAudioContextCtor } from './audioContext'

export const BUBBLING_SOUND_UNAVAILABLE_MESSAGE = 'Sound is unavailable'

const NOISE_SECONDS = 2
const BANDPASS_HZ = 500
const MASTER_LEVEL = 0.1
const FADE_IN_SECONDS = 1

interface BubblingGraph {
  ctx: AudioContext
  sources: AudioScheduledSourceNode[]
}

export interface UseBubblingSoundOptions {
  onError?: (message: string) => void
}

/** Stops every source and closes the context. Never throws. */
function teardown(graph: BubblingGraph): void {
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

/** Builds a looping, bandpass-filtered white-noise graph. Throws if Web Audio fails. */
function buildBubblingGraph(): BubblingGraph {
  const Ctor = getAudioContextCtor()
  if (!Ctor) throw new Error('AudioContext unavailable')
  const ctx = new Ctor()
  const sources: AudioScheduledSourceNode[] = []
  try {
    const size = Math.floor(NOISE_SECONDS * ctx.sampleRate)
    const buffer = ctx.createBuffer(1, size, ctx.sampleRate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < size; i++) data[i] = Math.random() * 2 - 1

    const noise = ctx.createBufferSource()
    noise.buffer = buffer
    noise.loop = true

    // The bandpass shapes raw noise into a bubbling timbre.
    const bandpass = ctx.createBiquadFilter()
    bandpass.type = 'bandpass'
    bandpass.frequency.value = BANDPASS_HZ

    const gain = ctx.createGain()
    gain.gain.setValueAtTime(0, ctx.currentTime)
    gain.gain.linearRampToValueAtTime(MASTER_LEVEL, ctx.currentTime + FADE_IN_SECONDS)

    noise.connect(bandpass)
    bandpass.connect(gain)
    gain.connect(ctx.destination)
    noise.start()
    sources.push(noise)
  } catch (err) {
    teardown({ ctx, sources })
    throw err
  }
  return { ctx, sources }
}

/**
 * Optional cauldron bubbling sound, off by default. Audio is created lazily on enable and
 * released on disable and unmount. Failures keep sound off and call onError.
 */
export function useBubblingSound({ onError }: UseBubblingSoundOptions = {}) {
  const [enabled, setEnabled] = useState(false)
  const graphRef = useRef<BubblingGraph | null>(null)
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
      onErrorRef.current?.(BUBBLING_SOUND_UNAVAILABLE_MESSAGE)
    }

    let graph: BubblingGraph
    try {
      graph = buildBubblingGraph()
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

export default useBubblingSound
