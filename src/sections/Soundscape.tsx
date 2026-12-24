import { Ico } from '../components/Ico'
import { LIQUID, useLive } from '../utils/motion'
import { StoryScene } from './StoryScene'
import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Play, Pause } from 'lucide-react'
import { MODES, levels, pick, setTimer, setVol, toggle, useSound, type Mode } from '../services/sound'
import { useHere } from '../components/Island'
import { Bedtime } from './Bedtime'

const TIMERS = [0, 15, 30, 60]

/** Calming sound made live in the browser (services/sound.ts). It keeps playing when you leave this page. */
export function Soundscape() {
  const { mode, on, vol, timer, end } = useSound()
  const box = useRef<HTMLDivElement>(null)
  const bars = useRef<HTMLDivElement>(null)
  const [left, setLeft] = useState(0)
  const [view, seen] = useLive<HTMLDivElement>()
  useHere('sound', box)
  // live visualiser
  useEffect(() => {
    if (!on) return
    let id = 0
    const data = new Uint8Array(32)
    const tick = () => {
      const el = bars.current
      if (el && levels(data)) [...el.children].forEach((b, i) => { (b as HTMLElement).style.transform = `scaleY(${0.08 + (data[i % 16] / 255) * 1.1})` })
      id = requestAnimationFrame(tick)
    }
    id = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(id)
  }, [on])
  useEffect(() => {
    if (!end) { setLeft(0); return }
    const f = () => setLeft(Math.max(0, end - Date.now()))
    f(); const id = setInterval(f, 1000)
    return () => clearInterval(id)
  }, [end])

  return (
    <>
    <div ref={box} className="grid items-center gap-10 lg:grid-cols-[1fr_1.1fr]">
      <div>
        <div className="grid gap-2">
          {(Object.keys(MODES) as Mode[]).map((m) => (
            <button key={m} onClick={() => pick(m)} aria-pressed={mode === m}
              className={`tap relative overflow-hidden rounded-2xl border px-5 py-3 text-start transition-colors duration-500 ${mode === m ? 'border-transparent text-on-accent' : 'border-line bg-surface'}`}>
              {mode === m && <motion.span layoutId="snd" className="absolute inset-0 bg-accent" transition={LIQUID} />}
              <span className="relative flex items-center gap-4"><Ico n={({ rain: 'rain', waves: 'waves', brown: 'wind' } as const)[m]} size={24} className="shrink-0" /><span><span className="block font-semibold">{MODES[m].t}</span><span className="block text-[0.9rem] opacity-80">{MODES[m].s}</span></span></span>
            </button>
          ))}
        </div>
        <div className="mt-6 flex flex-wrap items-center gap-4">
          <button onClick={toggle} className="btn btn-accent h-14 px-7">{on ? <><Pause size={18} />Pause</> : <><Play size={18} />Play</>}</button>
          <label className="flex flex-1 items-center gap-3 text-[0.9rem] text-muted">volume
            <input type="range" min={0} max={1} step={0.05} value={vol} onChange={(e) => setVol(+e.target.value)} className="flex-1 accent-[var(--accent)]" /></label>
        </div>
        <div className="mt-5 flex flex-wrap items-center gap-2">
          <span className="label mr-1">sleep timer</span>
          {TIMERS.map((t) => <button key={t} onClick={() => setTimer(t)} className={`tap rounded-full border px-3 text-[0.88rem] ${timer === t ? 'border-accent bg-accent/15' : 'border-line'}`}>{t ? `${t} min` : 'off'}</button>)}
          {left > 0 && <span className="font-mono text-[0.85rem] text-muted">fades out in {Math.ceil(left / 60000)} min</span>}
        </div>
        <p className="mt-4 text-[0.9rem] text-muted">Made live in your browser. Headphones sound best. It keeps playing while you read other pages, and your phone’s own controls can pause it.</p>
      </div>
      <div className="relative grid aspect-[4/3] w-full place-items-center overflow-hidden rounded-[2rem] bg-[#141d2b]" ref={view}>
        {/* where the sound comes from: rain on the roofs, a boat on the water, a train going through the night */}
        <AnimatePresence initial={false}>
          <motion.div key={mode} className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 1.1 }}><StoryScene id={({ rain: 'rain', waves: 'boat', brown: 'train' } as const)[mode]} live={on && seen} /></motion.div>
        </AnimatePresence>
        <div className="absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-[#0b1220]/85 to-transparent" aria-hidden="true" />
        <div ref={bars} className="absolute bottom-14 flex h-12 items-center gap-1.5 sm:bottom-16 sm:h-16">
          {Array.from({ length: 28 }).map((_, i) => (
            <span key={i} className="block h-full w-1 origin-center rounded-full bg-[#f3ecdf] sm:w-1.5 transition-transform duration-100" style={{ transform: 'scaleY(0.08)', opacity: 0.4 + (1 - Math.abs(i - 13.5) / 14) * 0.6 }} />
          ))}
        </div>
        <p className="serif ital absolute bottom-4 text-[1.3rem] text-[#f3ecdf] sm:bottom-5 sm:text-[1.4rem]">{on ? MODES[mode].t : 'Press play'}</p>
      </div>
    </div>
    <Bedtime />
    </>
  )
}
