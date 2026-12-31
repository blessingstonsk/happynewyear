import { useEffect, useImperativeHandle, useRef } from 'react'
import { useReducedMotion } from '../hooks/useMediaQuery'
import { audio } from '../lib/audio'
import { Sky } from '../lib/sky'

/** Fireworks over water. Only animates while it is on screen. */
export default function NightSky({ ref, active = true, className = '' }) {
  const canvasRef = useRef(null)
  const skyRef = useRef(null)
  const reduced = useReducedMotion()

  useImperativeHandle(ref, () => ({
    celebrate: () => skyRef.current?.celebrate(),
    launchAt: (clientX, clientY) => {
      const box = canvasRef.current.getBoundingClientRect()
      skyRef.current?.launch(clientX - box.left, clientY - box.top)
    },
  }))

  useEffect(() => {
    const canvas = canvasRef.current
    const sky = new Sky(canvas, { reduced, onBurst: (pan) => audio.boom(pan) })
    skyRef.current = sky
    sky.resize()

    const resizer = new ResizeObserver(() => sky.resize())
    resizer.observe(canvas)
    const watcher = new IntersectionObserver(([entry]) =>
      entry.isIntersecting ? sky.start() : sky.stop(),
    )
    watcher.observe(canvas)

    return () => {
      sky.stop()
      resizer.disconnect()
      watcher.disconnect()
    }
  }, [reduced])

  useEffect(() => {
    if (skyRef.current) skyRef.current.auto = active
  }, [active, reduced])

  return <canvas ref={canvasRef} aria-hidden="true" className={`block size-full ${className}`} />
}
