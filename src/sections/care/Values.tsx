import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion, useSpring } from 'motion/react'
import { Check } from 'lucide-react'
import { SourceTag } from '../../components/SourceTag'
import { local } from '../../services/store'
import { markShowedUp } from '../../services/care'
import { buzz } from '../../native'
import { EXHALE } from '../../utils/motion'

/* Values compass: when motivation is low, doing one small thing that matters to you can lift mood (behavioural activation). */
const VALUES = [
  { k: 'family', t: 'Family', c: '#c98b6b', acts: ['Sit with someone at home for ten minutes', 'Send a family member a voice note', 'Help with one small chore without being asked'] },
  { k: 'faith', t: 'Faith', c: '#87a08a', acts: ['Five quiet minutes of prayer or reflection', 'Read one short passage that steadies you', 'Do one small kindness quietly'] },
  { k: 'learning', t: 'Learning', c: '#2f5d50', acts: ['Read two pages of anything', 'Watch one short video on something curious', 'Practise a skill for ten minutes'] },
  { k: 'health', t: 'Health', c: '#7fb5a3', acts: ['Drink a full glass of water', 'Walk to the end of the street and back', 'Eat one proper meal sitting down'] },
  { k: 'friends', t: 'Friendship', c: '#d49a4a', acts: ['Message one friend “thinking of you”', 'Reply to a message you’ve been putting off', 'Make a plan for chai this week'] },
  { k: 'create', t: 'Creating', c: '#a77fa0', acts: ['Doodle for five minutes', 'Write three lines about today', 'Cook or fix something small'] },
  { k: 'nature', t: 'Nature', c: '#6f8fae', acts: ['Stand by a window or on the roof for five minutes', 'Water a plant', 'Notice the sky at sunset'] },
  { k: 'helping', t: 'Helping', c: '#b0533f', acts: ['Help a sibling or friend with one thing', 'Leave a kind reply in the community', 'Share something useful with someone'] },
]
const key = () => new Date().toDateString()

/** A real needle: it swings past the mark, settles with a few smaller swings, and never sits perfectly still.
    With nothing chosen it wanders, as if looking for north. Hovering a value draws it across. */
function useNeedle(target: number | null, reduce: boolean | null) {
  const g = useRef<SVGGElement>(null), shadow = useRef<SVGGElement>(null)
  const spring = useSpring(0, { stiffness: 42, damping: 5.5, mass: 1.4 })
  const current = useRef(0)
  // always turn the short way round
  useEffect(() => {
    if (target === null) return
    const from = current.current
    let d = ((target - from) % 360 + 540) % 360 - 180
    spring.set(from + d); current.current = from + d
  }, [target, spring])
  // wander while nothing is chosen
  useEffect(() => {
    if (target !== null || reduce) return
    const id = setInterval(() => { const n = current.current + (Math.random() - 0.5) * 70; spring.set(n); current.current = n }, 2200)
    return () => clearInterval(id)
  }, [target, reduce, spring])
  // draw: spring position plus a faint magnetic tremble
  useEffect(() => {
    let raf = 0; const t0 = performance.now()
    const draw = (now: number) => {
      const t = (now - t0) / 1000
      const tremble = reduce ? 0 : Math.sin(t * 7.3) * 0.5 + Math.sin(t * 13.1) * 0.25
      const a = spring.get() + tremble
      g.current?.setAttribute('transform', `rotate(${a.toFixed(2)} 120 120)`)
      shadow.current?.setAttribute('transform', `translate(3 5) rotate(${a.toFixed(2)} 120 120)`)
      raf = requestAnimationFrame(draw)
    }
    raf = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(raf)
  }, [spring, reduce])
  return { g, shadow }
}

export function ValuesCompass() {
  const [v, setV] = useState<number | null>(() => local.get<number | null>('value', null))
  const [hover, setHover] = useState<number | null>(null)
  const [done, setDone] = useState<string | null>(() => { const d = local.get<{ day: string; act: string } | null>('value-act', null); return d?.day === key() ? d.act : null })
  const reduce = useReducedMotion()
  const step = 360 / VALUES.length
  const aim = hover ?? v
  const { g, shadow } = useNeedle(aim === null ? null : aim * step, reduce)
  const choose = (i: number) => { setV(i); local.set('value', i); buzz('in') }
  const complete = (a: string) => { setDone(a); local.set('value-act', { day: key(), act: a }); markShowedUp(); buzz('done') }
  const V = v === null ? null : VALUES[v]
  const needle = (fillN: string, fillS: string) => (
    <>
      <path d="M120 40 L129 120 L111 120 Z" fill={fillN} />
      <path d="M120 200 L129 120 L111 120 Z" fill={fillS} />
    </>
  )
  return (
    <section className="mx-auto grid max-w-[84rem] items-center gap-10 px-5 py-14 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]" aria-labelledby="values-h">
      <div className="relative mx-auto aspect-square w-full max-w-[26rem]">
        <svg viewBox="0 0 240 240" className="absolute inset-0 h-full w-full overflow-visible" onPointerLeave={() => setHover(null)}>
          <defs>
            <radialGradient id="vc-face" cx="50%" cy="42%" r="60%"><stop offset="0" stopColor="var(--surface)" /><stop offset="1" stopColor="color-mix(in oklab, var(--surface) 82%, var(--line))" /></radialGradient>
            <linearGradient id="vc-bezel" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#e7c48d" /><stop offset=".5" stopColor="#a8773a" /><stop offset="1" stopColor="#6e4a1f" /></linearGradient>
            <linearGradient id="vc-n" x1="0" x2="1"><stop offset="0" stopColor="#d4583f" /><stop offset=".5" stopColor="#d4583f" /><stop offset=".5" stopColor="#9c2f24" /><stop offset="1" stopColor="#9c2f24" /></linearGradient>
            <linearGradient id="vc-s" x1="0" x2="1"><stop offset="0" stopColor="#f3ecdf" /><stop offset=".5" stopColor="#f3ecdf" /><stop offset=".5" stopColor="#b9b2a4" /><stop offset="1" stopColor="#b9b2a4" /></linearGradient>
            <radialGradient id="vc-cap" cx="35%" cy="30%" r="70%"><stop offset="0" stopColor="#fff1d0" /><stop offset=".45" stopColor="#d9a85e" /><stop offset="1" stopColor="#6e4a1f" /></radialGradient>
            <linearGradient id="vc-glass" x1="0" y1="0" x2="0.6" y2="1"><stop offset="0" stopColor="#fff" stopOpacity=".38" /><stop offset=".5" stopColor="#fff" stopOpacity="0" /></linearGradient>
            <filter id="vc-blur"><feGaussianBlur stdDeviation="2.2" /></filter>
          </defs>
          {/* bezel and face */}
          <circle cx="120" cy="120" r="112" fill="url(#vc-bezel)" />
          <circle cx="120" cy="120" r="104" fill="url(#vc-face)" />
          {Array.from({ length: 72 }, (_, k) => {
            const a = (k * 5 - 90) * Math.PI / 180, big = k % 9 === 0, r0 = big ? 92 : 97
            return <line key={k} x1={120 + r0 * Math.cos(a)} y1={120 + r0 * Math.sin(a)} x2={120 + 102 * Math.cos(a)} y2={120 + 102 * Math.sin(a)} stroke="var(--ink)" strokeOpacity={big ? 0.45 : 0.2} strokeWidth={big ? 1.4 : 0.8} />
          })}
          {/* a faint compass rose */}
          <g opacity=".12" fill="var(--ink)">
            {[0, 45, 90, 135, 180, 225, 270, 315].map((d, k) => <path key={d} d={`M120 ${k % 2 ? 66 : 50} L125 120 L115 120 Z`} transform={`rotate(${d} 120 120)`} />)}
          </g>
          <circle cx="120" cy="120" r="56" fill="none" stroke="var(--ink)" strokeOpacity=".1" strokeDasharray="1.5 4" />

          {/* values around the face */}
          {VALUES.map((x, i) => {
            const a = (i * step - 90) * (Math.PI / 180)
            const cx = 120 + 78 * Math.cos(a), cy = 120 + 78 * Math.sin(a)
            const lx = 120 + 132 * Math.cos(a), ly = 120 + 132 * Math.sin(a)
            const on = v === i, hot = hover === i
            return (
              <g key={x.k} role="button" tabIndex={0} aria-label={x.t} aria-pressed={on} style={{ cursor: 'pointer' }}
                onClick={() => choose(i)} onPointerEnter={() => setHover(i)} onFocus={() => setHover(i)} onBlur={() => setHover(null)}
                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(i) } }}>
                {on && !reduce && <motion.circle cx={cx} cy={cy} r="13" fill="none" stroke={x.c} strokeWidth="2" animate={{ r: [13, 24], opacity: [0.8, 0] }} transition={{ duration: 2, repeat: Infinity, ease: 'easeOut' }} />}
                <circle cx={cx} cy={cy} r="20" fill="transparent" />
                <motion.circle cx={cx} cy={cy} fill={x.c} stroke="#fff" strokeOpacity=".6" initial={false}
                  animate={{ r: on ? 14 : hot ? 13 : 10.5, opacity: v === null || on || hot ? 1 : 0.55, strokeWidth: on ? 2.5 : 0 }} transition={{ type: 'spring', stiffness: 300, damping: 15 }} />
                <motion.text x={lx} y={ly} textAnchor={Math.abs(Math.cos(a)) < 0.2 ? 'middle' : Math.cos(a) > 0 ? 'start' : 'end'} dominantBaseline="middle"
                  fontSize="10.5" fill="var(--ink)" fontWeight={on ? 700 : 500} initial={false} animate={{ opacity: v === null || on || hot ? 1 : 0.6 }}>{x.t}</motion.text>
              </g>
            )
          })}

          {/* the needle, its shadow, the pivot and the glass */}
          <g ref={shadow} opacity=".28" filter="url(#vc-blur)" pointerEvents="none">{needle('#000', '#000')}</g>
          <g ref={g} pointerEvents="none">
            {needle('url(#vc-n)', 'url(#vc-s)')}
            <path d="M120 40 L129 120 L120 200 L111 120 Z" fill="none" stroke="#000" strokeOpacity=".25" strokeWidth=".6" />
          </g>
          <circle cx="120" cy="120" r="8.5" fill="url(#vc-cap)" stroke="#6e4a1f" strokeWidth=".8" pointerEvents="none" />
          <circle cx="117.5" cy="117.5" r="2" fill="#fff" opacity=".7" pointerEvents="none" />
          <path d="M28 98 A 92 92 0 0 1 170 34 A 120 120 0 0 0 28 98 Z" fill="url(#vc-glass)" pointerEvents="none" />
        </svg>
      </div>
      <div>
        <p className="label">✦ values compass</p>
        <h2 id="values-h" className="mt-3 text-[2.4rem] sm:text-[3rem]">What matters to <span className="ital text-accent">you?</span></h2>
        <p className="mt-3 text-[1.05rem] text-muted">When you feel flat, waiting to feel motivated rarely works. Doing one small thing that matters to you, first, often lifts the feeling after. <SourceTag ids={['activation']} /></p>
        <AnimatePresence mode="wait">
          <motion.div key={v ?? 'none'} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.5, ease: EXHALE }} className="mt-6">
            {!V ? <p className="serif text-[1.4rem]">Tap a value on the compass.</p> : (
              <>
                <p className="serif text-[1.5rem]">One small thing for <span style={{ color: V.c }}>{V.t.toLowerCase()}</span>, today:</p>
                <ul className="mt-3 space-y-2">
                  {V.acts.map((a, i) => (
                    <motion.li key={a} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.08 }}>
                      <button type="button" onClick={() => complete(a)} aria-pressed={done === a}
                        className={`tilt flex w-full items-center gap-3 rounded-2xl border p-3 text-left transition-colors duration-500 ${done === a ? 'border-accent bg-accent/10' : 'border-line bg-surface hover:border-accent'}`}>
                        <motion.span className={`grid size-7 shrink-0 place-items-center rounded-full border ${done === a ? 'border-accent bg-accent text-on-accent' : 'border-line'}`} animate={{ scale: done === a ? [1, 1.3, 1] : 1 }}>{done === a && <Check size={14} />}</motion.span>
                        {a}
                      </button>
                    </motion.li>
                  ))}
                </ul>
                {done && <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="serif ital mt-3 text-accent">Done. That was for you.</motion.p>}
              </>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  )
}
