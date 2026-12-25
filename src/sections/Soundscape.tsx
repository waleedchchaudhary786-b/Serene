import { Ico } from '../components/Ico'
import { LIQUID, useLive } from '../utils/motion'
import { StoryScene } from './StoryScene'
import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { Play, Pause } from 'lucide-react'
import { MODES, levels, pick, setTimer, setVol, toggle, useSound } from '../services/sound'
import { useHere } from '../components/Island'
import { Bedtime } from './Bedtime'



const TIMERS = [0, 15, 30, 60]

/** Calming sound made live in the browser (services/sound.ts). It keeps playing when you leave this page. */
export function Soundscape() {
  let { mode, on, vol, timer, end } = useSound(),
    box = useRef<any>(null),
    bars = useRef<any>(null),
    [left, setLeft] = useState(0),
    [view, seen] = useLive<HTMLDivElement>(),
    rm = useReducedMotion()
  return (
    useHere('sound', box),
    useEffect(() => {
      if (!on) return
      let id = 0,
        data = new Uint8Array(32),
        tick = () => {
          let el = bars.current
          el &&
            levels(data) &&
            [...el.children].forEach((b, i) => {
              b.style.transform = `scaleY(${0.08 + (data[i % 16] / 255) * 1.1})`
            }),
            (id = requestAnimationFrame(tick))
        }
      return (id = requestAnimationFrame(tick)), () => cancelAnimationFrame(id)
    }, [on]),
    useEffect(() => {
      if (!end) {
        setLeft(0)
        return
      }
      let f = () => setLeft(Math.max(0, end - Date.now()))
      f()
      let id = setInterval(f, 1e3)
      return () => clearInterval(id)
    }, [end]),
    (
      <>
        <div ref={box} className="grid items-center gap-10 lg:grid-cols-[1fr_1.1fr]">
          <div>
            <div className="grid gap-2">
              {(Object.keys(MODES) as (keyof typeof MODES)[]).map((m) => (
                <button
                  key={m}
                  onClick={() => pick(m)}
                  aria-pressed={mode === m}
                  className={`tap relative overflow-hidden rounded-2xl border px-5 py-3 text-start transition-colors duration-500 ${
                    mode === m ? 'border-transparent text-on-accent' : 'border-line bg-surface'
                  }`}
                >
                  {mode === m && <motion.span layoutId="snd" className="absolute inset-0 bg-accent" transition={LIQUID} />}
                  <span className="relative flex items-center gap-4">
                    <Ico n={{ rain: 'rain', waves: 'waves', brown: 'wind' }[m] as any} size={24} className="shrink-0" />
                    <span>
                      <span className="block font-semibold">{MODES[m].t}</span>
                      <span className="block text-[0.9rem] opacity-80">{MODES[m].s}</span>
                    </span>
                  </span>
                </button>
              ))}
            </div>
            <div className="mt-6 flex flex-wrap items-center gap-4">
              <button onClick={toggle} className="btn btn-accent h-14 px-7">
                {on ? (
                  <>
                    <Pause size={18} />
                    Pause
                  </>
                ) : (
                  <>
                    <Play size={18} />
                    Play
                  </>
                )}
              </button>
              <label className="flex flex-1 items-center gap-3 text-[0.9rem] text-muted">
                volume
                <input type="range" min={0} max={1} step={0.05} value={vol} onChange={(e) => setVol(+e.target.value)} className="flex-1 accent-[var(--accent)]" />
              </label>
            </div>
            <div className="mt-5">
              <div className="flex flex-wrap items-center gap-2" style={{ minHeight: '1.75rem' }}>
                <span className="label mr-1">sleep timer</span>
                {left > 0 && (
                  <span className="font-mono text-[0.85rem] text-muted">
                    {'fades out in '}
                    {Math.ceil(left / 6e4)}
                    {' min'}
                  </span>
                )}
              </div>
              <div
                role="group"
                aria-label="sleep timer"
                className="relative mt-2 flex flex-wrap rounded-[1.75rem] border border-line bg-surface/82 shadow-[0_10px_40px_-18px_rgba(20,25,22,0.35)] backdrop-blur-md"
                style={{ isolation: 'isolate', width: 'fit-content', maxWidth: '100%', padding: 4, gap: 2 }}
              >
                {TIMERS.map((e) => (
                  <button
                    key={e}
                    type="button"
                    aria-pressed={timer === e}
                    onClick={() => setTimer(e)}
                    style={{ animation: 'none', flex: '1 1 auto', paddingInline: 'clamp(.45rem,2.4vw,1.15rem)', fontSize: 'clamp(.8rem,3.9vw,.95rem)' }}
                    className={`tap relative rounded-full whitespace-nowrap transition-colors duration-500 ${timer === e ? 'text-on-accent' : 'text-ink/[0.88] hover:text-ink'}`}
                  >
                    {timer === e && (
                      <motion.span layoutId="timer-pill" aria-hidden="true" className="pointer-events-none absolute inset-0" transition={rm ? { duration: 0 } : LIQUID}>
                        <span className="drop block h-full w-full rounded-full bg-accent" />
                      </motion.span>
                    )}
                    <span className="relative" style={{ zIndex: 1 }}>
                      {e ? `${e} min` : 'off'}
                    </span>
                  </button>
                ))}
              </div>
            </div>
            <p className="mt-4 text-[0.9rem] text-muted">
              Made live in your browser. Headphones sound best. It keeps playing while you read other pages, and your phone’s own controls can pause it.
            </p>
          </div>
          <div className="relative grid aspect-[4/3] w-full place-items-center overflow-hidden rounded-[2rem] bg-[#141d2b]" ref={view}>
            <AnimatePresence initial={false}>
              <motion.div key={mode} className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 1.1 }}>
                <StoryScene id={{ rain: 'rain', waves: 'boat', brown: 'train' }[mode] as any} live={on && seen} />
              </motion.div>
            </AnimatePresence>
            <div className="absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-[#0b1220]/85 to-transparent" aria-hidden="true" />
            <div ref={bars} className="absolute bottom-14 flex h-12 items-center gap-1.5 sm:bottom-16 sm:h-16">
              {Array.from({ length: 28 }).map((_, i) => (
                <span
                  key={i}
                  className="block h-full w-1 origin-center rounded-full bg-[#f3ecdf] sm:w-1.5 transition-transform duration-100"
                  style={{ transform: 'scaleY(0.08)', opacity: 0.4 + (1 - Math.abs(i - 13.5) / 14) * 0.6 }}
                />
              ))}
            </div>
            <p className="serif ital absolute bottom-4 text-[1.3rem] text-[#f3ecdf] sm:bottom-5 sm:text-[1.4rem]">{on ? MODES[mode].t : 'Press play'}</p>
          </div>
        </div>
        <Bedtime />
      </>
    )
  )
}
