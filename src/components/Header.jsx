import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, m } from 'framer-motion'
import { Menu, Pause, Play, RotateCcw, Share2, Volume2, VolumeX, X } from 'lucide-react'
import { SECTIONS, SENDER, SHARE_TEXT } from '../lib/content'
import { scrollToSection } from '../lib/scroll'
import Logo from './Logo'

const ICON_BUTTON =
  'inline-flex size-11 items-center justify-center rounded-full text-warm transition-colors duration-300 hover:bg-white/10 hover:text-champagne'

function MusicButton({ playing, onToggle }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={playing ? 'Pause music' : 'Play music'}
      title={playing ? 'Pause music' : 'Play music'}
      className="inline-flex h-11 items-center gap-2.5 rounded-full px-4 text-sm font-medium text-warm transition-colors duration-300 hover:bg-white/10 hover:text-champagne"
    >
      {playing ? <Pause size={17} aria-hidden="true" /> : <Play size={17} aria-hidden="true" />}
      <span aria-hidden="true">Music</span>
      {playing && (
        <span aria-hidden="true" className="flex h-3.5 items-end gap-[3px]">
          {[0, 0.35, 0.15].map((delay) => (
            <span
              key={delay}
              className="music-bar h-full w-[2px] rounded bg-champagne"
              style={{ animationDelay: `${-delay}s` }}
            />
          ))}
        </span>
      )}
    </button>
  )
}

export default function Header({ music, onMusic, effects, onEffects, onShare, onReplay }) {
  const [open, setOpen] = useState(false)
  const dialog = useRef(null)
  const menuButton = useRef(null)

  // The native dialog traps focus and closes on Escape for us.
  useEffect(() => {
    if (!open) return
    dialog.current.showModal()
    document.documentElement.style.overflow = 'hidden'
    const desktop = window.matchMedia('(min-width: 64rem)')
    const close = () => setOpen(false)
    desktop.addEventListener('change', close)
    return () => {
      document.documentElement.style.overflow = ''
      desktop.removeEventListener('change', close)
    }
  }, [open])

  const leave = (then) => {
    document.documentElement.style.overflow = ''
    dialog.current?.close()
    setOpen(false)
    then()
  }

  const effectsLabel = effects ? 'Turn firework sounds off' : 'Turn firework sounds on'
  const EffectsIcon = effects ? Volume2 : VolumeX

  return (
    <header className="fixed inset-x-0 top-0 z-40 px-3 pt-3 md:px-6 md:pt-5">
      <div className="glass mx-auto flex max-w-6xl items-center justify-between rounded-full bg-ink/50 py-1.5 px-1.5">
        <a href="#top" aria-label={`${SENDER}, back to the top`} className="rounded-full">
          <Logo className="size-11" />
        </a>

        <nav aria-label="Sections" className="hidden lg:block">
          <ul className="flex gap-1">
            {SECTIONS.map((s) => (
              <li key={s.id}>
                <a
                  href={`#${s.id}`}
                  className="block rounded-full px-4 py-2.5 text-sm text-warm/85 transition-colors duration-300 hover:text-champagne"
                >
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center">
          <MusicButton playing={music} onToggle={onMusic} />
          <button
            type="button"
            onClick={onEffects}
            aria-label={effectsLabel}
            title={effectsLabel}
            className={`${ICON_BUTTON} max-lg:hidden`}
          >
            <EffectsIcon size={18} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => onShare(SHARE_TEXT)}
            aria-label="Share this greeting"
            title="Share this greeting"
            className={`${ICON_BUTTON} max-lg:hidden`}
          >
            <Share2 size={18} aria-hidden="true" />
          </button>
          <button
            ref={menuButton}
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Open menu"
            aria-haspopup="dialog"
            className={`${ICON_BUTTON} lg:hidden`}
          >
            <Menu size={20} aria-hidden="true" />
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <m.dialog
            ref={dialog}
            aria-label="Menu"
            onCancel={(e) => {
              e.preventDefault()
              leave(() => menuButton.current?.focus())
            }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4 }}
            className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none overflow-y-auto bg-[radial-gradient(100%_60%_at_50%_100%,#1a2857,#070b1a_70%)] text-warm backdrop:bg-ink"
          >
            <div className="flex min-h-full flex-col px-7 pt-5 pb-10">
              <button
                type="button"
                onClick={() => leave(() => menuButton.current?.focus())}
                aria-label="Close menu"
                className={`${ICON_BUTTON} self-end`}
              >
                <X size={24} aria-hidden="true" />
              </button>
              <nav aria-label="Sections" className="my-auto py-8">
                <ul className="space-y-3">
                  {SECTIONS.map((s, i) => (
                    <m.li
                      key={s.id}
                      initial={{ opacity: 0, y: 24 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.8, delay: 0.1 + i * 0.07, ease: [0.22, 1, 0.36, 1] }}
                    >
                      <button
                        type="button"
                        onClick={() => leave(() => scrollToSection(s.id))}
                        className="py-1.5 font-display text-5xl leading-tight"
                      >
                        {s.label}
                      </button>
                    </m.li>
                  ))}
                </ul>
              </nav>
              <div className="flex flex-col items-start border-t border-champagne/20 pt-5">
                {[
                  { icon: EffectsIcon, label: effectsLabel, run: onEffects },
                  { icon: Share2, label: 'Share this greeting', run: () => leave(() => onShare(SHARE_TEXT)) },
                  { icon: RotateCcw, label: 'Watch it again', run: () => leave(onReplay) },
                ].map(({ icon: Icon, label, run }) => (
                  <button
                    key={label}
                    type="button"
                    onClick={run}
                    className="inline-flex min-h-12 items-center gap-4 text-base text-warm/90"
                  >
                    <Icon size={18} className="text-champagne" aria-hidden="true" />
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </m.dialog>
        )}
      </AnimatePresence>
    </header>
  )
}
