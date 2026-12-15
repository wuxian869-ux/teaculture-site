let sharedAudioContext: AudioContext | null = null

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext
  if (!AudioCtx) return null
  if (!sharedAudioContext || sharedAudioContext.state === 'closed') {
    sharedAudioContext = new AudioCtx()
  }
  return sharedAudioContext
}

export function unlockBrewingAudio(): boolean {
  try {
    const ctx = getAudioContext()
    if (!ctx) return false
    if (ctx.state === 'suspended') {
      void ctx.resume().catch(() => {})
    }
    return true
  } catch {
    return false
  }
}

export function playBrewingChime(): boolean {
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate([180, 90, 180])
    }
  } catch {}

  try {
    const ctx = getAudioContext()
    if (!ctx) return false
    if (ctx.state === 'suspended') {
      void ctx.resume().catch(() => {})
      return false
    }

    const now = ctx.currentTime
    const frequencies = [528, 792]
    frequencies.forEach((freq, idx) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'sine'
      osc.frequency.setValueAtTime(freq, now)

      const peak = idx === 0 ? 0.14 : 0.06
      gain.gain.setValueAtTime(0.0001, now)
      gain.gain.exponentialRampToValueAtTime(peak, now + 0.04)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.35)

      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start(now)
      osc.stop(now + 1.4)
    })
    return true
  } catch {
    return false
  }
}

export function resetBrewingAudioForTests(): void {
  sharedAudioContext = null
}
