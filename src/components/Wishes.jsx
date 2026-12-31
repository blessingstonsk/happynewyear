import { WISHES } from '../lib/content'
import Reveal from './Reveal'
import WishCard from './WishCard'

export default function Wishes({ onShare }) {
  return (
    <section
      id="wishes"
      tabIndex={-1}
      aria-labelledby="wishes-title"
      className="relative overflow-x-clip px-6 py-28 outline-none md:py-40 lg:pb-52"
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[radial-gradient(60%_50%_at_50%_55%,#14204a,transparent)]"
      />
      {/* Shared gradient for the line icons. */}
      <svg aria-hidden="true" className="absolute size-0">
        <linearGradient id="gold-line" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="24" y2="24">
          <stop stopColor="#fff1cc" />
          <stop offset="1" stopColor="#c9984a" />
        </linearGradient>
      </svg>

      <div className="mx-auto max-w-6xl">
        <Reveal>
          <h2
            id="wishes-title"
            className="max-w-3xl font-display text-[clamp(2.25rem,5vw,4rem)] leading-[1.1] text-balance"
          >
            Four wishes, <span className="text-gold">from my heart to yours</span>
          </h2>
        </Reveal>
        <ul className="mt-14 grid gap-5 sm:grid-cols-2 md:mt-20 lg:grid-cols-4">
          {WISHES.map((wish, i) => (
            <WishCard key={wish.title} index={i} onShare={onShare} {...wish} />
          ))}
        </ul>
      </div>
    </section>
  )
}
