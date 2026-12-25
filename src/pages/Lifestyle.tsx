import { useHashSpot } from '../utils/hash'
import { buzz } from '../native'
import { Jump } from '../components/Jump'
import { useMemo, useState } from 'react'
import { AnimatePresence, LayoutGroup } from 'motion/react'
import { motion } from '../utils/loop'
import { Shuffle } from 'lucide-react'
import { RoomHero } from '../components/RoomHero'
import { IfThen } from '../sections/care/IfThen'
import { NextRoom } from '../components/NextRoom'
import { EXHALE, Reveal, LIQUID } from '../utils/motion'
import { local } from '../services/store'
import { SourceTag } from '../components/SourceTag'
import { Journal } from '../sections/Journal'
import { ValuesCompass } from '../sections/care/Values'
import { SayAloud } from '../sections/care/SayAloud'
import { WellnessPlan } from '../sections/care/Plans'
import { HabitArt } from '../sections/HabitArt'
import { showedUpDays, markShowedUp } from '../services/care'

type Energy = 0 | 1 | 2
const LEVELS = [
  { t: 'Zero energy', s: 'Still in bed. That’s okay.', c: '#4e7565' },
  { t: 'Low energy', s: 'I have about five minutes.', c: '#d49a4a', ink: '#24170a' },
  { t: 'Steady energy', s: 'I can do a bit more today.', c: '#2f5d50' },
]
/** Each kind of habit has its own ground colour; ticking one lets it rise and fill the card. */
const GROUND: Record<string, string> = { Light: '#e0a24c', Move: '#c4603f', Mind: '#5f8a78', Connect: '#e39f68', Body: '#7f9c6a', Rest: '#7a7fa8', 'Wind-down': '#5d6a94' }
const HABITS: { id: string; e: Energy; cat: string; t: string; why: string; src: string[] }[] = [
  { id: 'water', e: 0, cat: 'Body', t: 'Drink a glass of water', why: 'Tiredness and light-headedness can be early signs of dehydration.', src: ['dehydration'] },
  { id: 'curtain', e: 0, cat: 'Light', t: 'Open the curtains', why: 'Morning light moves your body clock earlier, helping tonight’s sleep.', src: ['light'] },
  { id: 'stretch-bed', e: 0, cat: 'Move', t: 'Stretch gently for one minute', why: 'Low-impact movement like stretching and yoga can relieve stress.', src: ['nhsActive'] },
  { id: 'breath', e: 0, cat: 'Mind', t: 'Three slow breaths, longer out than in', why: 'Long out-breaths reduced anxiety in a Stanford study.', src: ['cyclicSigh'] },
  { id: 'text', e: 0, cat: 'Connect', t: 'Send one message to someone you like', why: 'Connecting with people is one of the NHS’s five steps to wellbeing.', src: ['nhs5steps'] },
  { id: 'notice', e: 0, cat: 'Mind', t: 'Notice three things around you', why: 'Paying attention to the present moment is one of the five steps.', src: ['nhs5steps'] },
  { id: 'outside', e: 1, cat: 'Light', t: 'Stand outside for five minutes', why: 'Daylight before mid-morning is the strongest signal for your body clock.', src: ['light'] },
  { id: 'walk10', e: 1, cat: 'Move', t: 'A brisk 10-minute walk', why: 'The NHS says even a brisk 10-minute walk can clear your mind.', src: ['nhsActive'] },
  { id: 'kind', e: 1, cat: 'Connect', t: 'Do one small kind thing', why: 'Giving to others, even a thank-you, is one of the five steps to wellbeing.', src: ['nhs5steps'] },
  { id: 'phone', e: 1, cat: 'Wind-down', t: 'Phone in another room an hour before bed', why: 'Bright light late in the evening pushes your body clock later.', src: ['light'] },
  { id: 'nap', e: 1, cat: 'Rest', t: 'If you nap, keep it to 20 minutes', why: 'Long daytime naps can make it harder to sleep at night.', src: ['healthGovSleep'] },
  { id: 'walk', e: 2, cat: 'Move', t: 'A 20 to 30 minute walk or game', why: 'Being active can reduce anxiety and stress and help you sleep better.', src: ['nhsActive'] },
  { id: 'friend', e: 2, cat: 'Connect', t: 'Meet or call a friend', why: 'Good relationships build belonging and self-worth.', src: ['nhs5steps'] },
  { id: 'learn', e: 2, cat: 'Mind', t: 'Learn or try something new for 15 minutes', why: 'Learning new skills is linked to self-esteem and a sense of purpose.', src: ['nhs5steps'] },
  { id: 'caffeine', e: 2, cat: 'Wind-down', t: 'Last coffee 9 hours before bed', why: 'A review of 24 studies found later coffee cuts into sleep.', src: ['caffeine'] },
  { id: 'worry', e: 2, cat: 'Mind', t: '10 minutes of worry time, then close the notebook', why: 'Postponing worry to a set time reduced daily worry in trials.', src: ['worryPost'] },
  { id: 'wake', e: 2, cat: 'Light', t: 'Same wake-up time as yesterday', why: 'A fixed wake time is a core part of CBT-I for insomnia.', src: ['cbti'] },
]

/** The three sprouts from this room's card, one for each amount of energy. The one you pick stands up. */
function Sprout({ n, on }: { n: number; on: boolean }) {
  const h = [13, 22, 32][n]
  return (
    <svg viewBox="0 0 44 48" className="h-12 w-11 shrink-0" aria-hidden="true" fill="currentColor">
      <path d="M8 45 q14 -5 28 0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" opacity=".45" />
      <motion.g initial={false} animate={{ scale: on ? 1 : 0.82, opacity: on ? 1 : 0.6 }} transition={{ type: 'spring', stiffness: 160, damping: 11 }} style={{ transformBox: 'view-box', transformOrigin: '22px 44px' }}>
        <path d={`M22 44 V${44 - h}`} stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
        {Array.from({ length: n + 1 }, (_, i) => { const y = 44 - (h * (i + 1)) / (n + 1.35), s = 1 - i * 0.14; return <path key={i} d={`M22 ${y} q${-9 * s} -1 ${-12 * s} ${-8 * s} q${10 * s} -1 ${12 * s} ${8 * s}Z M22 ${y} q${9 * s} -1 ${12 * s} ${-8 * s} q${-10 * s} -1 ${-12 * s} ${8 * s}Z`} /> })}
        {n === 2 && <circle cx="22" cy={44 - h - 2} r="4.6" />}
      </motion.g>
    </svg>
  )
}

function Dial({ e, set }: { e: Energy; set: (e: Energy) => void }) {
  // the sun stands as high as you do today: just over the hill, half way, or right up. It overshoots a little and settles
  const [sx, sy] = ([[58, 118], [92, 74], [140, 48]] as const)[e]
  return (
    <div className="flex flex-col items-center gap-6 sm:flex-row sm:gap-9">
      <svg viewBox="0 0 280 210" className="block w-full max-w-[19rem] shrink-0 rounded-t-full sm:w-64" aria-hidden="true">
        <motion.rect className={`en-sky en-sky${e}`} width="280" height="210" initial={false} animate={{ fill: ['#c98a6b', '#efc39a', '#d9e6dc'][e] }} transition={{ duration: 1.4 }} />
        <path className="en-stars" d="M36 84h.01M68 46h.01M104 26h.01M122 76h.01M176 28h.01M198 62h.01M226 40h.01M246 92h.01M178 98h.01" fill="none" stroke="#f4e3b4" strokeWidth="3" strokeLinecap="round" />
        <path className="en-arc" d="M44 150A98 98 0 0 1 236 150" fill="none" stroke="#1d2320" strokeOpacity=".32" strokeWidth="2" strokeDasharray="1 8" strokeLinecap="round" />
        <motion.g initial={false} animate={{ x: sx, y: sy }} transition={{ type: 'spring', stiffness: 60, damping: 9 }}><motion.circle className="en-halo" r="40" fill="#fbe6c2" initial={false} animate={{ opacity: [0.2, 0.35, 0.5][e], scale: [0.8, 1, 1.2][e] }} transition={{ duration: 1.2 }} /><circle r="21" fill={['#d9743f', '#e8955a', '#f2b04e'][e]} className="en-sun" />
          {/* at night the sun is a moon, and it fills with your energy */}
          <g className="en-moon">
            <mask id="en-phase" maskUnits="userSpaceOnUse" x="-24" y="-24" width="48" height="48"><circle r="21" fill="#fff" /><motion.circle cy="-4" r="19" fill="#000" initial={false} animate={{ cx: [9, 19, 46][e] }} transition={{ duration: 1.2, ease: EXHALE }} /></mask>
            <circle r="21" fill="#2f4246" /><g mask="url(#en-phase)"><circle r="21" fill="#f4ecd6" /><path d="M-13 5a3.500 3.500 0 1 0 7 0a3.500 3.500 0 1 0 -7 0M-4 13a2.200 2.200 0 1 0 4.400 0a2.200 2.200 0 1 0 -4.400 0M3 -6a4.500 4.500 0 1 0 9 0a4.500 4.500 0 1 0 -9 0" fill="#dccfae" /></g>
          </g>
        </motion.g>
        <path className="en-far" d="M0 138C44 112 96 130 142 134S232 110 280 124V210H0Z" fill="#8fae9c" /><path className="en-mid" d="M0 164C60 146 122 166 176 160S244 148 280 154V210H0Z" fill="#5f8a78" />
        {[0, 1, 2].map((k) => <motion.g key={k} initial={false} animate={{ scale: k <= e ? 1 : 0.35, opacity: k <= e ? 1 : 0.45 }} transition={{ type: 'spring', stiffness: 120, damping: 10, delay: k * 0.08 }} style={{ transformBox: 'fill-box', transformOrigin: '50% 100%' }}><path className="en-stem" d={`M${104 + k * 38} 178V${156 - k * 9}`} stroke="#26493f" strokeWidth="3.4" strokeLinecap="round" /><path className="en-leaf" d={`M${104 + k * 38} ${164 - k * 8}q-4 -12 -17 -12q2 12 17 12zM${104 + k * 38} ${160 - k * 9}q4 -12 17 -12q-2 12 -17 12z`} fill="#26493f" /></motion.g>)}
        <path className="en-near" d="M0 184C70 170 140 188 200 180S262 174 280 178V210H0Z" fill="#2f5d50" />
      </svg>
      <div className="grid w-full gap-2">
        {LEVELS.map((l, k) => (
          <button key={l.t} onClick={() => { set(k as Energy); buzz('snap') }} aria-pressed={e === k}
            className={`tap relative overflow-hidden rounded-2xl border px-5 py-3 text-start transition-colors duration-500 ${e === k ? 'border-transparent' : 'border-line bg-surface'}`} style={e === k ? { color: (l as { ink?: string }).ink ?? '#fff' } : undefined}>
            {e === k && <motion.span layoutId="lvl" className="absolute inset-0" style={{ background: l.c }} transition={LIQUID} />}
            <span className="relative flex items-center justify-between gap-3">
              <span><span className="block font-semibold">{l.t}</span><span className="block text-[0.9rem] opacity-80">{l.s}</span></span>
              <Sprout n={k} on={e === k} />
            </span>
          </button>
        ))}
      </div>
    </div>
  )
}

/* The plant keeps growing with every small thing, all the way to the end of the list:
   1 to 5   the stem rises and a leaf opens each time
   6        a bud forms at the top
   7        the bud opens into a flower
   8 to 12  a small blossom opens at the tip of each leaf
   13       a butterfly arrives
   14 on    fireflies gather, one more for each thing */
const LEAVES = [[80, 128, -1], [80, 108, 1], [80, 88, -1], [80, 70, 1], [80, 54, -1]] as const
const FLIES = [[34, 60], [128, 44], [44, 26], [120, 96], [26, 104]] as const
function Plant({ n }: { n: number }) {
  const g = Math.min(n, 6)
  const pop = { type: 'spring', stiffness: 110, damping: 11 } as const
  return (
    <svg viewBox="-20 -8 200 218" className="block w-full max-w-[14rem] shrink-0" role="img" aria-label={`${n} small things done today`}>
      {/* the window it stands in: the morning outside gets a little brighter with every small thing */}
      <clipPath id="pl-w"><path d="M-6 188V84a86 86 0 0 1 172 0V188Z" /></clipPath>
      <g clipPath="url(#pl-w)"><motion.rect x="-6" y="-4" width="172" height="194" initial={false} animate={{ fill: ['#e4d3b8', '#ecd2ae', '#f2d5a8', '#f8dcae'][Math.min(3, Math.ceil(n / 2))] }} transition={{ duration: 1.4 }} />
        <motion.g initial={false} animate={{ y: 64 - Math.min(n, 6) * 9 }} transition={{ duration: 1.6, ease: EXHALE }}><circle cx="122" cy="52" r="25" fill="#fff6e4" opacity=".5" /><circle cx="122" cy="52" r="14" fill="#f2b04e" opacity=".85" /></motion.g>
        <path d="M-6 132C30 112 70 128 104 122S150 112 166 116V190H-6Z" fill="#a9c1ae" /><path d="M-6 158C40 144 86 158 126 150L166 146V190H-6Z" fill="#7fa08d" /></g>
      <path d="M-18 188H178V198Q178 204 172 204H-12Q-18 204 -18 198Z" fill="#b98a55" />
      <path d="M42 158 h76 l-10 32 h-56z" fill="#c9714a" /><path d="M42 158h76l-2 7H44z" fill="#a9532f" />
      <rect x="35" y="149" width="90" height="12" rx="4" fill="#d9855a" />
      {/* the whole plant sways a little once it is in flower */}
      <motion.g animate={n >= 7 ? { rotate: [-1.5, 1.5, -1.5] } : { rotate: 0 }} transition={{ duration: 6, repeat: n >= 7 ? Infinity : 0, ease: 'easeInOut' }}
        style={{ originX: '80px', originY: '150px', transformBox: 'view-box' }}>
        <motion.path d="M80 150 C 80 120 82 90 80 40" stroke="#2f5d50" strokeWidth="4" fill="none" strokeLinecap="round"
          animate={{ pathLength: 0.15 + g * 0.14 }} transition={{ duration: 1.2, ease: EXHALE }} />
        {LEAVES.map(([x, y, s], k) => (
          <g key={k}>
            <motion.path d={`M${x} ${y} q ${s * 26} -6 ${s * 30} -24 q ${s * -22} 0 ${s * -30} 24z`} fill="#2f5d50"
              initial={false} animate={{ scale: k < g ? 1 : 0, opacity: k < g ? 1 : 0 }} style={{ originX: s < 0 ? 1 : 0, originY: 1 }} transition={pop} />
            {/* a small blossom at the leaf's tip */}
            <motion.g initial={false} animate={{ scale: n >= 8 + k ? 1 : 0, opacity: n >= 8 + k ? 1 : 0 }} transition={pop}
              style={{ originX: `${x + s * 30}px`, originY: `${y - 24}px`, transformBox: 'view-box' }}>
              {[0, 72, 144, 216, 288].map((r) => <ellipse key={r} cx={x + s * 30} cy={y - 28} rx="2.6" ry="4" fill="#f2a7a0" transform={`rotate(${r} ${x + s * 30} ${y - 24})`} />)}
              <circle cx={x + s * 30} cy={y - 24} r="2.2" fill="var(--glow)" />
            </motion.g>
          </g>
        ))}
        {/* the bud, then the flower opening round it */}
        <motion.g initial={false} animate={{ rotate: n >= 7 ? 0 : -40, scale: n >= 7 ? 1 : 0 }} transition={{ type: 'spring', stiffness: 70, damping: 10 }}
          style={{ originX: '80px', originY: '36px', transformBox: 'view-box' }}>
          {Array.from({ length: 8 }, (_, k) => <ellipse key={k} cx="80" cy="22" rx="5.5" ry="10" fill={k % 2 ? '#f6c56b' : '#f0a94a'} transform={`rotate(${k * 45} 80 36)`} />)}
        </motion.g>
        <motion.circle cx="80" cy="36" r="9" fill="var(--glow)" initial={false} animate={{ scale: g >= 6 ? 1 : 0 }} transition={{ type: 'spring', stiffness: 80 }} />
        <motion.circle cx="80" cy="36" r="4" fill="#c98b6b" initial={false} animate={{ scale: n >= 7 ? 1 : 0 }} transition={pop} />
      </motion.g>
      {/* a butterfly comes to visit */}
      <AnimatePresence>
        {n >= 13 && (
          <motion.g key="fly" initial={{ x: 60, y: -40, opacity: 0 }} animate={{ x: 0, y: [0, -4, 0], opacity: 1 }} exit={{ x: 60, y: -40, opacity: 0 }}
            transition={{ x: { duration: 1.4, ease: EXHALE }, opacity: { duration: 0.6 }, y: { duration: 2.4, repeat: Infinity, ease: 'easeInOut' } }}>
            {[-1, 1].map((s) => (
              <motion.g key={s} animate={{ scaleX: [1, 0.35, 1] }} transition={{ duration: 0.5, repeat: Infinity, ease: 'easeInOut' }} style={{ originX: '122px', originY: '62px', transformBox: 'view-box' }}>
                <ellipse cx={122 + s * 8} cy="56" rx="8" ry="9.5" fill="#e9b48c" />
                <ellipse cx={122 + s * 6} cy="69" rx="5.5" ry="6" fill="#d49a4a" />
              </motion.g>
            ))}
            <rect x="120.8" y="50" width="2.4" height="24" rx="1.2" fill="var(--ink)" />
          </motion.g>
        )}
      </AnimatePresence>
      {/* fireflies, one more for each thing after that */}
      {FLIES.map(([x, y], k) => n >= 14 + k && (
        <motion.circle key={k} cx={x} cy={y} r="2.6" fill="var(--glow)" initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: [1, 1.5, 1], opacity: [0.5, 1, 0.5], y: [0, -6, 0] }} transition={{ duration: 2.6 + k * 0.4, repeat: Infinity, ease: 'easeInOut', delay: k * 0.3 }}
          style={{ filter: 'drop-shadow(0 0 4px var(--glow))' }} />
      ))}
    </svg>
  )
}

/* made once: these sections take nothing from the page, so a tap or a scroll further up need not redraw them */
const REST = <><IfThen /><ValuesCompass /><Journal /><SayAloud /><WellnessPlan /></>

export default function Lifestyle() {
  useHashSpot()
  const today = new Date().toDateString()
  const [e, setE] = useState<Energy>(() => local.get('energy', 1))
  const [done, setDone] = useState<string[]>(() => { const d = local.get<{ day: string; ids: string[] }>('shifts', { day: '', ids: [] }); return d.day === today ? d.ids : [] })
  const [pick, setPick] = useState<string | null>(null)
  const list = useMemo(() => HABITS.filter((h) => h.e <= e).sort((a, b) => b.e - a.e), [e])
  const setEnergy = (x: Energy) => { setE(x); local.set('energy', x) }
  const [hist, setHist] = useState<Record<string, number>>(() => local.get('shift-history', {}))
  const toggle = (id: string) => {
    const n = done.includes(id) ? done.filter((x) => x !== id) : [...done, id]
    setDone(n); local.set('shifts', { day: today, ids: n })
    const h = { ...hist, [today]: n.length }; setHist(h); local.set('shift-history', h)
    // which shifts, not just how many, so the mirror can notice what tends to help (kept on this device, about four months)
    const d = new Date(), dk = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
    const log = { ...local.get<Record<string, string[]>>('shift-log', {}), [dk]: n }
    local.set('shift-log', Object.fromEntries(Object.entries(log).sort().slice(-120)))
    if (n.length > done.length) markShowedUp('habit')
  }
  const week = Array.from({ length: 7 }, (_, k) => { const d = new Date(); d.setDate(d.getDate() - (6 - k)); const key = d.toDateString(); return { key, label: d.toLocaleDateString('en', { weekday: 'short' })[0], n: key === today ? done.length : hist[key] ?? 0 } })
  const shuffle = () => { const pool = list.filter((h) => !done.includes(h.id)); setPick(pool.length ? pool[Math.floor(Math.random() * pool.length)].id : null) }
  const picked = HABITS.find((h) => h.id === pick)

  return (
    <>
      <RoomHero n="04" label="Daily Shifts" art="lifestyle" bg="#c9d3c6" fg="#1d2320" title="Small things, on hard days too"
        purpose="Habits sorted by how much energy you really have. No pressure to be productive. Something small still counts." />
      <Jump className="pt-8" items={[['shifts', 'Small things'], ['ift-h', 'Make a plan'], ['values-h', 'What matters to you'], ['journal-h', 'Daily check-in'], ['say-h', 'Say it out loud'], ['wp-h', 'Staying well']]} />
      <section className="mx-auto grid max-w-[84rem] grid-cols-[minmax(0,1fr)] gap-10 px-5 py-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.8fr)] lg:items-center">
        <div><p className="label mb-5">how much energy do you have right now?</p><Dial e={e} set={setEnergy} /></div>
        <div className="card flex flex-col items-center gap-6 p-6 text-center sm:flex-row sm:text-start">
          <Plant n={done.length} />
          <div>
            <p className="label">today</p>
            <p className="serif mt-2 text-[2.4rem] leading-none">{done.length} <span className="text-[1.2rem]">{done.length === 1 ? 'small thing' : 'small things'}</span></p>
            <div className="mt-4 flex items-end justify-center gap-2 sm:justify-start" aria-label="Last 7 days">
              {week.map((w, k) => (
                <div key={w.key} className="flex flex-col items-center gap-1">
                  <motion.span className="block w-5 rounded-full bg-accent" initial={{ height: 4 }} animate={{ height: 4 + Math.min(w.n, 8) * 5, opacity: w.n ? 1 : 0.25 }} transition={{ delay: k * 0.05, duration: 0.8, ease: EXHALE }} />
                  <span className={`font-mono text-[0.65rem] ${w.key === today ? 'text-ink' : 'text-muted'}`}>{w.label}</span>
                </div>
              ))}
            </div>
            {showedUpDays() > 0 && <p className="mt-3 inline-flex items-center gap-2 rounded-full bg-accent/10 px-3 py-1 font-mono text-[0.75rem] text-accent"><motion.span className="size-1.5 rounded-full bg-accent" animate={{ scale: [1, 1.6, 1] }} transition={{ duration: 2.5, repeat: Infinity }} />you’ve shown up on {showedUpDays()} day{showedUpDays() === 1 ? '' : 's'}</p>}
            <p className="mt-2 text-[0.95rem] text-muted">{done.length === 0 ? 'Tick anything you manage. Your plant grows with you.' : done.length < 4 ? 'That counts. Really.' : 'Look at that. Be proud of today.'}</p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[84rem] px-5">
        <div className="relative flex flex-wrap items-center justify-between gap-4 overflow-hidden rounded-[2rem] bg-[#2f5d50] p-6 pb-20 text-[#f3ecdf] sm:p-8 sm:pb-16">
          {/* the sun comes up over the hill when something has been picked */}
          <svg viewBox="0 0 900 150" preserveAspectRatio="xMidYMax slice" aria-hidden="true" className="absolute inset-x-0 bottom-0 h-32 w-full sm:h-full">
            <motion.g initial={false} animate={{ y: picked ? 0 : 58 }} transition={{ duration: 1.4, ease: EXHALE }}><circle cx="610" cy="74" r="56" fill="#f2b47e" opacity=".18" /><circle cx="610" cy="74" r="33" fill="#f2b47e" /></motion.g>
            <path d="M0 104 C130 66 270 84 420 100 S740 66 900 88 V150 H0Z" fill="#3f6f60" />
            {[452, 486, 520].map((x, i) => <g key={x} transform={`translate(${x} ${102 - i})`}><motion.g initial={false} animate={{ scale: picked ? 1 : 0.55 }} transition={{ type: 'spring', stiffness: 120, damping: 10, delay: i * 0.12 }} style={{ transformBox: 'fill-box', transformOrigin: '50% 100%' }}><path d={`M0 4V${-16 - i * 5}`} stroke="#c9d3c6" strokeWidth="2.6" strokeLinecap="round" /><path d={`M0 ${-10 - i * 4} c-3 -10 -12 -12 -16 -11 c1 8 8 13 16 11z M0 ${-14 - i * 4} c3 -10 12 -12 16 -11 c-1 8 -8 13 -16 11z`} fill="#c9d3c6" /></motion.g></g>)}
            <path d="M0 128 C160 108 330 126 500 120 S780 108 900 118 V150 H0Z" fill="#26493f" />
          </svg>
          <div className="relative min-h-[4.5rem]">
            <p className="font-mono text-[0.72rem] tracking-[0.16em] uppercase opacity-80">can’t choose? let us pick one</p>
            <AnimatePresence mode="wait">
              <motion.p key={pick ?? 'none'} initial={{ opacity: 0, rotateX: 90 }} animate={{ opacity: 1, rotateX: 0 }} exit={{ opacity: 0, rotateX: -90 }} transition={{ duration: 0.5, ease: EXHALE }}
                className="serif mt-2 text-[1.8rem] sm:text-[2.2rem]">{picked ? picked.t : 'One tiny thing, coming up.'}</motion.p>
            </AnimatePresence>
          </div>
          <div className="relative flex gap-2">
            <button onClick={shuffle} className="btn bg-[#f3ecdf] text-[#1d2320]"><Shuffle size={17} />Pick for me</button>
            {picked && <button onClick={() => { toggle(picked.id); setPick(null) }} className="btn border border-[#f3ecdf]/50 bg-[#2f5d50] text-[#f3ecdf]">Done ✓</button>}
          </div>
        </div>
      </section>

      <section id="shifts" className="mx-auto max-w-[84rem] px-5 py-12">
        <LayoutGroup>
          <motion.ul layout className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <AnimatePresence>
              {list.map((h) => {
                const d = done.includes(h.id)
                return (
                  <motion.li key={h.id} layout initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} transition={{ duration: 0.5, ease: EXHALE }}>
                    <div data-cursor={d ? "undo" : "done"} className={`tilt card group relative flex h-full w-full flex-col overflow-hidden transition-colors duration-500 ${d ? 'border-accent' : 'hover:border-ink/30'}`}>
                      <motion.span className="pointer-events-none absolute inset-0 origin-bottom" style={{ background: `color-mix(in oklab, ${GROUND[h.cat]} 24%, transparent)` }} animate={{ scaleY: d ? 1 : 0 }} transition={{ duration: 0.7, ease: EXHALE }} />
                      {/* the card's own button; the source links sit beside it, since a link inside a button is not allowed */}
                      <button onClick={() => toggle(h.id)} aria-pressed={d} className="relative flex w-full flex-1 items-start gap-4 p-4 pb-0 text-start sm:p-5 sm:pb-0">
                        <HabitArt id={h.id} cat={h.cat} on={d} />
                        <span className="min-w-0 flex-1">
                          <span className="flex items-center justify-between gap-2"><span className="label">{h.cat} · {LEVELS[h.e].t.split(' ')[0].toLowerCase()}</span>
                            <motion.span animate={{ scale: d ? 1 : 0.8, rotate: d ? 0 : -90 }} className={`grid h-7 w-7 shrink-0 place-items-center rounded-full border ${d ? 'border-accent bg-accent text-on-accent' : 'border-line'}`}>{d ? '✓' : ''}</motion.span></span>
                          <span className={`serif mt-1 block text-[1.3rem] leading-[1.15] ${d ? 'line-through decoration-accent/60' : ''}`}>{h.t}</span>
                          <span className="mt-1.5 block text-[0.9rem] leading-snug text-muted">{h.why}</span>
                        </span>
                      </button>
                      <SourceTag ids={h.src} className="relative ms-[6.5rem] me-4 mt-1 mb-3.5 sm:ms-[6.75rem] sm:mb-4" />
                    </div>
                  </motion.li>
                )
              })}
            </AnimatePresence>
          </motion.ul>
        </LayoutGroup>
        <Reveal className="mt-10 max-w-[60ch] text-[0.95rem] text-muted">
          Ticks reset each day and stay on this device. These are gentle supports, not a cure. If you’ve been struggling for weeks, talking to a doctor or counsellor is a strong next step.
        </Reveal>
      </section>
      {REST}
      <NextRoom from="/lifestyle" />
    </>
  )
}
