import { useEffect } from 'react'
import { m, useMotionValue, useSpring } from 'framer-motion'
import { useMediaQuery } from '../hooks/useMediaQuery'

/** A gold ring that trails the normal pointer, which always stays visible. */
export default function CursorGlow() {
  const enabled = useMediaQuery(
    '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)',
  )
  return enabled ? <Ring /> : null
}

function Ring() {
  const x = useMotionValue(-100)
  const y = useMotionValue(-100)
  const grow = useMotionValue(1)
  const spring = { stiffness: 320, damping: 30, mass: 0.6 }
  const sx = useSpring(x, spring)
  const sy = useSpring(y, spring)
  const scale = useSpring(grow, { stiffness: 260, damping: 22 })

  useEffect(() => {
    const move = (e) => {
      if (x.get() < 0) {
        sx.jump(e.clientX)
        sy.jump(e.clientY)
      }
      x.set(e.clientX)
      y.set(e.clientY)
      grow.set(e.target.closest?.('a, button') ? 1.7 : 1)
    }
    window.addEventListener('pointermove', move, { passive: true })
    return () => window.removeEventListener('pointermove', move)
  }, [x, y, sx, sy, grow])

  return (
    <m.div
      aria-hidden="true"
      style={{ x: sx, y: sy, scale }}
      className="pointer-events-none fixed -top-4 -left-4 z-[60] size-8 rounded-full border border-champagne/60 bg-champagne/5 shadow-[0_0_24px_rgb(236_214_166/0.35)]"
    />
  )
}
