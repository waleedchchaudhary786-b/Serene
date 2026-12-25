import { Fragment, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'motion/react'
import { Pause, Play, Volume2, VolumeX, X } from 'lucide-react'
import { STORIES, type Story } from '../data/stories'
import { StoryScene } from './StoryScene'
import { SourceTag } from '../components/SourceTag'
import { pauseScroll } from '../components/SmoothScroll'
import { useLang } from '../i18n/lang'
import { EXHALE, useLive } from '../utils/motion'
import { buzz, holdAwake } from '../native'
import { markShowedUp } from '../services/care'
import { play, setTimer } from '../services/sound'

/* Bedtime stories. Apps abroad charge for these and set them in Norway or on the moon. These are free, in Urdu and English,
   and happen on a train at Sukkur, a roof in Lahore and a lake near Thatta. One line at a time, slower as it goes on. */
const synth = typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : null
const mins = (s: Story) => Math.max(2, Math.round(s.lines.length * 13 / 60))

export function Bedtime() {
  const [story, setStory] = useState<Story | null>(null)
  const [box, live] = useLive<HTMLDivElement>('60px')
  return (
    <section ref={box} aria-labelledby="bed-h" className="mt-14">
      <h3 id="bed-h" className="text-[2rem] sm:text-[2.4rem]">Stories to fall <span className="ital text-accent">asleep to</span></h3>
      <p className="mt-2 max-w-[58ch] text-[1.05rem]">Nothing happens in them, on purpose. Picturing a calm place in detail can leave less room for worry at bedtime. <SourceTag ids={['imagery']} /></p>
      <ul className="mt-6 grid gap-3 sm:grid-cols-3 sm:gap-4">
        {STORIES.map((s) => (
          <li key={s.id}>
            <motion.button type="button" whileTap={{ scale: 0.97 }} onClick={() => { setStory(s); play(s.sound); setTimer(30); buzz('latch') }}
              className="group relative block aspect-[16/9] w-full overflow-hidden rounded-[1.6rem] text-start text-[#f3ecdf] sm:aspect-[4/5]">
              <span className="absolute inset-0 block transition-transform duration-1000 ease-[var(--ease-exhale)] group-hover:scale-105"><StoryScene id={s.id} live={live && !story} /></span>
              <span className="absolute inset-0 bg-gradient-to-t from-[#080d16]/85 via-transparent" />
              <span className="absolute inset-x-5 bottom-4"><span className="serif block text-[1.5rem] leading-tight">{s.t}</span><span className="mt-1 block text-[0.9rem] opacity-80">{s.place}</span></span>
              <span className="absolute top-4 right-4 grid size-11 place-items-center rounded-full bg-white/15"><Play size={17} fill="currentColor" aria-hidden="true" /></span>
              <span className="absolute top-5 left-5 font-mono text-[0.72rem] opacity-80">{`${mins(s)} min`}</span>
            </motion.button>
          </li>
        ))}
      </ul>
      {createPortal(<AnimatePresence>{story && <Reader key={story.id} s={story} onClose={() => setStory(null)} />}</AnimatePresence>, document.body)}
    </section>
  )
}

function Reader({ s, onClose }: { s: Story; onClose: () => void }) {
  const { lang } = useLang()
  const [i, setI] = useState(0)
  const [on, setOn] = useState(true)
  const voices = synth?.getVoices().filter((v) => v.lang.toLowerCase().startsWith(lang)) ?? []
  const voice = voices.find((v) => v.localService) ?? voices[0]
  const [aloud, setAloud] = useState(false)
  const shut = useRef<HTMLButtonElement>(null)
  const line = s.lines[i]?.[lang === 'ur' ? 1 : 0], end = i >= s.lines.length
  useEffect(() => {
    pauseScroll(true); holdAwake(true); shut.current?.focus()
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); if (e.key === ' ') { e.preventDefault(); setOn((x) => !x) } }
    addEventListener('keydown', k)
    return () => { pauseScroll(false); holdAwake(false); synth?.cancel(); removeEventListener('keydown', k) }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  // each line stays a little longer than the one before
  useEffect(() => {
    if (end) { markShowedUp('relax'); holdAwake(false); const t = setTimeout(onClose, 12000); return () => clearTimeout(t) }
    if (!on || !line) return
    let t = 0
    const next = (ms: number) => { t = window.setTimeout(() => setI((n) => n + 1), ms) }
    if (aloud && voice && synth) {
      const u = new SpeechSynthesisUtterance(line); u.voice = voice; u.lang = voice.lang; u.rate = 0.78; u.pitch = 0.92; u.volume = 0.9
      u.onend = () => next(2600 + i * 160); u.onerror = () => next(6000)
      synth.speak(u)
    } else next(5200 + line.length * 52 + i * 220)
    return () => { clearTimeout(t); synth?.cancel() }
  }, [i, on, aloud, line]) // eslint-disable-line react-hooks/exhaustive-deps
  const b = 'tap grid size-12 place-items-center rounded-full bg-white/10 text-[#f3ecdf] hover:bg-white/20'
  return (
    <motion.div role="dialog" aria-modal="true" aria-label={s.t} data-lenis-prevent data-noswipe className="fixed inset-0 z-[80] flex flex-col overflow-hidden bg-[#0b111c] text-[#f3ecdf]"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.6 } }} transition={{ duration: 0.9 }}>
      <motion.div className="absolute inset-0" initial={{ scale: 1.08 }} animate={{ scale: 1, opacity: end ? 0.12 : 1 - i * 0.05 }} transition={{ duration: 4, ease: EXHALE }}><StoryScene id={s.id} live={on} at={i} /></motion.div>
      <div className="absolute inset-0 bg-gradient-to-b from-[#080d16]/55 via-[#080d16]/25 to-[#080d16]/80" />
      <div className="relative flex items-start justify-between gap-4 px-5 pt-[calc(1.25rem+env(safe-area-inset-top))] sm:px-8">
        <p className="leading-snug"><span className="serif block text-[1.3rem]">{s.t}</span><span className="text-[0.88rem] opacity-70">{s.place}</span></p>
        <button ref={shut} type="button" onClick={onClose} aria-label="Close the story" className={b}><X size={20} aria-hidden="true" /></button>
      </div>
      <button type="button" onClick={() => { if (end) onClose(); else { setOn((x) => !x); buzz('tick') } }} aria-label={end ? 'Close the story' : on ? 'Pause the story' : 'Go on with the story'} className="relative grid flex-1 place-items-center px-6 text-center sm:px-10">
        <AnimatePresence mode="wait">
          <motion.span key={end ? 'end' : i} data-no-tr={end ? undefined : ''} dir={lang === 'ur' ? 'rtl' : 'ltr'} className={`block max-w-[24ch] text-balance sm:max-w-[30ch] ${lang === 'ur' ? 'font-urdu text-[1.55rem] leading-[2.2] sm:text-[2.1rem]' : 'serif text-[1.75rem] leading-[1.35] sm:text-[2.5rem]'}`} style={{ textShadow: '0 2px 24px #080d16' }}
            initial={{ opacity: 0, filter: 'blur(8px)' }} animate={{ opacity: on || end ? 1 : 0.45, filter: 'blur(0px)' }} exit={{ opacity: 0, filter: 'blur(8px)' }} transition={{ duration: 1.5, ease: 'easeInOut' }}>
            {end ? 'Goodnight. The sound will fade by itself.' : line.split(' ').map((w, k) => <Fragment key={k}><span className="st-word" style={{ animationDelay: `${0.3 + k * 0.17}s` }}>{w}</span>{' '}</Fragment>)}
          </motion.span>
        </AnimatePresence>
      </button>
      <div className="relative flex items-center justify-between px-5 pb-[calc(1.5rem+env(safe-area-inset-bottom))] sm:px-8">
        <button type="button" onClick={() => { setOn((x) => !x); buzz('tick') }} aria-label={on ? 'Pause the story' : 'Go on with the story'} className={b}>{on ? <Pause size={18} aria-hidden="true" /> : <Play size={18} aria-hidden="true" />}</button>
        <ol className="flex gap-1.5" aria-hidden="true">{s.lines.map((_, k) => <li key={k} className={`h-1.5 rounded-full transition-all duration-1000 ${k === i ? 'w-4 bg-[#f0c36d]' : k < i ? 'w-1.5 bg-[#f0c36d]/50' : 'w-1.5 bg-white/20'}`} />)}</ol>
        {voice ? <button type="button" onClick={() => { setAloud((x) => !x); buzz('tick') }} aria-pressed={aloud} aria-label="Read it aloud" className={b}>{aloud ? <Volume2 size={18} aria-hidden="true" /> : <VolumeX size={18} aria-hidden="true" />}</button> : <span className="size-12" />}
      </div>
    </motion.div>
  )
}
