import { Jump } from '../components/Jump'
import { Ico } from '../components/Ico'
import { BadgeIcon } from '../components/practice/BadgeIcon'
import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from 'motion/react'
import { Lock, Moon, RefreshCw, Shuffle, Wind, NotebookPen, BedDouble, Check } from 'lucide-react'
import { LandFoot } from '../components/LandFoot'
import { PageHeader } from '../components/PageHeader'
import { Reveal, EXHALE } from '../utils/motion'
import { Flame, tierOf } from '../components/practice/Flame'
import { usePractice } from '../components/practice/usePractice'
import { useHelp } from '../components/HelpContext'
import {
  BADGES, CAP, KINDS, GROUPS, REST_PER_WEEK, boardReady, joinBoard, leaveBoard, loadBoard, myBoard, newNickname,
  onPracticeChange, type Group, type Row, type Summary,
} from '../services/practice'
import { local } from '../services/store'
import { GardenCard } from '../components/garden/GardenCard'
import { MoreToExplore } from '../components/mirror/MoreToExplore'

const SOFT = [0.22, 0.9, 0.24, 1] as const
const DAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S']
const WEEKDAY_SR = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

/** A number that counts up to its value when it first appears. */
function CountUp({ to, ms = 900 }: { to: number; ms?: number }) {
  const reduce = useReducedMotion()
  const [n, setN] = useState(reduce ? to : 0)
  useEffect(() => {
    if (reduce) { setN(to); return }
    let raf = 0; const t0 = performance.now(), from = n
    const step = (t: number) => { const k = Math.min(1, (t - t0) / ms); setN(Math.round(from + (to - from) * (1 - Math.pow(1 - k, 3)))); if (k < 1) raf = requestAnimationFrame(step) }
    raf = requestAnimationFrame(step); return () => cancelAnimationFrame(raf)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [to])
  return <>{n}</>
}

export default function Progress() {
  const s = usePractice()
  return (
    <div className="zone min-h-full">
      <PageHeader art="progress" label="Your progress" title="Keep your flame lit"
        purpose="Every small practice counts. Keep a streak going, collect badges, and see how your week compares, under a nickname, if you like." />
      <Jump className="pb-8" items={[['garden-h', 'Your garden'], ['today-h', 'Today'], ['board-h', 'This week’s board'], ['badges-h', 'Badges']]} />
      <div className="mx-auto max-w-[84rem] space-y-6 px-5 pb-24">
        <Hero s={s} />
        <GardenCard s={s} />
        <MoreToExplore />
        <div className="grid gap-6 lg:grid-cols-2">
          <Today s={s} />
          <Board s={s} />
        </div>
        <Badges s={s} />
        <Reveal><p className="mx-auto max-w-[60ch] pt-4 text-center text-[0.95rem] text-muted">
          Missed a day? That is what rest days are for, and if a streak does end, your points and badges stay.
          This is here to make small steps feel good, never to make you feel behind.
        </p></Reveal>
      </div>
    </div>
  )
}

/* ── the flame ─────────────────────────────────────────── */
function Hero({ s }: { s: Summary }) {
  const reduce = useReducedMotion()
  const late = new Date().getHours() >= 20
  const line = s.litToday ? 'Today’s flame is lit. See you tomorrow.'
    : s.streak > 0 ? (late ? 'Still time tonight. One small thing keeps it going.' : 'Do one small thing today to keep it going.')
    : 'Do one small thing to light your first flame.'
  const tierName = ['Unlit', 'Warm', 'Bright', 'Blazing'][tierOf(s.streak)]
  return (
    <Reveal>
      <section className="card relative overflow-hidden p-6 sm:p-10" aria-labelledby="flame-h">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_80%_at_20%_40%,rgba(247,170,80,0.18),transparent)]" aria-hidden />
        <div className="relative grid items-center gap-8 sm:grid-cols-[auto_1fr]">
          <div className="flex items-center gap-6">
            <motion.div initial={{ opacity: 0, transform: reduce ? 'scale(1) translateY(0px)' : 'scale(0.6) translateY(20px)' }} animate={{ opacity: 1, transform: 'scale(1) translateY(0px)' }}
              transition={{ duration: 0.9, ease: SOFT }}>
              <Flame size={110} streak={s.streak} lit={s.litToday} embers pending />
            </motion.div>
            <div>
              <p id="flame-h" className="serif text-[4.5rem] leading-none sm:text-[5.5rem]"><CountUp to={s.streak} /></p>
              <p className="label mt-1">{`day streak · ${tierName}`}</p>
            </div>
          </div>
          <div>
            <p className="serif text-[1.5rem] leading-snug sm:text-[1.8rem]">{line}</p>
            <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3 text-[0.92rem]">
              <span className="flex items-center gap-2" title="Rest days bridge a missed day on their own">
                {Array.from({ length: REST_PER_WEEK }, (_, i) => (
                  <motion.span key={i} initial={{ opacity: 0, transform: 'scale(0.5)' }} animate={{ opacity: 1, transform: 'scale(1)' }} transition={{ delay: 0.4 + i * 0.12 }}
                    className={`grid size-8 place-items-center rounded-full border ${i < s.restLeft ? 'border-accent/40 bg-accent/10 text-accent' : 'border-line text-muted/50'}`}>
                    <Moon size={15} aria-hidden />
                  </motion.span>
                ))}
                <span className="text-muted">{`${s.restLeft} rest ${s.restLeft === 1 ? 'day' : 'days'} left this week`}</span>
              </span>
              <span className="text-muted">{`Best ${s.best} · ${s.total.toLocaleString('en')} points`}</span>
            </div>
          </div>
        </div>

        {/* the week, Monday to Sunday */}
        <ol className="relative mt-8 grid grid-cols-7 gap-1.5 sm:gap-3" aria-label="This week">
          {s.week.map((d, i) => (
            <motion.li key={i} initial={{ opacity: 0, transform: reduce ? 'none' : 'translateY(10px)' }} animate={{ opacity: 1, transform: 'none' }}
              transition={{ delay: 0.25 + i * 0.06, duration: 0.5, ease: EXHALE }}
              className={`flex flex-col items-center gap-1.5 rounded-2xl py-3 ${d.state === 'lit' ? 'bg-[#f7aa50]/15' : d.state === 'today' ? 'border border-dashed border-accent/50' : ''}`}>
              <span className="grid h-9 place-items-center">
                {d.state === 'lit' ? <Flame size={22} streak={Math.max(1, s.streak)} lit={false} />
                  : d.state === 'rest' ? <Moon size={18} className="text-accent" aria-hidden />
                  : d.state === 'today' ? <span className="flame-pending size-3 rounded-full bg-accent/60" />
                  : <span className={`size-2 rounded-full ${d.state === 'missed' ? 'bg-ink/25' : 'bg-line'}`} />}
              </span>
              <span className={`font-mono text-[0.7rem] ${d.state === 'today' || (d.state === 'lit' && i === (new Date().getDay() + 6) % 7) ? 'text-accent' : 'text-muted'}`}>{DAYS[i]}</span>
              <span className="sr-only">{`${WEEKDAY_SR[d.day.getDay()]}, ${d.state === 'lit' ? 'practised' : d.state === 'rest' ? 'rest day' : d.state === 'today' ? 'today, not yet' : d.state === 'missed' ? 'missed' : 'not yet'}`}</span>
            </motion.li>
          ))}
        </ol>
      </section>
    </Reveal>
  )
}

/* ── today's points and quick ways to earn ─────────────── */
const Lotus = ({ size }: { size?: number | string }) => <Ico n="lotus" size={size} />
const WAYS: { g: Group; icon: typeof Wind | typeof Lotus; t: string; to?: string; reset?: boolean }[] = [
  { g: 'calm', icon: Wind, t: 'Breathe for a minute', reset: true },
  { g: 'mood', icon: NotebookPen, t: 'Write in your journal', to: '/lifestyle' },
  { g: 'rest', icon: BedDouble, t: 'Log last night’s sleep', to: '/lifestyle' },
  { g: 'learn', icon: Lotus, t: 'Try a toolkit exercise', to: '/toolkit' },
]
function Today({ s }: { s: Summary }) {
  const { reset } = useHelp()
  const pct = s.todayPoints / CAP
  const doneGroups = new Set(s.todayKinds.map((k) => KINDS[k].group))
  const R = 46, C = 2 * Math.PI * R
  return (
    <Reveal>
      <section className="card h-full p-6 sm:p-8" aria-labelledby="today-h">
        <div className="flex items-center gap-5">
          <span className="relative grid size-28 shrink-0 place-items-center">
            <svg viewBox="0 0 100 100" className="absolute inset-0 -rotate-90" aria-hidden>
              <circle cx="50" cy="50" r={R} fill="none" stroke="var(--line)" strokeWidth="7" />
              <motion.circle cx="50" cy="50" r={R} fill="none" stroke="#f0a04b" strokeWidth="7" strokeLinecap="round"
                strokeDasharray={C} initial={{ strokeDashoffset: C }} animate={{ strokeDashoffset: C * (1 - pct) }} transition={{ duration: 1.2, ease: EXHALE }} />
            </svg>
            <span className="text-center leading-none"><span className="serif block text-[2.1rem]"><CountUp to={s.todayPoints} /></span><span className="font-mono text-[0.7rem] text-muted">of {CAP}</span></span>
          </span>
          <div>
            <h2 id="today-h" className="serif text-[1.7rem] leading-tight">Today</h2>
            <p className="mt-1 text-[0.95rem] text-muted">{`Each kind of practice earns 10 points once a day, up to ${CAP}.`}</p>
          </div>
        </div>
        {s.todayKinds.length > 0 && (
          <ul className="mt-5 flex flex-wrap gap-2">
            {s.todayKinds.map((k, i) => (
              <motion.li key={k} initial={{ opacity: 0, transform: 'scale(0.8)' }} animate={{ opacity: 1, transform: 'scale(1)' }} transition={{ delay: 0.1 + i * 0.05 }}
                className="inline-flex items-center gap-1.5 rounded-full bg-accent/10 px-3 py-1.5 text-[0.85rem] text-accent"><Check size={14} aria-hidden />{KINDS[k].label}</motion.li>
            ))}
          </ul>
        )}
        <h3 className="label mt-7">Quick ways to earn</h3>
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">
          {WAYS.map((w) => {
            const done = doneGroups.has(w.g)
            const inner = (
              <>
                <span className={`grid size-10 shrink-0 place-items-center rounded-full ${done ? 'bg-accent text-on-accent' : 'bg-ink/5 text-ink'}`}>{done ? <Check size={18} /> : <w.icon size={18} />}</span>
                <span className="min-w-0"><span className="block text-[0.95rem] leading-snug">{w.t}</span><span className="block text-[0.78rem] text-muted">{GROUPS[w.g]}</span></span>
              </>
            )
            const cls = `flex min-h-[3.75rem] w-full items-center gap-3 rounded-2xl border px-3 py-2 text-start no-underline transition-colors ${done ? 'border-accent/30 bg-accent/5' : 'border-line hover:border-ink/30'}`
            return <li key={w.t}>{w.reset ? <button type="button" onClick={reset} className={cls}>{inner}</button> : <Link to={w.to!} className={cls}>{inner}</Link>}</li>
          })}
        </ul>
      </section>
    </Reveal>
  )
}

/* ── badges ────────────────────────────────────────────── */
/** A small sun, struck in brass once it is earned. Until then it is paper, with a ring that fills as you get closer. */
function Medal({ part, label, children }: { part: number; label?: string; children: ReactNode }) {
  return (
    <span className="bdg-medal" role={label ? 'img' : undefined} aria-label={label}>
      <svg viewBox="0 0 100 100" aria-hidden="true" className="absolute inset-0">
        <g className="bdg-rays">{Array.from({ length: 16 }, (_, k) => <path key={k} d="M46 13L50 2L54 13Z" transform={`rotate(${k * 22.5} 50 50)`} />)}</g>
        <circle className="bdg-face" cx="50" cy="50" r="36" /><circle className="bdg-rim" cx="50" cy="50" r="30" fill="none" strokeWidth="1.6" strokeDasharray="1 5" strokeLinecap="round" />
        {part > 0 && <motion.circle cx="50" cy="50" r="42" fill="none" stroke="#e8955a" strokeWidth="5" strokeLinecap="round" transform="rotate(-90 50 50)" initial={{ pathLength: 0 }} whileInView={{ pathLength: part }} viewport={{ once: true }} transition={{ duration: 1.2, ease: EXHALE, delay: 0.2 }} />}
      </svg>
      <span className="relative">{children}</span>
    </span>
  )
}

function Badges({ s }: { s: Summary }) {
  const have = new Set(s.badges)
  return (
    <Reveal>
      <section className="card p-6 sm:p-8" aria-labelledby="badges-h">
        <div className="flex items-baseline justify-between gap-4">
          <h2 id="badges-h" className="serif text-[1.7rem]">Badges</h2>
          <span className="font-mono text-[0.8rem] text-muted">{`${have.size} of ${BADGES.length}`}</span>
        </div>
        <ul className="mt-6 grid grid-cols-2 gap-x-3 gap-y-7 sm:grid-cols-3 lg:grid-cols-5">
          {BADGES.map((b, i) => {
            const got = have.has(b.id)
            const goal = !got && b.goal ? b.goal(s) : null
            return (
              <motion.li key={b.id} initial={{ opacity: 0, transform: 'translateY(12px) scale(0.96)' }} whileInView={{ opacity: 1, transform: 'translateY(0px) scale(1)' }} viewport={{ once: true }}
                transition={{ delay: (i % 5) * 0.06, duration: 0.5, ease: EXHALE }} className="bdg" data-got={got || undefined}>
                <span className="bdg-sill">
                  <Medal part={goal ? goal[0] / goal[1] : 0} label={goal ? `${goal[0]} of ${goal[1]}` : undefined}><BadgeIcon id={b.id} size={26} /></Medal>
                  {!got && <span className="absolute top-1 end-1 grid size-6 place-items-center rounded-full border border-line bg-surface text-muted"><Lock size={11} /></span>}
                </span>
                <span className="serif mt-3 text-[1.08rem] leading-tight">{b.name}</span>
                <span className="mt-1 text-[0.82rem] leading-snug text-muted">{b.line}</span>
              </motion.li>
            )
          })}
        </ul>
      </section>
    </Reveal>
  )
}

/* ── the weekly board ──────────────────────────────────── */
const SAMPLE = ['Steady Heron', 'Warm Ember', 'Quiet River', 'Gentle Willow', 'Kind Sparrow', 'Brave Kite', 'Soft Meadow', 'Clear Comet']
function sampleBoard(s: Summary, nick: string): Row[] {
  const daysSoFar = (new Date().getDay() + 6) % 7 + 1
  const me = { nickname: nick, days: s.week.filter((d) => d.state === 'lit').length, points: s.week.reduce((n, d) => n + (d.state === 'lit' ? 30 : 0), 0) }
  const rows = SAMPLE.map((n, i) => ({ nickname: n, days: Math.max(0, daysSoFar - Math.floor(i / 2)), points: Math.max(10, 50 * daysSoFar - i * 23) }))
  return [...rows, { ...me, points: me.points || (s.todayPoints) }]
    .filter((r) => r.days > 0 || r.nickname === nick)
    .sort((a, b) => b.days - a.days || b.points - a.points)
    .map((r, i, a) => ({ ...r, rank: i > 0 && a[i - 1].days === r.days && a[i - 1].points === r.points ? i : i + 1, me: r.nickname === nick }))
}

/** A lantern on the hill for everyone who has practised this week. */
const BoardLand = () => (
  <LandFoot far="#3f6f60" mid="#356253" near="#1f3f35" className="-z-10 h-28 sm:h-32">
              {[[486, 118, 0], [560, 92, 1], [640, 104, 2], [712, 74, 3]].map(([x, y, k]) => <g key={x}><path d={`M${x} ${y + 24}V${178 - k * 3}`} stroke="#1b352d" strokeWidth="4" /><circle className="cl-glow" cx={x} cy={y} r="26" fill="#f7c873" opacity=".28" /><path d={`M${x - 12} ${y - 10}H${x + 12}L${x + 9} ${y + 16}H${x - 9}Z`} fill="#f7c873" /><path d={`M${x - 14} ${y - 11}H${x + 14}L${x} ${y - 24}Z`} fill="#d98a4a" /></g>)}
            </LandFoot>
)

function Board({ s }: { s: Summary }) {
  const reduce = useReducedMotion()
  const preview = !boardReady && (import.meta.env.DEV || import.meta.env.VITE_ROUTER === 'memory')
  const [joined, setJoined] = useState(myBoard)
  const [nick, setNick] = useState(() => local.get<string | null>('board-nick-draft', null) ?? newNickname())
  const [spin, setSpin] = useState(0)
  const [rows, setRows] = useState<Row[] | null>(null)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState<string | null>(null)

  useEffect(() => onPracticeChange(() => setJoined(myBoard())), [])
  useEffect(() => {
    if (!joined || !boardReady) return
    let live = true
    const load = () => loadBoard().then((r) => { if (live && r) setRows(r) })
    load(); const t = setInterval(load, 60000); const off = onPracticeChange(load)
    return () => { live = false; clearInterval(t); off() }
  }, [joined])
  const shown = useMemo(() => (preview ? sampleBoard(s, joined?.nick ?? nick) : rows), [preview, s, rows, joined, nick])

  const daysLeft = 7 - ((new Date().getDay() + 6) % 7) - 1
  const join = async () => {
    if (preview) { local.set('board', { nick }); setJoined({ nick }); return }
    setBusy(true); setErr(null); const e = await joinBoard(nick); setBusy(false)
    if (e) setErr(e); else setJoined({ nick })
  }
  const shuffle = () => { setSpin((x) => x + 1); const n = newNickname(); setNick(n); local.set('board-nick-draft', n) }

  return (
    <Reveal>
      <section className="card h-full p-6 sm:p-8" aria-labelledby="board-h">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h2 id="board-h" className="serif text-[1.7rem]">This week’s board</h2>
          <span className="font-mono text-[0.75rem] text-muted">{daysLeft === 0 ? 'resets tonight' : `resets in ${daysLeft} day${daysLeft === 1 ? '' : 's'}`}</span>
        </div>
        <p className="mt-1 text-[0.92rem] text-muted">Ranked by days practised this week, then points. Steady beats a lot at once.</p>
        {preview && <p className="mt-3 rounded-xl bg-ink/5 px-3 py-2 text-[0.8rem] text-muted">Preview with sample names. The real board fills in once Serene is online.</p>}

        {!boardReady && !preview ? (
          <div className="relative isolate mt-6 overflow-hidden rounded-[1.5rem] bg-[#2f5d50] p-6 pb-32 text-[#f3ecdf] sm:pb-36">
            <BoardLand />
            <p className="max-w-[32ch] text-[1.08rem]">The board opens once Serene is online. Your streak and badges already work.</p>
          </div>
        ) : !joined ? (
          <div className="relative isolate mt-6 overflow-hidden rounded-[1.5rem] bg-[#2f5d50] p-6 pb-32 text-center text-[#f3ecdf] sm:pb-36">
            <BoardLand />
            <p className="font-mono text-[0.72rem] tracking-[0.14em] uppercase opacity-85">Your nickname</p>
            <div className="mt-2 flex items-center justify-center gap-2">
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span key={nick} className="serif text-[1.8rem]"
                  initial={{ opacity: 0, transform: reduce ? 'none' : 'translateY(14px)' }} animate={{ opacity: 1, transform: 'none' }} exit={{ opacity: 0, transform: reduce ? 'none' : 'translateY(-14px)' }}
                  transition={{ duration: 0.35, ease: SOFT }}>{nick}</motion.span>
              </AnimatePresence>
              <motion.button type="button" onClick={shuffle} aria-label="Another nickname" className="tap grid size-10 place-items-center rounded-full border border-[#f3ecdf]/50"
                animate={{ rotate: spin * 180 }} transition={{ duration: 0.5, ease: SOFT }}><Shuffle size={16} /></motion.button>
            </div>
            <p className="mx-auto mt-3 max-w-[40ch] text-[0.92rem] opacity-90">Only this nickname, your days and points are shared. Never what you did, wrote or felt. Leave any time.</p>
            <button type="button" onClick={join} disabled={busy} className="btn mt-4 bg-[#f3ecdf] text-[#1d2320]">{busy ? 'Joining…' : 'Join this week'}</button>
            {err && <p className="mt-2 text-[0.9rem] font-semibold text-[#ffd9c2]">{err}</p>}
          </div>
        ) : (
          <>
            {!shown ? (
              <p className="mt-6 flex items-center gap-2 text-muted"><RefreshCw size={15} className="animate-spin" /> Loading the board…</p>
            ) : shown.length === 0 ? (
              <p className="mt-6 text-muted">Nobody has practised yet this week. Be the first.</p>
            ) : (
              <LayoutGroup>
                <ol className="mt-5 space-y-1.5">
                  {shown.map((r, i) => (
                    <motion.li key={r.nickname + r.rank} layout initial={{ opacity: 0, transform: reduce ? 'none' : 'translateX(-14px)' }} animate={{ opacity: 1, transform: 'none' }}
                      transition={{ delay: Math.min(i, 10) * 0.05, duration: 0.45, ease: EXHALE }}
                      className={`flex items-center gap-3 rounded-2xl px-3 py-2.5 ${r.me ? 'bg-accent text-on-accent shadow-[0_10px_30px_-14px_rgba(47,93,80,0.8)]' : i % 2 ? '' : 'bg-ink/[0.03]'}`}>
                      <span className={`grid size-8 shrink-0 place-items-center rounded-full font-mono text-[0.85rem] ${r.rank === 1 ? 'bg-[#f0b43c] text-[#3a2a06]' : r.rank === 2 ? 'bg-[#c9ccd1] text-[#2a2d31]' : r.rank === 3 ? 'bg-[#d79a6a] text-[#3a2210]' : r.me ? 'bg-white/15' : 'text-muted'}`}>{r.rank}</span>
                      <span className="min-w-0 flex-1 truncate">{r.nickname}{r.me && <span className="ml-2 font-mono text-[0.7rem] opacity-80">you</span>}</span>
                      <span className="font-mono text-[0.78rem] opacity-80 sm:hidden" aria-hidden>{r.days}/7</span>
                      <span className="hidden gap-[3px] sm:flex" aria-label={`${r.days} of 7 days`}>
                        {Array.from({ length: 7 }, (_, d) => <span key={d} className={`h-3.5 w-1.5 rounded-full ${d < r.days ? (r.me ? 'bg-white' : 'bg-[#f0a04b]') : r.me ? 'bg-white/25' : 'bg-line'}`} />)}
                      </span>
                      <span className="w-12 text-right font-mono text-[0.8rem] opacity-80">{r.points}</span>
                    </motion.li>
                  ))}
                </ol>
              </LayoutGroup>
            )}
            <button type="button" onClick={() => { void leaveBoard(); setJoined(null); setRows(null) }} className="label mt-5 underline-offset-4 hover:underline">Leave the board</button>
          </>
        )}
      </section>
    </Reveal>
  )
}
