import { useRef } from 'react'
import { useInView } from 'framer-motion'
import { Music2, RotateCcw, Share2 } from 'lucide-react'
import { SENDER, SHARE_TEXT, SONG } from '../lib/content'
import GoldButton from './GoldButton'
import NightSky from './NightSky'
import Reveal from './Reveal'

export default function Closing({ onShare, onReplay, onSong }) {
  const section = useRef(null)
  const sky = useRef(null)
  const inView = useInView(section, { amount: 0.3 })

  return (
    <section
      id="closing"
      ref={section}
      tabIndex={-1}
      aria-labelledby="closing-title"
      className="relative isolate flex min-h-svh items-center justify-center overflow-hidden bg-[radial-gradient(120%_70%_at_50%_85%,#16224d_0%,#0a1130_40%,#05070f_80%)] outline-none"
      onClick={(e) => !e.target.closest('a, button') && sky.current?.launchAt(e.clientX, e.clientY)}
    >
      <div className="absolute inset-0 -z-10">
        <NightSky ref={sky} active={inView} />
      </div>
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[radial-gradient(60%_50%_at_50%_50%,rgb(5_7_15/0.68),transparent)]"
      />
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 -z-10 h-40 bg-gradient-to-t from-transparent to-ink"
      />

      <div className="flex w-full flex-col items-center px-6 pt-24 pb-10 text-center">
        <Reveal className="relative font-display text-[min(30vw,25svh,17rem)] leading-none font-medium">
          <span
            aria-hidden="true"
            className="breathe absolute -inset-x-1/4 -inset-y-1/3 -z-10 bg-[radial-gradient(closest-side,rgb(233_190_110/0.45),transparent)]"
          />
          <span aria-hidden="true" className="text-metal glint block">
            2027
          </span>
        </Reveal>
        <Reveal
          as="p"
          delay={0.15}
          className="mt-3 max-w-3xl font-letter text-[clamp(1.5rem,3vw,2.2rem)] leading-snug text-balance text-warm"
        >
          May your 2027 be filled with moments that become memories, dreams that become reality and
          blessings beyond expectations.
        </Reveal>
        <Reveal
          as="h2"
          id="closing-title"
          delay={0.3}
          className="text-gold mt-5 pb-1 font-display text-[clamp(1.9rem,4.5vw,3.25rem)] leading-tight"
        >
          Happy New Year 2027!
        </Reveal>
        <Reveal as="p" delay={0.4} className="mt-3 font-letter text-xl text-silver italic">
          With warm wishes,
          <span className="block text-3xl text-champagne">{SENDER}</span>
        </Reveal>
        <Reveal delay={0.5} className="mt-7 flex flex-wrap justify-center gap-4">
          <GoldButton
            href={SONG.url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={onSong}
            aria-label={`A song for you: ${SONG.title} by ${SONG.artist}, opens YouTube in a new tab`}
          >
            <Music2 size={18} aria-hidden="true" />
            A song for you: {SONG.title}
          </GoldButton>
          <GoldButton onClick={() => onShare(SHARE_TEXT)}>
            <Share2 size={18} aria-hidden="true" />
            Share this greeting
          </GoldButton>
          <GoldButton look="glass" onClick={onReplay}>
            <RotateCcw size={18} aria-hidden="true" />
            Watch it again
          </GoldButton>
        </Reveal>
      </div>
    </section>
  )
}
