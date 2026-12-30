import { URDU } from '../../i18n/address'
import { BadgeIcon } from './BadgeIcon'
import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { X } from 'lucide-react'
import { onPractice, CAP, type PracticeEvent, type Badge } from '../../services/practice'
import { buzz } from '../../native'
import { Flame } from './Flame'

const QUIET = new Set(['/safe', '/staff'])
const SOFT = [0.22, 0.9, 0.24, 1] as const

/** A small pill that drops in under the navbar when something counts, and a bigger moment for a new badge.
    Everything moves as whole transforms, so it stays smooth on phones. Never on the crisis or staff pages. */
export function Celebrate() {
  const { pathname } = useLocation()
  const go = useNavigate()
  const reduce = useReducedMotion()
  const [pill, setPill] = useState<PracticeEvent | null>(null)
  const [badge, setBadge] = useState<Badge | null>(null)
  const queue = useRef<Badge[]>([])
  const timer = useRef(0)

  useEffect(() => onPractice((e) => {
    if (QUIET.has(location.pathname.replace(URDU, '') || '/')) return
    if (e.gained > 0) {
      setPill(e); clearTimeout(timer.current)
      timer.current = window.setTimeout(() => setPill(null), 2900)
    }
    if (e.newBadges.length) {
      queue.current.push(...e.newBadges)
      // let the pill land first
      setTimeout(() => setBadge((b) => b ?? queue.current.shift() ?? null), e.gained > 0 ? 1500 : 0)
    }
  }), [])

  const nextBadge = () => setBadge(queue.current.shift() ?? null)
  useEffect(() => {
    if (!badge) return
    buzz('done')
    const t = setTimeout(() => setBadge(queue.current.shift() ?? null), 4800)
    return () => clearTimeout(t)
  }, [badge])
  if (QUIET.has(pathname)) return null

  const s = pill?.summary
  const headline = !pill || !s ? '' : pill.streakUp ? (s.streak === 1 ? 'Flame lit' : `Day ${s.streak}`) : `+${pill.gained}`
  const sub = !pill || !s ? '' : pill.streakUp ? (s.streak === 1 ? 'Day 1 of your streak' : 'Your streak keeps going') : s.todayPoints >= CAP ? 'Full day. Well done.' : `${s.todayPoints} of ${CAP} today`

  return (
    <>
      <AnimatePresence>
        {pill && s && (
          <motion.button key="pill" type="button" onClick={() => { setPill(null); go('/progress') }} aria-live="polite"
            initial={{ opacity: 0, transform: reduce ? 'translate(-50%, 0px) scale(1)' : 'translate(-50%, -24px) scale(0.85)' }}
            animate={{ opacity: 1, transform: 'translate(-50%, 0px) scale(1)', transition: { duration: 0.55, ease: SOFT } }}
            exit={{ opacity: 0, transform: reduce ? 'translate(-50%, 0px) scale(1)' : 'translate(-50%, -14px) scale(0.96)', transition: { duration: 0.3, ease: 'easeIn' } }}
            className="fixed top-[calc(5.4rem+env(safe-area-inset-top))] left-1/2 z-[70] flex items-center gap-3 rounded-full border border-line bg-surface/95 py-2 pr-5 pl-3 text-start shadow-[0_18px_40px_-18px_rgba(30,30,20,0.5)] backdrop-blur-md"
            style={{ transform: 'translateX(-50%)' }}>
            <span className="relative grid place-items-center">
              <Flame size={26} streak={s.streak} lit />
              {/* sparks fly off when the flame catches */}
              {!reduce && pill.streakUp && [...Array(8)].map((_, i) => {
                const a = (i / 8) * Math.PI * 2, r = 26
                return (
                  <motion.span key={i} aria-hidden className="absolute size-1.5 rounded-full bg-[#f7b04b]"
                    initial={{ opacity: 1, transform: 'translate(0px, 0px) scale(1)' }}
                    animate={{ opacity: 0, transform: `translate(${Math.cos(a) * r}px, ${Math.sin(a) * r}px) scale(0.4)` }}
                    transition={{ duration: 0.75, delay: 0.2, ease: 'easeOut' }} />
                )
              })}
            </span>
            <span className="flex flex-col leading-tight">
              <motion.span key={headline} initial={{ opacity: 0, transform: 'translateY(6px)' }} animate={{ opacity: 1, transform: 'none' }} transition={{ delay: 0.15, duration: 0.4 }}
                className="serif text-[1.15rem]">{headline.startsWith('Day ') ? <><span>Day</span> <span>{s!.streak}</span></> : headline}{pill.streakUp && pill.gained > 0 && <span className="ml-2 font-mono text-[0.8rem] text-accent">+{pill.gained}</span>}</motion.span>
              <span className="text-[0.8rem] text-muted">{sub}</span>
            </span>
          </motion.button>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {badge && (
          // never blocks the page: someone may be in the middle of an exercise, so taps go through, and it leaves by itself
          <motion.div key={badge.id} className="pointer-events-none fixed inset-0 z-[90] grid place-items-center p-6" initial="shut" animate="open" exit="shut">
            <motion.div className="absolute inset-0 bg-[radial-gradient(closest-side,rgba(7,10,9,0.35),transparent)]"
              variants={{ shut: { opacity: 0 }, open: { opacity: 1 } }} transition={{ duration: 0.35 }} />
            {/* confetti, falling and turning */}
            {!reduce && [...Array(22)].map((_, i) => {
              const x = (i * 47) % 100, d = 1.6 + ((i * 13) % 10) / 10, c = ['#f0a04b', '#2f5d50', '#e9a46e', '#87a08a', '#f7c35f'][i % 5]
              return (
                <motion.span key={i} aria-hidden className="pointer-events-none absolute top-0 h-3 w-1.5 rounded-[2px]" style={{ left: `${x}%`, background: c }}
                  initial={{ opacity: 0, transform: 'translateY(-20px) rotate(0deg)' }}
                  animate={{ opacity: [0, 1, 1, 0], transform: [`translateY(-20px) rotate(0deg)`, `translateY(${60 + (i % 4) * 8}vh) rotate(${(i % 2 ? 1 : -1) * 540}deg)`] }}
                  transition={{ duration: d, delay: (i % 6) * 0.08, ease: 'easeOut' }} />
              )
            })}
            <motion.div role="status" aria-label={`Badge earned: ${badge.name}`}
              variants={{
                shut: { opacity: 0, transform: reduce ? 'translateY(0px) scale(1)' : 'translateY(30px) scale(0.85)', transition: { duration: 0.25 } },
                open: { opacity: 1, transform: 'translateY(0px) scale(1)', transition: { duration: 0.6, ease: SOFT } },
              }}
              className="pointer-events-auto relative w-full max-w-sm rounded-[2rem] border border-line bg-bg p-7 text-center shadow-2xl">
              <button type="button" onClick={nextBadge} aria-label="Close" className="tap absolute top-3 right-3 grid size-10 place-items-center rounded-full text-muted hover:text-ink"><X size={18} /></button>
              <motion.span className="mx-auto grid size-24 place-items-center rounded-full bg-[radial-gradient(circle_at_35%_30%,#ffe7a8,#f0a04b_55%,#c9672a)] text-white shadow-[0_14px_40px_-10px_rgba(240,140,60,0.7)]"
                initial={{ transform: reduce ? 'scale(1) rotate(0deg)' : 'scale(0.4) rotate(-30deg)' }} animate={{ transform: 'scale(1) rotate(0deg)' }}
                transition={{ type: 'spring', stiffness: 220, damping: 14, delay: 0.15 }}>
                <BadgeIcon id={badge.id} size={46} />
              </motion.span>
              <p className="label mt-5">Badge earned</p>
              <h2 className="serif mt-1 text-[2rem] leading-tight">{badge.name}</h2>
              <p className="mt-1 text-muted">{badge.line}</p>
              <div className="mt-6 flex justify-center gap-2">
                <button type="button" onClick={nextBadge} className="btn btn-ghost">Lovely</button>
                <button type="button" onClick={() => { setBadge(null); queue.current = []; go('/progress') }} className="btn btn-accent">See progress</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
