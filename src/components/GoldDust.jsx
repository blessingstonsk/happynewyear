import { useEffect, useRef } from 'react'
import { useReducedMotion } from '../hooks/useMediaQuery'

/** Gold motes drifting over the whole page, with a little scroll parallax. */
export default function GoldDust() {
  const canvasRef = useRef(null)
  const reduced = useReducedMotion()

  useEffect(() => {
    if (reduced) return
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    let w = 0
    let h = 0
    let motes = []
    let frame = 0
    let last = performance.now()
    let scroll = window.scrollY

    const sprite = document.createElement('canvas')
    sprite.width = sprite.height = 32
    const s = sprite.getContext('2d')
    const glow = s.createRadialGradient(16, 16, 0, 16, 16, 16)
    glow.addColorStop(0, 'rgba(255,240,205,1)')
    glow.addColorStop(0.2, 'rgba(236,205,140,.75)')
    glow.addColorStop(1, 'rgba(217,176,106,0)')
    s.fillStyle = glow
    s.fillRect(0, 0, 32, 32)

    const resize = () => {
      if (window.innerWidth === w && Math.abs(window.innerHeight - h) < 120) return
      w = canvas.width = window.innerWidth
      h = canvas.height = window.innerHeight
      motes = Array.from({ length: w < 768 ? 24 : 46 }, () => {
        const depth = Math.random()
        return {
          x: Math.random() * w,
          y: Math.random() * h,
          depth,
          size: 2.5 + depth * 6,
          phase: Math.random() * 6.28,
        }
      })
    }

    const draw = (now) => {
      const dt = Math.min((now - last) / 1000, 0.05)
      last = now
      const moved = window.scrollY - scroll
      scroll = window.scrollY
      ctx.clearRect(0, 0, w, h)
      for (const m of motes) {
        const t = now / 1000 + m.phase
        m.y -= (5 + m.depth * 13) * dt + Math.max(-60, Math.min(60, moved)) * m.depth * 0.22
        m.x += Math.sin(t * 0.5) * 7 * dt
        if (m.y < -10) m.y += h + 20
        if (m.y > h + 10) m.y -= h + 20
        ctx.globalAlpha = (0.14 + m.depth * 0.4) * (0.6 + 0.4 * Math.sin(t * 1.3))
        ctx.drawImage(sprite, m.x, m.y, m.size, m.size)
      }
      frame = requestAnimationFrame(draw)
    }

    resize()
    window.addEventListener('resize', resize)
    frame = requestAnimationFrame(draw)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', resize)
    }
  }, [reduced])

  if (reduced) return null
  return <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none fixed inset-0 z-20" />
}
