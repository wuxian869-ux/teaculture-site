/**
 * Synthesizes a quiet, ceramic-bell chime using the Web Audio API.
 * Gracefully no-ops in headless / test environments where AudioContext is unavailable.
 */
export function playBrewingChime(): void {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext
    if (!AudioCtx) return

    const ctx = new AudioCtx()
    const now = ctx.currentTime

    // Fundamental + soft fifth harmonic for a serene Kyoto tea-house bell tone
    const frequencies = [528, 792]
    frequencies.forEach((freq, idx) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()

      osc.type = 'sine'
      osc.frequency.setValueAtTime(freq, now)

      const peakGain = idx === 0 ? 0.14 : 0.045
      gain.gain.setValueAtTime(0.0001, now)
      gain.gain.exponentialRampToValueAtTime(peakGain, now + 0.03)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.4)

      osc.connect(gain)
      gain.connect(ctx.destination)

      osc.start(now)
      osc.stop(now + 1.45)
    })

    window.setTimeout(() => {
      ctx.close().catch(() => {
        /* ignore close errors */
      })
    }, 1600)
  } catch {
    // Safe fallback when Web Audio is blocked or unsupported
  }
}
