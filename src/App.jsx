import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, LazyMotion, MotionConfig, domAnimation, m } from 'framer-motion'
import Closing from './components/Closing'
import CursorGlow from './components/CursorGlow'
import GoldDust from './components/GoldDust'
import Header from './components/Header'
import Hero from './components/Hero'
import Message from './components/Message'
import Possibilities from './components/Possibilities'
import Wishes from './components/Wishes'
import { audio } from './lib/audio'
import { share } from './lib/share'

export default function App() {
  const [music, setMusic] = useState(false)
  const [effects, setEffects] = useState(false)
  const [toast, setToast] = useState('')
  const [showing, setShowing] = useState(0)
  const [curtain, setCurtain] = useState(false)
  const toastTimer = useRef(0)

  useEffect(() => () => audio.pause(), [])

  const onMusic = () => {
    if (music) audio.pause()
    else audio.play()
    setMusic(audio.playing)
  }

  // Let the song play on its own, without ours underneath.
  const onSong = () => {
    audio.pause()
    setMusic(false)
  }

  const onEffects = () => setEffects(audio.setEffects(!effects))

  const onShare = useCallback(async (text) => {
    const message = await share(text)
    clearTimeout(toastTimer.current)
    setToast(message)
    toastTimer.current = setTimeout(() => setToast(''), 3500)
  }, [])

  // Dim the lights, return to the first scene, and play it from the start.
  const onReplay = useCallback(() => {
    setCurtain(true)
    setTimeout(() => {
      window.scrollTo({ top: 0, behavior: 'instant' })
      setShowing((n) => n + 1)
      setCurtain(false)
    }, 700)
  }, [])

  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">
        <Header
          music={music}
          onMusic={onMusic}
          effects={effects}
          onEffects={onEffects}
          onShare={onShare}
          onReplay={onReplay}
        />
        <main>
          <Hero key={showing} />
          <Message />
          <Wishes onShare={onShare} />
          <Possibilities />
          <Closing onShare={onShare} onReplay={onReplay} onSong={onSong} />
        </main>
        <GoldDust />
        <CursorGlow />

        <div
          aria-hidden="true"
          className={`pointer-events-none fixed inset-0 z-50 bg-ink transition-opacity duration-700 ${curtain ? 'opacity-100' : 'opacity-0'}`}
        />
        <div role="status" className="pointer-events-none fixed inset-x-0 bottom-8 z-50 flex justify-center px-5">
          <AnimatePresence>
            {toast && (
              <m.p
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 16 }}
                className="glass rounded-full bg-navy/80 px-6 py-3 text-sm text-warm"
              >
                {toast}
              </m.p>
            )}
          </AnimatePresence>
        </div>
      </MotionConfig>
    </LazyMotion>
  )
}
