/**
 * All sound is synthesised in the browser, so there is nothing to download.
 * The music is "Auld Lang Syne" (traditional, public domain) on a soft
 * music-box piano. Nothing plays until the visitor asks for it.
 */

const BEAT = 60 / 76
const BAR = 4

// [midi note, beats], starting on a one-beat pickup.
const C = 60, D = 62, F = 65, G = 67, A = 69, C5 = 72, D5 = 74
const VERSE = [
  [C, 1],
  [F, 1.5], [F, 0.5], [F, 1], [A, 1],
  [G, 1.5], [F, 0.5], [G, 1], [A, 1],
  [F, 1.5], [F, 0.5], [A, 1], [C5, 1],
  [D5, 3], [D5, 1],
  [C5, 1.5], [A, 0.5], [A, 1], [F, 1],
  [G, 1.5], [F, 0.5], [G, 1], [A, 1],
  [F, 1.5], [D, 0.5], [D, 1], [C, 1],
  [F, 3],
]
const CHORUS = [
  [D5, 1],
  [C5, 1.5], [A, 0.5], [A, 1], [F, 1],
  [G, 1.5], [F, 0.5], [G, 1], [D5, 1],
  [C5, 1.5], [A, 0.5], [A, 1], [C5, 1],
  [D5, 3], [D5, 1],
  [C5, 1.5], [A, 0.5], [A, 1], [F, 1],
  [G, 1.5], [F, 0.5], [G, 1], [A, 1],
  [F, 1.5], [D, 0.5], [D, 1], [C, 1],
  [F, 3],
]
const FM = [41, 57, 60, 65]
const CM = [36, 55, 60, 64]
const BB = [46, 58, 62, 65]
const DM = [38, 57, 62, 65]
const CHORDS = [[FM], [CM], [FM], [BB], [FM], [CM], [DM, CM], [FM]]

function buildScore() {
  const events = []
  let beat = 0
  for (const [note, length] of [...VERSE, ...CHORUS]) {
    events.push({ beat, type: 'melody', note: note + 12, length })
    beat += length
  }
  for (let bar = 0; bar < 16; bar++) {
    const chords = CHORDS[bar % 8]
    chords.forEach((chord, i) => {
      const length = BAR / chords.length
      const start = 1 + bar * BAR + i * length
      events.push({ beat: start, type: 'pad', chord, length })
      for (let n = 0; n < length * 2; n++) {
        events.push({ beat: start + n / 2, type: 'harp', note: chord[1 + [0, 1, 2, 1][n % 4]] })
      }
    })
  }
  events.sort((a, b) => a.beat - b.beat)
  return { events, length: 2 * 8 * BAR + BAR }
}

const hz = (midi) => 440 * 2 ** ((midi - 69) / 12)

class AudioEngine {
  ctx = null
  effects = false
  playing = false
  index = 0
  loops = 0
  lastBoom = 0

  /** Must first be called from a click or key press. */
  wake() {
    if (!this.ctx) {
      const Ctx = window.AudioContext || window.webkitAudioContext
      if (!Ctx) return false
      this.ctx = new Ctx()
      this.score = buildScore()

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

  play() {
    if (this.playing || !this.wake()) return this.playing
    this.playing = true
    // A fresh bus each time, so notes queued before a pause can't come back.
    const bus = this.ctx.createGain()
    bus.gain.setValueAtTime(0.0001, this.ctx.currentTime)
    bus.gain.exponentialRampToValueAtTime(0.55, this.ctx.currentTime + 0.8)
    bus.connect(this.out)
    bus.connect(this.reverb)
    this.bus = bus
    const from = this.score.events[this.index].beat + this.loops * this.score.length
    this.origin = this.ctx.currentTime + 0.15 - from * BEAT
    this.schedule()
    this.timer = setInterval(() => this.schedule(), 300)
    return true
  }

  pause() {
    if (!this.playing) return
    this.playing = false
    clearInterval(this.timer)
    const { bus, ctx, score } = this
    bus.gain.cancelScheduledValues(ctx.currentTime)
    bus.gain.setTargetAtTime(0, ctx.currentTime, 0.12)
    setTimeout(() => bus.disconnect(), 900)
    // Resume from the note being heard, not from what was queued ahead.
    const beat = Math.max(0, (ctx.currentTime - this.origin) / BEAT)
    this.loops = Math.floor(beat / score.length)
    const next = score.events.findIndex((e) => e.beat >= beat % score.length)
    if (next < 0) this.loops++
    this.index = Math.max(0, next)
  }

  schedule() {
    const { events, length } = this.score
    // Look well ahead: background tabs only run timers once a second.
    const horizon = this.ctx.currentTime + 1.6
    for (;;) {
      const e = events[this.index]
      const at = this.origin + (e.beat + this.loops * length) * BEAT
      if (at > horizon) break
      if (at >= this.ctx.currentTime - 0.02) this.sound(e, Math.max(at, this.ctx.currentTime))
      if (++this.index >= events.length) {
        this.index = 0
        this.loops++
      }
    }
  }

  sound(e, at) {
    if (e.type === 'melody') {
      this.tone(hz(e.note), at, 0.2, 1.1 + e.length * 0.7, 'sine')
      this.tone(hz(e.note) * 2, at, 0.05, 0.8, 'sine')
      this.tone(hz(e.note) * 3, at, 0.018, 0.35, 'sine')
      this.tone(hz(e.note - 12), at, 0.07, 1.2, 'triangle')
    } else if (e.type === 'harp') {
      this.tone(hz(e.note), at, 0.042, 0.9, 'triangle')
    } else {
      for (const note of e.chord) this.pad(hz(note), at, e.length * BEAT)
    }
  }

  tone(freq, at, level, decay, type) {
    const osc = this.ctx.createOscillator()
    const gain = this.ctx.createGain()
    osc.type = type
    osc.frequency.value = freq
    gain.gain.setValueAtTime(0.0001, at)
    gain.gain.exponentialRampToValueAtTime(level, at + 0.012)
    gain.gain.exponentialRampToValueAtTime(0.0001, at + decay)
    osc.connect(gain).connect(this.bus)
    osc.start(at)
    osc.stop(at + decay + 0.05)
  }

  pad(freq, at, length) {
    const osc = this.ctx.createOscillator()
    const gain = this.ctx.createGain()
    osc.type = 'triangle'
    osc.frequency.value = freq
    osc.detune.value = Math.random() * 8 - 4
    gain.gain.setValueAtTime(0, at)
    gain.gain.linearRampToValueAtTime(0.032, at + 0.5)
    gain.gain.setValueAtTime(0.032, at + Math.max(0.5, length - 0.2))
    gain.gain.linearRampToValueAtTime(0, at + length + 0.6)
    osc.connect(gain).connect(this.bus)
    osc.start(at)
    osc.stop(at + length + 0.7)
  }

  setEffects(on) {
    this.effects = on && this.wake()
    return this.effects
  }

  /** A distant, soft firework. `pan` runs from 0 (left) to 1 (right). */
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
      gain.gain.exponentialRampToValueAtTime(level, now + delay + 0.015)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + delay + decay)
      src.connect(filter).connect(gain).connect(stereo)
      src.start(now + delay, Math.random() * 0.5, decay + 0.1)
    }
    layer('lowpass', 260, 50, 0.5, 0, 0.9)
    layer('highpass', 5200, 7500, 0.022, 0.3, 1.1)
  }
}

export const audio = new AudioEngine()
