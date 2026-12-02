import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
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

export function ValuesCompass() {
  const [v, setV] = useState<number | null>(() => local.get<number | null>('value', null))
  const [done, setDone] = useState<string | null>(() => { const d = local.get<{ day: string; act: string } | null>('value-act', null); return d?.day === key() ? d.act : null })
  const step = 360 / VALUES.length
  const choose = (i: number) => { setV(i); local.set('value', i); buzz('tick') }
  const complete = (a: string) => { setDone(a); local.set('value-act', { day: key(), act: a }); markShowedUp(); buzz('done') }
  const V = v === null ? null : VALUES[v]
  return (
    <section className="mx-auto grid max-w-[84rem] items-center gap-10 px-5 py-14 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]" aria-labelledby="values-h">
      <div className="relative mx-auto aspect-square w-full max-w-[24rem]">
        <svg viewBox="0 0 200 200" className="absolute inset-0 overflow-visible">
          <circle cx="100" cy="100" r="96" fill="var(--surface)" stroke="var(--line)" />
          <circle cx="100" cy="100" r="70" fill="none" stroke="var(--line)" strokeDasharray="2 5" />
          {VALUES.map((x, i) => {
            const a = (i * step - 90) * (Math.PI / 180), tx = 100 + 80 * Math.cos(a), ty = 100 + 80 * Math.sin(a)
            return (
              <g key={x.k} role="button" tabIndex={0} aria-label={x.t} aria-pressed={v === i} onClick={() => choose(i)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(i) } }} style={{ cursor: 'pointer' }}>
                <motion.circle cx={tx} cy={ty} r="15" fill={x.c} animate={{ r: v === i ? 18 : 14, opacity: v === null || v === i ? 1 : 0.55 }} whileHover={{ r: 18 }} transition={{ duration: 0.4 }} />
                <text x={tx} y={ty + (ty > 100.5 ? 28 : -22)} textAnchor="middle" fontSize="9" fill="var(--ink)" pointerEvents="none">{x.t}</text>
              </g>
            )
          })}
          <motion.g style={{ originX: '100px', originY: '100px' }} animate={{ rotate: v === null ? [0, 14, -10, 6, 0] : v * step }}
            transition={v === null ? { duration: 6, repeat: Infinity, ease: 'easeInOut' } : { type: 'spring', stiffness: 70, damping: 9 }}>
            <path d="M100 32 L107 100 L100 108 L93 100 Z" fill="var(--alert)" />
            <path d="M100 168 L107 100 L100 92 L93 100 Z" fill="var(--muted)" opacity=".5" />
          </motion.g>
          <circle cx="100" cy="100" r="6" fill="var(--ink)" />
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
