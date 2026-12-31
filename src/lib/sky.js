/**
 * Canvas engine for the midnight sky: twinkling stars, fireworks behind a ridge
 * line, and their rippling reflection in the water below.
 */

const GOLDS = ['#f6dfa9', '#e9c67c', '#ffedc4', '#d9a850']
const WHITES = ['#fffaf0', '#f4ead6']
const SILVERS = ['#dfe6f5', '#b9c6e2']

const TAU = Math.PI * 2
const rand = (a, b) => a + Math.random() * (b - a)
const pick = (list) => list[(Math.random() * list.length) | 0]

const TRAIL_POINTS = 11
const TRAIL_STEP = 0.03
const MAX_SPARKS = 1300

export class Sky {
  constructor(canvas, { reduced = false, onBurst } = {}) {
    this.canvas = canvas
    this.ctx = canvas.getContext('2d')
    this.mirror = document.createElement('canvas')
    this.mirrorCtx = this.mirror.getContext('2d')
    this.reduced = reduced
    this.onBurst = onBurst
    this.rockets = []
    this.sparks = []
    this.flashes = []
    this.stars = []
    this.queue = []
    this.time = 0
    this.nextLaunch = 0.2
    this.auto = false
    this.frame = 0
    this.last = 0
    this.tick = this.tick.bind(this)
  }

  resize() {
    const { clientWidth: w, clientHeight: h } = this.canvas
    if (!w || !h || (w === this.w && h === this.h)) return
    this.w = w
    this.h = h
    this.small = w < 768
    const dpr = Math.min(window.devicePixelRatio || 1, this.small ? 2 : 1.5)
    this.dpr = dpr
    this.canvas.width = Math.round(w * dpr)
    this.canvas.height = Math.round(h * dpr)
    this.horizon = h * 0.84
    this.unit = Math.min(w * 1.3, h) / 800

    this.mirror.width = Math.max(1, Math.round(w / 2))
    this.mirror.height = Math.max(1, Math.round(this.horizon / 4))

    const count = Math.min(260, Math.round((w * h) / 5200))
    this.stars = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() ** 1.3 * this.horizon,
      r: rand(0.35, 1.25),
      a: rand(0.25, 0.9),
      speed: rand(0.4, 1.6),
      phase: rand(0, TAU),
    }))

    this.ridges = [
      { path: this.ridge(0.075, 2.1, 0.4), fill: '#0b1430' },
      { path: this.ridge(0.042, 3.4, 2.2), fill: '#060b1c' },
    ]
    this.water = this.ctx.createLinearGradient(0, this.horizon, 0, h)
    this.water.addColorStop(0, '#0a1330')
    this.water.addColorStop(1, '#05070f')

    if (this.reduced) this.still()
  }

  ridge(height, freq, seed) {
    const path = new Path2D()
    const peak = this.h * height
    path.moveTo(0, this.horizon + 1)
    for (let x = 0; x <= this.w + 12; x += 12) {
      const t = (x / Math.max(this.w, 700)) * TAU
      const n =
        Math.sin(t * freq * 0.5 + seed) * 0.5 +
        Math.sin(t * freq * 1.3 + seed * 2.7) * 0.28 +
        Math.sin(t * freq * 3.1 + seed * 5.1) * 0.1
      path.lineTo(x, this.horizon - peak * (0.55 + n * 0.5))
    }
    path.lineTo(this.w + 12, this.horizon + 1)
    path.closePath()
    return path
  }

  start() {
    if (this.frame || this.reduced) return
    this.last = performance.now()
    this.frame = requestAnimationFrame(this.tick)
  }

  stop() {
    cancelAnimationFrame(this.frame)
    this.frame = 0
  }

  /** Send a rocket up to a point, in CSS pixels. */
  launch(x, y, kind) {
    if (!this.w) return
    const top = Math.min(y, this.horizon * 0.8)
    const startX = x + rand(-50, 50) * this.unit
    this.rockets.push({
      x0: startX,
      y0: this.horizon,
      x1: x,
      y1: top,
      x: startX,
      y: this.horizon,
      t: 0,
      life: rand(0.85, 1.15),
      kind,
    })
  }

  /** The moment the year turns: a choreographed volley across the sky. */
  celebrate() {
    const at = (delay, x, y, kind) => this.queue.push({ at: this.time + delay, x, y, kind })
    at(0, 0.5, 0.2, 'willow')
    at(0.18, 0.2, 0.3, 'peony')
    at(0.3, 0.8, 0.28, 'peony')
    at(0.75, 0.25, 0.14, 'ring')
    at(0.9, 0.76, 0.13, 'ring')
    at(1.3, 0.12, 0.2, 'willow')
    at(1.45, 0.88, 0.2, 'willow')
    this.nextLaunch = this.time + 3
  }

  burst(x, y, kind = pick(['peony', 'peony', 'willow', 'ring'])) {
    const tint = Math.random()
    const palette = kind === 'willow' ? GOLDS : tint < 0.6 ? GOLDS : tint < 0.82 ? WHITES : SILVERS
    const density = this.small ? 0.6 : 1
    const base = { peony: 150, willow: 120, ring: 72 }[kind] * density
    const speed = { peony: 400, willow: 290, ring: 340 }[kind] * this.unit * rand(0.85, 1.15)
    const tilt = rand(0, Math.PI)
    const squash = rand(0.3, 0.8)

    for (let i = 0; i < base && this.sparks.length < MAX_SPARKS; i++) {
      let vx
      let vy
      if (kind === 'ring') {
        const a = (i / base) * TAU
        const ex = Math.cos(a)
        const ey = Math.sin(a) * squash
        vx = (ex * Math.cos(tilt) - ey * Math.sin(tilt)) * speed
        vy = (ex * Math.sin(tilt) + ey * Math.cos(tilt)) * speed
      } else {
        // Even spread over a sphere, seen from the front.
        const a = rand(0, TAU)
        const z = rand(-1, 1)
        const s = Math.sqrt(1 - z * z) * speed * rand(0.88, 1)
        vx = Math.cos(a) * s
        vy = Math.sin(a) * s
      }
      this.sparks.push({
        x,
        y,
        vx,
        vy,
        t: 0,
        life: kind === 'willow' ? rand(2, 3) : rand(1.2, 1.9),
        drag: kind === 'willow' ? 1.15 : 1.7,
        gravity: (kind === 'willow' ? 62 : 44) * this.unit,
        color: pick(palette),
        width: rand(1.3, 2.5),
        twinkle: Math.random() < 0.35 ? rand(18, 34) : 0,
        trail: [x, y],
        nextTrail: 0,
      })
    }
    this.flashes.push({ x, y, t: 0, life: 0.9, r: 520 * this.unit })
    this.onBurst?.(x / this.w)
  }

  step(dt) {
    this.time += dt

    for (let i = this.queue.length - 1; i >= 0; i--) {
      const q = this.queue[i]
      if (q.at <= this.time) {
        this.queue.splice(i, 1)
        this.launch(q.x * this.w, q.y * this.h, q.kind)
      }
    }

    if (this.auto && this.time > this.nextLaunch) {
      // Favour the sides, so the words in the middle stay easy to read.
      const side = Math.random()
      const x = side < 0.42 ? rand(0.06, 0.28) : side < 0.84 ? rand(0.72, 0.94) : rand(0.35, 0.65)
      this.launch(x * this.w, rand(0.1, side < 0.84 ? 0.42 : 0.16) * this.h)
      this.nextLaunch = this.time + rand(0.9, 2)
    }

    this.rockets = this.rockets.filter((r) => {
      r.t += dt / r.life
      if (r.t >= 1) {
        this.burst(r.x1, r.y1, r.kind)
        return false
      }
      const ease = 1 - (1 - r.t) ** 2.2
      r.x = r.x0 + (r.x1 - r.x0) * ease
      r.y = r.y0 + (r.y1 - r.y0) * ease
      return true
    })

    this.sparks = this.sparks.filter((p) => {
      p.t += dt
      if (p.t >= p.life) return false
      const drag = Math.exp(-p.drag * dt)
      p.vx *= drag
      p.vy = p.vy * drag + p.gravity * dt
      p.x += p.vx * dt
      p.y += p.vy * dt
      p.nextTrail -= dt
      if (p.nextTrail <= 0) {
        p.nextTrail = TRAIL_STEP
        p.trail.push(p.x, p.y)
        if (p.trail.length > TRAIL_POINTS * 2) p.trail.splice(0, 2)
      }
      return true
    })

    this.flashes = this.flashes.filter((f) => (f.t += dt) < f.life)
  }

  draw() {
    const { ctx, w, h, dpr } = this
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ctx.globalAlpha = 1
    ctx.globalCompositeOperation = 'source-over'
    ctx.clearRect(0, 0, w, h)

    ctx.fillStyle = '#f3eddf'
    for (const s of this.stars) {
      ctx.globalAlpha = s.a * (0.62 + 0.38 * Math.sin(this.time * s.speed + s.phase))
      ctx.fillRect(s.x, s.y, s.r * 1.4, s.r * 1.4)
    }

    ctx.globalCompositeOperation = 'lighter'
    for (const f of this.flashes) {
      const a = (1 - f.t / f.life) ** 2 * 0.42
      const g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r)
      g.addColorStop(0, `rgba(255,222,160,${a})`)
      g.addColorStop(0.35, `rgba(190,150,90,${a * 0.4})`)
      g.addColorStop(1, 'rgba(60,70,130,0)')
      ctx.globalAlpha = 1
      ctx.fillStyle = g
      ctx.fillRect(f.x - f.r, f.y - f.r, f.r * 2, f.r * 2)
    }

    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    for (const r of this.rockets) {
      const len = 46 * this.unit * (1 - r.t * 0.6)
      const g = ctx.createLinearGradient(r.x, r.y, r.x, r.y + len)
      g.addColorStop(0, 'rgba(255,236,196,.9)')
      g.addColorStop(1, 'rgba(217,168,80,0)')
      ctx.globalAlpha = 1 - r.t * 0.5
      ctx.strokeStyle = g
      ctx.lineWidth = 1.6
      ctx.beginPath()
      ctx.moveTo(r.x, r.y)
      ctx.lineTo(r.x, r.y + len)
      ctx.stroke()
    }

    for (const p of this.sparks) {
      const k = p.t / p.life
      let a = 1 - k ** 2.4
      if (p.twinkle && k > 0.45) a *= 0.55 + 0.45 * Math.sin(p.t * p.twinkle)
      ctx.strokeStyle = p.color
      ctx.lineWidth = p.width
      ctx.globalAlpha = a * 0.8
      ctx.beginPath()
      ctx.moveTo(p.trail[0], p.trail[1])
      for (let i = 2; i < p.trail.length; i += 2) ctx.lineTo(p.trail[i], p.trail[i + 1])
      ctx.lineTo(p.x, p.y)
      ctx.stroke()
      ctx.globalAlpha = a
      ctx.fillStyle = '#fffaf0'
      ctx.fillRect(p.x - p.width * 0.6, p.y - p.width * 0.6, p.width * 1.2, p.width * 1.2)
    }

    ctx.globalCompositeOperation = 'source-over'
    ctx.globalAlpha = 1
    for (const ridge of this.ridges) {
      ctx.fillStyle = ridge.fill
      ctx.fill(ridge.path)
    }
    this.drawWater()
  }

  drawWater() {
    const { ctx, mirror, mirrorCtx, w, h, horizon, dpr } = this
    const depth = h - horizon
    ctx.fillStyle = this.water
    ctx.fillRect(0, horizon, w, depth)

    mirrorCtx.clearRect(0, 0, mirror.width, mirror.height)
    mirrorCtx.drawImage(
      this.canvas, 0, 0, w * dpr, horizon * dpr, 0, 0, mirror.width, mirror.height,
    )

    const strips = 26
    const sh = mirror.height / strips
    const dh = depth / strips
    for (let i = 0; i < strips; i++) {
      const near = i / strips
      const sway = Math.sin(this.time * 1.5 + i * 0.95) * (1 + near * 9)
      ctx.globalAlpha = 0.62 * (1 - near * 0.75)
      ctx.drawImage(
        mirror, 0, mirror.height - (i + 1) * sh, mirror.width, sh,
        sway - 10, horizon + i * dh, w + 20, dh + 0.6,
      )
    }
    ctx.globalAlpha = 0.14
    ctx.fillStyle = '#e9cf9b'
    ctx.fillRect(0, horizon - 0.5, w, 0.6)
    ctx.globalAlpha = 1
  }

  /** One composed frame, for people who prefer reduced motion. */
  still() {
    this.sparks = []
    const quiet = this.onBurst
    this.onBurst = undefined
    this.burst(this.w * 0.18, this.h * 0.24, 'peony')
    this.burst(this.w * 0.84, this.h * 0.2, 'willow')
    this.burst(this.w * 0.62, this.h * 0.12, 'ring')
    for (let i = 0; i < 36; i++) this.step(1 / 60)
    this.onBurst = quiet
    this.draw()
  }

  tick(now) {
    const dt = Math.min((now - this.last) / 1000, 0.04)
    this.last = now
    this.step(dt)
    this.draw()
    this.frame = requestAnimationFrame(this.tick)
  }
}
