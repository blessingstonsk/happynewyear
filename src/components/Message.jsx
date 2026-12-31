import { useRef } from 'react'
import { m, useScroll, useTransform } from 'framer-motion'
import { SENDER } from '../lib/content'
import Reveal from './Reveal'

const WISH = 'May 2027 be kinder, brighter and more beautiful for all of us.'.split(' ')

function Word({ children, progress, range }) {
  const opacity = useTransform(progress, range, [0.28, 1])
  return <m.span style={{ opacity }}>{children} </m.span>
}

/** The heart of the letter lights up word by word as it is read. */
function LitWish() {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.88', 'end 0.5'] })
  return (
    <p
      ref={ref}
      className="py-8 font-display text-[clamp(2rem,5.2vw,4rem)] leading-[1.16] text-balance text-champagne md:py-14"
    >
      {WISH.map((word, i) => (
        <Word key={i} progress={scrollYProgress} range={[i / WISH.length, (i + 1) / WISH.length]}>
          {word}
        </Word>
      ))}
    </p>
  )
}

export default function Message() {
  const section = useRef(null)
  const { scrollYProgress } = useScroll({ target: section, offset: ['start 0.6', 'end 0.7'] })

  return (
    <section
      id="message"
      ref={section}
      tabIndex={-1}
      aria-labelledby="message-title"
      className="relative px-6 py-28 outline-none md:py-44"
    >
      <div className="mx-auto grid max-w-6xl gap-14 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-24">
        <Reveal className="lg:sticky lg:top-36 lg:self-start">
          <h2
            id="message-title"
            className="font-display text-[clamp(2.5rem,5vw,4.25rem)] leading-[1.08] text-balance"
          >
            A New Chapter. <span className="text-gold">A Brighter Beginning.</span>
          </h2>
        </Reveal>

        <div className="relative space-y-7 font-letter text-[1.4rem] leading-[1.6] text-warm/90 md:pl-12 md:text-[1.6rem]">
          <m.span
            aria-hidden="true"
            style={{ scaleY: scrollYProgress }}
            className="absolute top-2 bottom-2 left-0 hidden w-px origin-top bg-gradient-to-b from-transparent via-gold to-transparent md:block"
          />
          <Reveal as="p" className="text-[1.75rem] leading-[1.4] text-warm md:text-[2.15rem]">
            As we step into 2027, I just want to take a moment to wish you a year filled with
            happiness, good health, peace, love and countless beautiful moments.
          </Reveal>
          <Reveal as="p">
            May this new year bring fresh opportunities, meaningful connections, unexpected
            blessings and the courage to chase everything your heart desires.
          </Reveal>
          <Reveal as="p">
            Whatever 2026 has brought us — the beautiful memories, the challenges, the lessons and
            the moments that made us stronger — let&rsquo;s carry the best of them forward.
          </Reveal>
          <Reveal as="p">
            Here&rsquo;s to new beginnings, bigger dreams, genuine smiles and stories worth
            remembering.
          </Reveal>
          <LitWish />
          <Reveal as="p">
            Wishing you and your loved ones a wonderful, blessed and prosperous New Year 2027!
          </Reveal>
          <Reveal as="p" className="text-4xl text-champagne italic">
            {SENDER}
          </Reveal>
        </div>
      </div>
    </section>
  )
}
