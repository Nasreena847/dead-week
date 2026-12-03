/** Duration of the bell decay, in seconds. */
const KNELL_SECONDS = 1.2

/**
 * Demo feature: plays a short, low bell tone. Silently no-ops if the Web Audio
 * API is unavailable or blocked (autoplay policy, jsdom). Never throws.
 */
export function playDeathKnell(audioCtor?: typeof AudioContext): void {
  try {
    // Resolve the default inside try: the globals may be undefined.
    const Ctor =
      audioCtor ??
      (typeof AudioContext !== 'undefined'
        ? AudioContext
        : (globalThis as unknown as { webkitAudioContext?: typeof AudioContext })
            .webkitAudioContext)
    if (!Ctor) return

    const ctx = new Ctor()
    const now = ctx.currentTime
    const end = now + KNELL_SECONDS

    // Fundamental plus a quieter inharmonic partial for a bell-like timbre.
    const partials: Array<[number, number]> = [
      [110, 0.35],
      [275, 0.12],
    ]
    for (const [freq, peak] of partials) {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'sine'
      osc.frequency.value = freq
      gain.gain.setValueAtTime(peak, now)
      gain.gain.exponentialRampToValueAtTime(0.0001, end)
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start(now)
      osc.stop(end)
    }

    // Release the context once the tone has finished; ignore any failure.
    setTimeout(() => {
      try {
        void ctx.close().catch(() => {})
      } catch {
        /* ignore */
      }
    }, KNELL_SECONDS * 1000 + 100)
  } catch {
    /* Audio is optional; swallow every error. */
  }
}
