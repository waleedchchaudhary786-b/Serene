import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { Pause, Play, SkipForward, X, ArrowUpRight } from 'lucide-react'
import { MODES, close, levels, setTimer, step, toggle, useSound } from '../services/sound'
import { resetWave, ride, useWave } from '../services/wave'
import { useFling } from '../utils/fling'
import { buzz } from '../native'

/* The island: a small black pill under the navbar that holds whatever is still going (a calming sound, a wave being ridden)
   while you are somewhere else on the site. Tap it to open, swipe it up to close it again, swipe it sideways to stop.
   When both are running, the second waits beside it in a drop of its own, and a tap swaps them. */
const clock = (sec: number) => `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, '0')}`
const GROW = { type: 'spring', visualDuration: 0.5, bounce: 0.24 } as const
type Kind = 'sound' | 'wave'

/** Five bars that move with the real sound. */
function Bars({ on, tall = false }: { on: boolean; tall?: boolean }) {
  const ref = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    if (!on) { ref.current?.querySelectorAll('i').forEach((b) => { b.style.transform = 'scaleY(.18)' }); return }
    const data = new Uint8Array(32)
    const id = setInterval(() => { if (!document.hidden && levels(data)) ref.current?.querySelectorAll('i').forEach((b, i) => { b.style.transform = `scaleY(${(0.2 + (data[2 + i * 3] / 255) * 0.95 + Math.random() * 0.12).toFixed(2)})` }) }, 130)
    return () => clearInterval(id)
  }, [on])
  return <span ref={ref} aria-hidden="true" className={`flex shrink-0 items-center gap-[3px] ${tall ? 'h-9' : 'h-5'}`}>{[0, 1, 2, 3, 4].map((i) => <i key={i} className={`block h-full rounded-full bg-[#f3b562] transition-transform duration-200 ${tall ? 'w-1' : 'w-[3px]'}`} style={{ transform: 'scaleY(.18)' }} />)}</span>
}
/** A ring that empties as time passes, with a small wave rolling inside it. */
function Ring({ p, size, run }: { p: number; size: number; run: boolean }) {
  return (
    <svg viewBox="0 0 40 40" width={size} height={size} aria-hidden="true" className="shrink-0">
      <circle cx="20" cy="20" r="17" fill="#12302c" stroke="#fff" strokeOpacity=".16" strokeWidth="3" />
      <path className={run ? 'island-wave' : ''} d="M9 23 q3.7 -7 7.3 0 t7.3 0 t7.3 0" fill="none" stroke="#7fd0c0" strokeWidth="2.6" strokeLinecap="round" />
      <circle cx="20" cy="20" r="17" fill="none" stroke="#7fd0c0" strokeWidth="3" strokeLinecap="round" pathLength="100" strokeDasharray={`${Math.max(0.5, p * 100)} 100`} transform="rotate(-90 20 20)" style={{ transition: 'stroke-dasharray 600ms linear' }} />
    </svg>
  )
}

export function Island() {
  const s = useSound(), w = useWave()
  const { pathname } = useLocation()
  const nav = useNavigate()
  const [open, setOpen] = useState(false)
  const [first, setFirst] = useState<Kind>('sound')
  const [here, setHere] = useState<Kind | null>(null)
  const [, tick] = useState(0)
  // each tool says when it is on screen; the island steps aside then, since its own controls are right there
  useEffect(() => { const f = (e: Event) => setHere((e as CustomEvent<Kind | null>).detail); addEventListener('serene-here', f); return () => removeEventListener('serene-here', f) }, [])
  useEffect(() => { if (!s.end) return; const id = setInterval(() => tick((x) => x + 1), 1000); return () => clearInterval(id) }, [s.end])
  useEffect(() => { setOpen(false) }, [pathname])
  const total = w.mins * 60, riding = w.left < total && w.left > 0, rode = w.left === 0
  const all: Kind[] = []
  if (s.live && here !== 'sound') all.push('sound')
  if ((riding || rode) && here !== 'wave') all.push('wave')
  const main = all.includes(first) ? first : all[0], side = all.find((k) => k !== main)
  const left = s.end ? Math.max(0, (s.end - Date.now()) / 1000) : 0
  const stop = (k: Kind) => { buzz('nudge'); setOpen(false); if (k === 'sound') close(); else resetWave() }
  const go = (k: Kind) => { setOpen(false); nav('/toolkit', { state: { tool: k } }) }
  const { ref, drag, moved } = useFling<HTMLDivElement>(['up', 'left', 'right'], (way) => { if (way === 'up') { if (open) setOpen(false) } else if (main) stop(main) }, 56)
  useEffect(() => {
    if (!open) return
    const out = (e: Event) => { if (!ref.current?.contains(e.target as Node)) setOpen(false) }
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    addEventListener('pointerdown', out); addEventListener('keydown', esc)
    return () => { removeEventListener('pointerdown', out); removeEventListener('keydown', esc) }
  }, [open]) // eslint-disable-line react-hooks/exhaustive-deps
  const round = 'grid size-11 shrink-0 place-items-center rounded-full transition-colors duration-300'
  const name = main === 'sound' ? MODES[s.mode].t : rode ? 'You rode it out' : 'Riding the wave'

  return (
    <div className="pointer-events-none fixed inset-x-0 top-[calc(4.6rem+env(safe-area-inset-top))] z-[46] flex justify-center sm:top-[calc(5.4rem+env(safe-area-inset-top))]" data-noswipe>
      <AnimatePresence>
        {main && pathname !== '/safe' && (
          <motion.div key="island" className="flex items-start gap-2" initial={{ opacity: 0, transform: 'translateY(-26px) scale(0.5)' }} animate={{ opacity: 1, transform: 'translateY(0px) scale(1)' }} exit={{ opacity: 0, transform: 'translateY(-22px) scale(0.5)', transition: { duration: 0.25 } }} transition={GROW}>
            <div ref={ref} className="pointer-events-auto">
              <motion.div layout transition={GROW} {...drag} role="group" aria-label={open ? undefined : 'Still playing'} style={{ borderRadius: 30, ...drag.style }} className={`island overflow-hidden text-white select-none ${open ? 'w-[min(22.5rem,calc(100vw-1.5rem))]' : ''}`}>
                {!open ? (
                  <motion.button layout="position" key="small" type="button" data-no-haptic onClick={() => { if (moved.current) return; setOpen(true); buzz('latch') }} aria-expanded={false} className="flex h-11 items-center gap-3 px-4">
                    {main === 'sound' ? <Bars on={s.on} /> : <Ring p={w.left / total} size={24} run={w.run} />}
                    <span className="max-w-[9.5rem] truncate text-[0.9rem] font-semibold">{name}</span>
                    {(main === 'wave' ? !rode : left > 0) && <span className="font-mono text-[0.82rem] text-[#f3b562] tabular-nums" dir="ltr">{clock(main === 'wave' ? w.left : left)}</span>}
                  </motion.button>
                ) : (
                  <motion.div layout="position" key="big" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3, delay: 0.08 }} className="p-4">
                    <div className="flex items-center gap-3.5">
                      {main === 'sound' ? <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-[#2b2013]"><Bars on={s.on} tall /></span> : <Ring p={w.left / total} size={56} run={w.run} />}
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[1.1rem] leading-tight font-semibold">{name}</span>
                        <span className="mt-0.5 block text-[0.85rem] text-white/65">{main === 'sound' ? (left > 0 ? <>Fades out in <span className="font-mono tabular-nums" dir="ltr">{clock(left)}</span></> : s.on ? 'Playing softly' : 'Paused') : rode ? 'The urge came, and it passed.' : <><span className="font-mono tabular-nums" dir="ltr">{clock(w.left)}</span> to go</>}</span>
                      </span>
                      <button type="button" data-nodrag onClick={() => stop(main)} aria-label="Stop" className={`${round} -me-1 text-white/65 hover:bg-white/10 hover:text-white`}><X size={19} aria-hidden="true" /></button>
                    </div>
                    <div className="mt-4 flex items-center gap-2" data-nodrag>
                      {main === 'sound' ? <>
                        <button type="button" onClick={toggle} aria-label={s.on ? 'Pause' : 'Play'} className={`${round} bg-[#f3b562] text-[#231707]`}>{s.on ? <Pause size={18} fill="currentColor" aria-hidden="true" /> : <Play size={18} fill="currentColor" aria-hidden="true" />}</button>
                        <button type="button" onClick={() => step(1)} aria-label="Next sound" className={`${round} bg-white/12 hover:bg-white/20`}><SkipForward size={17} aria-hidden="true" className="rtl:rotate-180" /></button>
                        <button type="button" onClick={() => setTimer(s.timer === 0 ? 15 : s.timer === 15 ? 30 : s.timer === 30 ? 60 : 0)} className="h-11 flex-1 rounded-full bg-white/12 px-3 text-[0.88rem] font-semibold transition-colors duration-300 hover:bg-white/20">{s.timer ? `Sleep timer: ${s.timer} min` : 'Sleep timer: off'}</button>
                      </> : <button type="button" onClick={() => (rode ? go('wave') : ride(!w.run))} className="h-11 flex-1 rounded-full bg-[#7fd0c0] px-4 text-[0.92rem] font-semibold text-[#0b211d]">{rode ? 'See how it feels now' : w.run ? 'Pause' : 'Keep riding'}</button>}
                      <button type="button" onClick={() => go(main)} aria-label="Open in the toolkit" className={`${round} bg-white/12 hover:bg-white/20`}><ArrowUpRight size={18} aria-hidden="true" className="rtl:-scale-x-100" /></button>
                    </div>
                  </motion.div>
                )}
              </motion.div>
            </div>
            <AnimatePresence>{side && !open && (
              <motion.button key={side} type="button" onClick={() => setFirst(side)} aria-label={side === 'sound' ? MODES[s.mode].t : 'Riding the wave'} initial={{ scale: 0, x: -30 }} animate={{ scale: 1, x: 0 }} exit={{ scale: 0, x: -30 }} transition={GROW} className="island pointer-events-auto grid size-11 place-items-center rounded-full">
                {side === 'sound' ? <Bars on={s.on} /> : <Ring p={w.left / total} size={26} run={w.run} />}
              </motion.button>
            )}</AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

/** Used by a tool to say it is on screen, so the island can step aside. */
export function useHere(kind: Kind, ref: React.RefObject<Element | null>) {
  useEffect(() => {
    const el = ref.current; if (!el) return
    const say = (d: Kind | null) => dispatchEvent(new CustomEvent('serene-here', { detail: d }))
    const io = new IntersectionObserver(([e]) => say(e.isIntersecting ? kind : null), { rootMargin: '-80px 0px -60px 0px' })
    io.observe(el)
    return () => { io.disconnect(); say(null) }
  }, [kind, ref])
}
