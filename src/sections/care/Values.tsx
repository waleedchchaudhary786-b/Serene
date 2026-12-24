import { Ico } from '../../components/Ico'
import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, useReducedMotion, useSpring } from 'motion/react'
import { motion, watch } from '../../utils/loop'
import { Check } from 'lucide-react'
import { SourceTag } from '../../components/SourceTag'
import { local } from '../../services/store'
import { markShowedUp } from '../../services/care'
import { buzz } from '../../native'
import { EXHALE, useLive, PHONE } from '../../utils/motion'

/* Values compass: when motivation is low, doing one small thing that matters to you can lift mood (behavioural activation). */
const VALUES = [
  { k: 'family', t: 'Family', c: '#c98b6b', acts: ['Sit with someone at home for ten minutes', 'Send a family member a voice note', 'Help with one small chore without being asked'] },
  { k: 'faith', t: 'Faith', c: '#87a08a', acts: ['Five quiet minutes of prayer or reflection', 'Read one short passage that steadies you', 'Do one small kindness quietly'] },
  { k: 'learning', t: 'Learning', c: '#2f5d50', acts: ['Read two pages of anything', 'Watch one short video on something curious', 'Practise a skill for ten minutes'] },
  { k: 'health', t: 'Health', c: '#c9d3c6', acts: ['Drink a full glass of water', 'Walk to the end of the street and back', 'Eat one proper meal sitting down'] },
  { k: 'friends', t: 'Friendship', c: '#d49a4a', acts: ['Message one friend “thinking of you”', 'Reply to a message you’ve been putting off', 'Make a plan for chai this week'] },
  { k: 'create', t: 'Creating', c: '#e9b48c', acts: ['Doodle for five minutes', 'Write three lines about today', 'Cook or fix something small'] },
  { k: 'nature', t: 'Nature', c: '#1d2b45', acts: ['Stand by a window or on the roof for five minutes', 'Water a plant', 'Notice the sky at sunset'] },
  { k: 'helping', t: 'Helping', c: '#b04a2e', acts: ['Help a sibling or friend with one thing', 'Leave a kind reply in the community', 'Share something useful with someone'] },
]
const key = () => new Date().toDateString()

/** A real needle: it swings past the mark, settles with a few smaller swings, and never sits perfectly still.
    With nothing chosen it wanders, as if looking for north. Hovering a value draws it across. */
function useNeedle(target: number | null, reduce: boolean | null) {
  const g = useRef<SVGGElement>(null), shadow = useRef<SVGGElement>(null)
  const spring = useSpring(0, { stiffness: 42, damping: 5.5, mass: 1.4 })
  const current = useRef(0), near = useRef(false)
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
    const id = setInterval(() => { if (!near.current) return; const n = current.current + (Math.random() - 0.5) * 70; spring.set(n); current.current = n }, 2200)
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
      shadow.current?.setAttribute('transform', `translate(2 3) rotate(${a.toFixed(2)} 120 120)`)
      raf = requestAnimationFrame(draw)
    }
    // only while the compass can be seen
    const stop = g.current?.ownerSVGElement ? watch(g.current.ownerSVGElement, (on) => { near.current = on; cancelAnimationFrame(raf); if (on) raf = requestAnimationFrame(draw) }) : undefined
    return () => { stop?.(); cancelAnimationFrame(raf) }
  }, [spring, reduce])
  return { g, shadow }
}

export function ValuesCompass() {
  const [v, setV] = useState<number | null>(() => local.get<number | null>('value', null))
  const [hover, setHover] = useState<number | null>(null)
  const [done, setDone] = useState<string | null>(() => { const d = local.get<{ day: string; act: string } | null>('value-act', null); return d?.day === key() ? d.act : null })
  const reduce = useReducedMotion()
  // the compass only turns while it is on screen
  const [box, live] = useLive<HTMLDivElement>()
  const step = 360 / VALUES.length
  const aim = hover ?? v
  const { g, shadow } = useNeedle(aim === null ? null : aim * step, reduce)
  const choose = (i: number) => { setV(i); local.set('value', i); buzz('in') }
  const complete = (a: string) => { setDone(a); local.set('value-act', { day: key(), act: a }); markShowedUp('values'); buzz('done') }
  const V = v === null ? null : VALUES[v]
  const needle = (fillN: string, fillS: string) => (
    <>
      <path d="M120 44 L125 120 L115 120 Z" fill={fillN} />
      <path d="M120 186 L125 120 L115 120 Z" fill={fillS} />
    </>
  )
  return (
    <section className="mx-auto grid max-w-[84rem] items-center gap-10 px-5 py-14 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]" aria-labelledby="values-h">
      <div ref={box} className="relative mx-auto aspect-[348/288] w-full max-w-[32rem]">
        <svg viewBox="-54 -24 348 288" className="absolute inset-0 h-full w-full overflow-visible" onPointerLeave={() => setHover(null)}>
          {/* a quiet face, drawn the way the rest of Serene is: thin lines, warm paper, one glowing marker */}
          <circle cx="120" cy="120" r="108" fill="var(--surface)" stroke="var(--line)" />
          <circle cx="120" cy="120" r="94" fill="none" stroke="var(--ink)" strokeOpacity=".08" />
          <circle cx="120" cy="120" r="56" fill="none" stroke="var(--accent)" strokeOpacity=".25" />
          {Array.from({ length: 72 }, (_, k) => {
            const a = (k * 5 - 90) * Math.PI / 180, big = k % 9 === 0, r0 = big ? 98 : 102
            return <line key={k} x1={120 + r0 * Math.cos(a)} y1={120 + r0 * Math.sin(a)} x2={120 + 106 * Math.cos(a)} y2={120 + 106 * Math.sin(a)} stroke={big ? 'var(--accent)' : 'var(--ink)'} strokeOpacity={big ? 0.55 : 0.14} strokeWidth={big ? 1.2 : 0.7} strokeLinecap="round" />
          })}
          {live && (
            <motion.g animate={{ rotate: 360 }} transition={{ duration: 60, repeat: Infinity, ease: 'linear' }} style={{ originX: '50%', originY: '50%' }}>
              <circle cx="120" cy="120" r="108" fill="none" stroke="none" />
              <circle cx="120" cy="12" r="2.6" fill="var(--glow)" />
              <circle cx="120" cy="12" r="6" fill="var(--glow)" opacity=".25" />
            </motion.g>
          )}

          {/* values around the face */}
          {VALUES.map((x, i) => {
            const a = (i * step - 90) * (Math.PI / 180)
            const cx = 120 + 76 * Math.cos(a), cy = 120 + 76 * Math.sin(a)
            const lx = 120 + 124 * Math.cos(a), ly = 120 + 126 * Math.sin(a)
            const on = v === i, hot = hover === i
            const anchor = Math.abs(Math.cos(a)) < 0.2 ? 'middle' : Math.cos(a) > 0 ? 'start' : 'end'
            return (
              <g key={x.k} role="button" tabIndex={0} aria-label={x.t} aria-pressed={on} style={{ cursor: 'pointer' }}
                onClick={() => choose(i)} onPointerEnter={() => setHover(i)} onFocus={() => setHover(i)} onBlur={() => setHover(null)}
                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(i) } }}>
                {on && live && <motion.circle cx={cx} cy={cy} r="12" fill="none" stroke={x.c} strokeWidth="1" animate={{ r: [12, 24], opacity: [0.7, 0] }} transition={{ duration: 2.4, repeat: Infinity, ease: 'easeOut' }} />}
                <circle cx={cx} cy={cy} r="20" fill="transparent" />
                <motion.circle cx={cx} cy={cy} fill={x.c} initial={false}
                  animate={{ r: on ? 13 : hot ? 12 : 9.5, opacity: v === null || on || hot ? 1 : 0.5 }} transition={{ type: 'spring', stiffness: 300, damping: 18 }} />
                <text x={lx} y={ly - (PHONE ? 9 : 6)} textAnchor={anchor} dominantBaseline="middle" fontSize={PHONE ? 9.5 : 6} letterSpacing="1.2" fill="var(--muted)" fontFamily="JetBrains Mono Variable, monospace">{String(i + 1).padStart(2, '0')}</text>
                <motion.text x={lx} y={ly + 5} textAnchor={anchor} dominantBaseline="middle" fontSize={PHONE ? 13.5 : 12} fill="var(--ink)" fontFamily="var(--font-serif)"
                  fontStyle={on ? 'italic' : 'normal'} initial={false} animate={{ opacity: v === null || on || hot ? 1 : 0.55 }}>{x.t}</motion.text>
              </g>
            )
          })}

          {/* the needle: a slim brick-red point and a pale tail, with a soft shadow, on the Serene sun */}
          <g ref={shadow} opacity=".12" pointerEvents="none">{needle('var(--ink)', 'var(--ink)')}</g>
          <g ref={g} pointerEvents="none">{needle('#b04a2e', 'var(--line)')}</g>
          {live && <motion.circle cx="120" cy="120" fill="var(--disc-halo)" pointerEvents="none" animate={{ r: [10, 14, 10], opacity: [0.35, 0.15, 0.35] }} transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }} />}
          <circle cx="120" cy="120" r="7" fill="var(--disc)" pointerEvents="none" />
        </svg>
      </div>
      <div>
        <p className="label"><Ico n="compass" lead />values compass</p>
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
