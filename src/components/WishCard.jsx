import { m, useMotionValue, useSpring } from 'framer-motion'
import { Send } from 'lucide-react'
import { SENDER } from '../lib/content'
import Reveal from './Reveal'

const SPRING = { stiffness: 160, damping: 18 }

export default function WishCard({ index, title, text, icon: Icon, onShare }) {
  const rotateX = useSpring(useMotionValue(0), SPRING)
  const rotateY = useSpring(useMotionValue(0), SPRING)

  const tilt = (e) => {
    if (e.pointerType !== 'mouse') return
    const box = e.currentTarget.getBoundingClientRect()
    const x = (e.clientX - box.left) / box.width
    const y = (e.clientY - box.top) / box.height
    rotateX.set((0.5 - y) * 10)
    rotateY.set((x - 0.5) * 12)
    e.currentTarget.style.setProperty('--mx', `${x * 100}%`)
    e.currentTarget.style.setProperty('--my', `${y * 100}%`)
  }

  const settle = () => {
    rotateX.set(0)
    rotateY.set(0)
  }

  return (
    <Reveal as="li" delay={index * 0.12} y={60} className={index % 2 ? 'lg:translate-y-12' : ''}>
      <m.article
        onPointerMove={tilt}
        onPointerLeave={settle}
        style={{ rotateX, rotateY, transformPerspective: 900 }}
        className="wish-card glass relative flex h-full flex-col rounded-[1.25rem] p-7 transition-[border-color,box-shadow] duration-500 hover:border-champagne/50 hover:shadow-[0_30px_80px_-30px_rgb(217_176_106/0.5)] sm:min-h-[25rem]"
      >
        <div className="flex items-start justify-between">
          <Icon
            aria-hidden="true"
            size={52}
            strokeWidth={0.9}
            stroke="url(#gold-line)"
            className="wish-icon"
          />
          <span className="font-display text-lg text-champagne">0{index + 1}</span>
        </div>
        <h3 className="mt-10 font-display text-[1.7rem] leading-tight text-warm sm:mt-auto">{title}</h3>
        <p className="mt-3 font-letter text-[1.35rem] leading-snug text-warm/85">{text}</p>
        <button
          type="button"
          onClick={() => onShare(`${title}: ${text} Happy New Year 2027! With love, ${SENDER}`)}
          aria-label={`Send the ${title} wish`}
          className="mt-6 -mb-2 inline-flex min-h-11 items-center gap-2 self-start text-sm font-medium text-champagne transition-[gap,color] duration-300 hover:gap-3.5 hover:text-warm"
        >
          Send this wish
          <Send size={15} strokeWidth={1.6} aria-hidden="true" />
        </button>
      </m.article>
    </Reveal>
  )
}
