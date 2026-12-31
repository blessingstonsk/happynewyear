import { useRef, useState } from 'react'
import { m, useInView, useScroll, useTransform } from 'framer-motion'
import { YEAR_FACTS } from '../lib/content'
import Counter from './Counter'
import Reveal from './Reveal'
import YearDots from './YearDots'

export default function Possibilities() {
  const section = useRef(null)
  const dots = useRef(null)
  const [view, setView] = useState('days')
  const shown = useInView(dots, { once: true, amount: 0.4 })
  const { scrollYProgress } = useScroll({ target: section, offset: ['start end', 'end start'] })
  const drift = useTransform(scrollYProgress, [0, 1], [50, -50])

  return (
    <section
      id="possibilities"
      ref={section}
      tabIndex={-1}
      aria-labelledby="possibilities-title"
      className="relative px-6 py-28 outline-none md:py-40"
    >
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <h2
            id="possibilities-title"
            className="font-display text-[clamp(2.25rem,5vw,4rem)] leading-[1.1] text-balance"
          >
            2027 <span className="text-gold">A Year of Possibilities</span>
          </h2>
        </Reveal>

        <div className="mt-14 grid items-center gap-14 md:mt-20 lg:grid-cols-2 lg:gap-20">
          <ul>
            {YEAR_FACTS.map((fact, i) => (
              <Reveal as="li" key={fact.view} delay={i * 0.1} className="border-b border-champagne/15">
                <button
                  type="button"
                  aria-pressed={view === fact.view}
                  onClick={() => setView(fact.view)}
                  onPointerEnter={(e) => e.pointerType === 'mouse' && setView(fact.view)}
                  onFocus={() => setView(fact.view)}
                  className="group grid w-full grid-cols-[minmax(0,5fr)_minmax(0,6fr)] items-center gap-5 py-4 text-left"
                >
                  <span className="text-gold font-display text-[clamp(4rem,9vw,7rem)] leading-[1.1] lining-nums tabular-nums">
                    <Counter value={fact.value} />
                  </span>{' '}
                  <span className="font-letter text-2xl leading-tight text-warm/80 transition-colors duration-500 group-hover:text-warm group-aria-pressed:text-warm">
                    {fact.label}
                  </span>
                </button>
              </Reveal>
            ))}
          </ul>
          <m.div ref={dots} style={{ y: drift }}>
            <YearDots view={view} shown={shown} />
          </m.div>
        </div>
      </div>
    </section>
  )
}
