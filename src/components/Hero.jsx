import { useCallback, useRef, useState } from 'react'
import { m, useScroll, useTransform } from 'framer-motion'
import { Sparkles } from 'lucide-react'
import { SENDER } from '../lib/content'
import { scrollToSection } from '../lib/scroll'
import GoldButton from './GoldButton'
import NightSky from './NightSky'
import YearReveal from './YearReveal'

const EASE = [0.22, 1, 0.36, 1]

export default function Hero() {
  const section = useRef(null)
  const sky = useRef(null)
  const [turned, setTurned] = useState(false)

  const { scrollYProgress } = useScroll({ target: section, offset: ['start start', 'end start'] })
  const skyY = useTransform(scrollYProgress, [0, 1], ['0%', '22%'])
  const textY = useTransform(scrollYProgress, [0, 1], ['0%', '-18%'])
  const fade = useTransform(scrollYProgress, [0, 0.75], [1, 0])

  const onTurn = useCallback(() => {
    setTurned(true)
    sky.current?.celebrate()
  }, [])

  const appear = (delay, y = 24) => ({
    initial: { opacity: 0, y },
    animate: turned ? { opacity: 1, y: 0 } : { opacity: 0, y },
    transition: { duration: 1.4, delay, ease: EASE },
  })

  return (
    <section
      id="top"
      ref={section}
      className="relative isolate flex min-h-svh items-center justify-center overflow-hidden bg-[radial-gradient(120%_80%_at_50%_85%,#16224d_0%,#0a1130_38%,#05070f_78%)]"
      onClick={(e) => !e.target.closest('button') && sky.current?.launchAt(e.clientX, e.clientY)}
    >
      <m.div style={{ y: skyY }} className="absolute inset-0 -z-10">
        <NightSky ref={sky} active={turned} />
      </m.div>
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[radial-gradient(48%_42%_at_50%_52%,rgb(5_7_15/0.62),transparent)]"
      />
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 -z-10 h-24 bg-gradient-to-b from-transparent to-ink"
      />

      <m.div
        style={{ y: textY, opacity: fade }}
        className="flex w-full flex-col items-center px-5 pt-20 pb-10 text-center"
      >
        <h1 className="w-full font-display">
          <span className="sr-only">Happy New Year 2027</span>
          <m.span
            aria-hidden="true"
            {...appear(0.1)}
            className="block text-[clamp(1.25rem,min(5.4vw,5.6svh),3.25rem)] leading-tight tracking-[0.2em] text-warm uppercase [text-indent:0.2em]"
          >
            Happy New Year
          </m.span>
          <span className="relative block text-[min(36vw,44svh,27rem)] font-medium">
            <m.span
              aria-hidden="true"
              className="absolute inset-0 -z-10 bg-[radial-gradient(closest-side,rgb(233_190_110/0.42),transparent)]"
              initial={{ opacity: 0.25, scale: 0.8 }}
              animate={turned ? { opacity: [1, 0.55], scale: [1.35, 1.1] } : {}}
              transition={{ duration: 2.2, ease: 'easeOut' }}
            />
            <YearReveal onTurn={onTurn} />
          </span>
        </h1>

        <m.p
          {...appear(0.45)}
          className="mt-2 max-w-xl font-letter text-[clamp(1.35rem,3.4svh,2rem)] leading-snug text-balance text-warm"
        >
          A new year. A new chapter. Endless possibilities.
        </m.p>

        <m.div {...appear(0.8)} className="mt-[clamp(1.25rem,3.5svh,2.5rem)]">
          <GoldButton onClick={() => scrollToSection('message')}>
            <Sparkles size={18} aria-hidden="true" />
            Step Into 2027
          </GoldButton>
        </m.div>

        <m.p
          {...appear(1.15)}
          className="mt-[clamp(1.25rem,3.5svh,2.5rem)] font-letter text-lg leading-snug text-silver italic"
        >
          With love and best wishes,
          <span className="block text-2xl text-champagne">{SENDER}</span>
        </m.p>
      </m.div>
    </section>
  )
}
