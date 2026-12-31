import { useEffect, useRef } from 'react'
import { animate, useInView } from 'framer-motion'
import { useReducedMotion } from '../hooks/useMediaQuery'

export default function Counter({ value }) {
  const ref = useRef(null)
  const seen = useInView(ref, { once: true, amount: 0.6 })
  const reduced = useReducedMotion()

  useEffect(() => {
    if (!seen || reduced) return
    const run = animate(0, value, {
      duration: value === 1 ? 0.8 : 2.2,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (n) => {
        if (ref.current) ref.current.textContent = Math.round(n)
      },
    })
    return () => run.stop()
  }, [seen, reduced, value])

  return (
    <>
      <span className="sr-only">{value}</span>
      <span ref={ref} aria-hidden="true">
        {reduced ? value : 0}
      </span>
    </>
  )
}
