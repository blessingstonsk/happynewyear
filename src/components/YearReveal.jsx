import { m } from 'framer-motion'

const EASE = [0.7, 0, 0.15, 1]

// Each wheel ends on its digit. The last one rests on 6 before the year turns.
const WHEELS = [
  { strip: '7912', duration: 1.3 },
  { strip: '14680', duration: 1.5 },
  { strip: '58012', duration: 1.7 },
  { strip: '34567', duration: 3.1, rest: 3 },
]

/** The number wheel that settles on 2026, then rolls over to 2027. */
export default function YearReveal({ onTurn }) {
  return (
    <div aria-hidden="true" className="flex justify-center leading-none lining-nums tabular-nums">
      {WHEELS.map(({ strip, duration, rest }, i) => {
        const stop = (index) => `${(-100 * index) / strip.length}%`
        const end = strip.length - 1
        return (
          <span key={i} className="-mx-[0.045em] block h-[1.02em] overflow-hidden px-[0.02em]">
            <m.span
              className="flex flex-col"
              initial={{ y: '0%' }}
              animate={{ y: rest ? ['0%', stop(rest), stop(rest), stop(end)] : stop(end) }}
              transition={{
                duration,
                delay: 0.25,
                ease: EASE,
                ...(rest && { times: [0, 0.58, 0.78, 1] }),
              }}
              onAnimationComplete={rest ? onTurn : undefined}
            >
              {[...strip].map((digit, n) => (
                <span
                  key={n}
                  className="text-metal glint block h-[1.02em]"
                  style={{ animationDelay: `${3 + i * 0.12}s` }}
                >
                  {digit}
                </span>
              ))}
            </m.span>
          </span>
        )
      })}
    </div>
  )
}
