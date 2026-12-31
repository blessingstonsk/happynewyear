/**
 * Firework sounds, synthesised in the browser so there is nothing to download.
 * Silent until the visitor turns them on.
 */
class AudioEngine {
  ctx = null
  effects = false
  lastBoom = 0

  /** Must first be called from a click or key press. */
  wake() {
    if (!this.ctx) {
      const Ctx = window.AudioContext || window.webkitAudioContext
      if (!Ctx) return false
      this.ctx = new Ctx()

      const limiter = this.ctx.createDynamicsCompressor()
      limiter.threshold.value = -14
      limiter.connect(this.ctx.destination)
      this.out = limiter

      const seconds = 2.8
      const rate = this.ctx.sampleRate
      const impulse = this.ctx.createBuffer(2, rate * seconds, rate)
      for (let c = 0; c < 2; c++) {
        const data = impulse.getChannelData(c)
        for (let i = 0; i < data.length; i++) {
          data[i] = (Math.random() * 2 - 1) * (1 - i / data.length) ** 3
        }
      }
      this.reverb = this.ctx.createConvolver()
      this.reverb.buffer = impulse
      const wet = this.ctx.createGain()
      wet.gain.value = 0.32
      this.reverb.connect(wet).connect(this.out)

      this.noise = this.ctx.createBuffer(1, rate * 2, rate)
      const n = this.noise.getChannelData(0)
      for (let i = 0; i < n.length; i++) n[i] = Math.random() * 2 - 1
    }
    this.ctx.resume()
    return true
  }

  setEffects(on) {
    this.effects = on && this.wake()
    return this.effects
  }

  /** A firework going off. `pan` runs from 0 (left) to 1 (right). */
  boom(pan = 0.5) {
    if (!this.effects) return
    const now = this.ctx.currentTime
    if (now - this.lastBoom < 0.12) return
    this.lastBoom = now

    const stereo = this.ctx.createStereoPanner()
    stereo.pan.value = (pan - 0.5) * 1.3
    stereo.connect(this.out)
    stereo.connect(this.reverb)
    const layer = (type, freq, end, level, delay, decay) => {
      const src = this.ctx.createBufferSource()
      src.buffer = this.noise
      const filter = this.ctx.createBiquadFilter()
      filter.type = type
      filter.frequency.setValueAtTime(freq, now + delay)
      filter.frequency.exponentialRampToValueAtTime(end, now + delay + decay)
      const gain = this.ctx.createGain()
      gain.gain.setValueAtTime(0.0001, now + delay)
      gain.gain.exponentialRampToValueAtTime(level, now + delay + 0.004)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + delay + decay)
      src.connect(filter).connect(gain).connect(stereo)
      src.start(now + delay, Math.random() * 0.5, decay + 0.1)
    }
    // The boom, a sharp crack that small phone speakers can carry, then crackling sparks.
    layer('lowpass', 420, 60, 1.3, 0, 0.9)
    layer('bandpass', 1500, 500, 0.9, 0, 0.22)
    for (let i = 0; i < 16; i++) {
      const pop = 1800 + Math.random() * 2600
      layer('bandpass', pop, pop * 0.7, 0.12 + Math.random() * 0.3, 0.3 + Math.random() * 1.1, 0.05)
    }
  }
}

export const audio = new AudioEngine()
