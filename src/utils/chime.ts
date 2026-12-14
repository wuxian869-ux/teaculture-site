/**
 * Safe, subtle ceramic-bell chime using Web Audio API.
 * Gracefully no-ops in headless/test environments or when audio is blocked.
 */
export function playTeaChime(isFinal = false): void {
  if (typeof window === 'undefined') return
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!AudioCtx) return

  try {
    const ctx = new AudioCtx()
    const now = ctx.currentTime

    const playTone = (freq: number, startOffset: number, duration: number, peakGain: number) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'sine'
      osc.frequency.setValueAtTime(freq, now + startOffset)

      gain.gain.setValueAtTime(0.0001, now + startOffset)
      gain.gain.exponentialRampToValueAtTime(peakGain, now + startOffset + 0.02)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + startOffset + duration)

      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start(now + startOffset)
      osc.stop(now + startOffset + duration + 0.05)
    }

    // Warm ceramic resonance
    playTone(528, 0, 1.2, 0.14)
    playTone(1056, 0, 0.7, 0.04)

    if (isFinal) {
      playTone(660, 0.32, 1.4, 0.12)
      playTone(1320, 0.32, 0.8, 0.03)
    }

    window.setTimeout(() => {
      ctx.close().catch(() => {})
    }, 2000)
  } catch {
    // Ignore audio context restrictions gracefully
  }
}
