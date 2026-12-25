import { Link } from 'react-router-dom'
import { smooth } from '../ExampleWeek'
import { LandFoot } from '../../components/LandFoot'
import { BuddyFace } from '../../components/chat/Face'
import { useMemo, useState } from 'react'
import { AnimatePresence, useReducedMotion } from 'motion/react'
import { motion } from '../../utils/loop'
import { Bell, BellOff, Check, Lock } from 'lucide-react'
import { SourceTag } from '../../components/SourceTag'
import { local } from '../../services/store'
import { REMINDER, scheduleDaily, markShowedUp } from '../../services/care'
import { buzz, isNative } from '../../native'
import { EXHALE, LIQUID, PHONE } from '../../utils/motion'

/* A six-week sleep course built from the parts of CBT-I that are safe to do alone.
   Sleep restriction is left out on purpose: it works, but it should be guided by a clinician. */
const WEEKS = [
  { t: 'Get to know your sleep', do: ['Fill in the sleep diary below each morning. It takes thirty seconds.', 'Don’t try to change anything yet. Just notice.', 'Look for patterns: late caffeine, late screens, worry at night.'] },
  { t: 'Bed is for sleep', do: ['Use your bed only for sleep, not for scrolling, studying or worrying.', 'If you’ve been awake for what feels like 20 minutes, get up and do something calm in dim light. Come back when sleepy.', 'Get up at the same time every day, even after a bad night.'] },
  { t: 'A wind-down routine', do: ['Pick a time 45 to 60 minutes before bed to start slowing down.', 'Same few steps each night: dim lights, wash, something calm.', 'Set a wind-down reminder below so you don’t have to remember.'] },
  { t: 'Worry earlier', do: ['Use the worry jar in the Calm Toolkit in the early evening.', 'Write tomorrow’s to-do list before winding down, so your mind can let go of it.', 'If worries come in bed, tell yourself: “That’s for worry time.”'] },
  { t: 'Light, caffeine, timing', do: ['Get daylight within an hour of waking, even ten minutes by a window.', 'No caffeine (tea, coffee, cola, energy drinks) after about 2 pm.', 'Keep naps to 20 minutes or less, and earlier in the day.'] },
  { t: 'Kinder thoughts about sleep', do: ['Notice thoughts like “I’ll fail tomorrow if I don’t sleep.” Use the thought check on them.', 'One bad night is uncomfortable, not dangerous. You have coped before.', 'Look back at your diary: what changed over six weeks? Keep what helped.'] },
]
const today = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
const mins = (t: string) => { const [h, m] = t.split(':').map(Number); return h * 60 + m }

const NIGHT0 = { bed: '23:30', wake: '07:00', latency: 20, wakes: 1, q: 3 }

const GO: (string[] | null)[] = [['sleep-diary', 'Go to the diary'], null, ['sleep-winddown', 'Set my reminder'], ['/toolkit', 'Open the Calm Toolkit'], null, ['sleep-nights', 'See my nights']]



function Moon({ phase, size = 46 }: any) {
  let id = `moon${Math.round(phase * 100)}`
  return (
    <svg width={size} height={size} viewBox="-20 -20 40 40" aria-hidden="true">
      <defs>
        <clipPath id={id}>
          <circle r="17" />
        </clipPath>
      </defs>
      <circle r="17" fill="#f3e2c4" />
      <circle r="18" cx={phase * 36} fill="#17302a" clipPath={`url(#${id})`} />
      <circle r="17" fill="none" stroke="#f3e2c4" strokeOpacity=".45" />
    </svg>
  )
}

export function SleepCourse() {
  let reduce = useReducedMotion(),
    [c, setC] = useState(() => local.get<any>('sleep-course', null)),
    d = c?.done ?? [],
    nx = [0, 1, 2, 3, 4, 5].find((e) => !d.includes(e)) ?? 6,
    [open, setOpen] = useState(() => Math.min(5, nx)),
    save = (n: any) => {
      setC(n), local.set('sleep-course', n)
    },
    base = () => c ?? { start: Date.now(), done: [] },
    isOpen = (e: any) => e === 0 || d.includes(e) || d.includes(e - 1),
    markWeek = (i: any) => {
      let done = base(),
        i_2 = done.tried ?? done.done
      save({ ...done, done: [...new Set([...done.done, i])], tried: [...new Set([...i_2, i])] }),
        buzz('done'),
        i_2.includes(i) || markShowedUp('sleep-week'),
        setOpen(Math.min(5, i + 1))
    },
    undo = (e: any) => {
      save({ ...c, tried: c.tried ?? c.done, done: d.filter((t: any) => t !== e) }), buzz('snap')
    },
    ticks = c?.tick?.[open] ?? [],
    tick = (e: any) => {
      let n = base()
      save({ ...n, tick: { ...n.tick, [open]: ticks.includes(e) ? ticks.filter((t: any) => t !== e) : [...ticks, e] } }), buzz('tick')
    },
    jump = (t: any) => document.getElementById(t)?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }),
    rise = PHONE ? 54 : 100,
    dy = (e: any) => rise * (1 - Math.sin(((e / 5) * Math.PI) / 2)),
    pts = WEEKS.map((_, t) => [50 + t * 100, dy(t) + 31] as [number, number]),
    onKey = (e: any) => {
      let t = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
      if (!t) return
      e.preventDefault(), document.documentElement.dir === 'rtl' && (t = -t)
      let n = (open + t + 6) % 6
      setOpen(n), e.currentTarget.children[n]?.focus()
    }
  return (
    <section className="zone py-16" aria-labelledby="course-h">
      <div className="mx-auto max-w-[84rem] px-5">
        <p className="label">six-week sleep course</p>
        <h2 id="course-h" className="mt-3 text-[2.4rem] sm:text-[3.2rem]">
          {'Sleep better, '}
          <span className="ital text-accent">one week at a time</span>
        </h2>
        <p className="mt-3 max-w-[60ch] text-muted">
          {'Based on CBT-I, the treatment sleep experts recommend first for long-term insomnia, before sleeping pills. One small change each week. '}
          <SourceTag ids={['cbti', 'aasmDcbti']} />
        </p>
        <div className="card mt-8 overflow-hidden">
          <div className="relative overflow-hidden" style={{ background: '#1c3a33', color: '#f3ecdf' }}>
            <svg viewBox="0 0 1440 160" preserveAspectRatio="xMidYMax slice" aria-hidden="true" className="absolute inset-x-0 bottom-0 h-28 w-full">
              <path d="M0 84 C220 52 420 72 640 88 S1120 54 1440 78 V160 H0Z" fill="#244a41" />
              <path d="M0 114 C260 92 520 112 760 108 S1220 92 1440 106 V160 H0Z" fill="#2f5d50" />
              <path d="M0 140 C240 128 480 146 720 138 S1200 130 1440 140 V160 H0Z" fill="#4e7565" />
            </svg>
            <div className="relative flex flex-wrap items-baseline justify-between gap-2 p-5 sm:p-8">
              <p className="serif text-[1.6rem] leading-tight">{nx === 6 ? 'All six weeks done. Keep what helped.' : 'The moon fills as you go.'}</p>
              <p className="font-mono text-[0.8rem]">
                {d.length}
                {' of 6 weeks done'}
              </p>
            </div>
            <div className="relative" style={{ margin: '0 clamp(.5rem, 3vw, 2.5rem)', paddingBottom: 76 }}>
              <svg
                viewBox={`0 0 600 ${rise + 62}`}
                preserveAspectRatio="none"
                aria-hidden="true"
                className="absolute inset-x-0 top-0 w-full rtl:-scale-x-100"
                style={{ height: rise + 62 }}
              >
                <path
                  d={smooth(pts)}
                  fill="none"
                  stroke="#f3ecdf"
                  strokeOpacity=".4"
                  strokeWidth="2"
                  strokeDasharray="2 7"
                  strokeLinecap="round"
                  vectorEffect="non-scaling-stroke"
                />
                {nx > 0 && (
                  <path d={smooth(pts.slice(0, Math.min(6, nx + 1)))} fill="none" stroke="#f2b47e" strokeWidth="3" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
                )}
              </svg>
              <div className="relative grid" style={{ gridTemplateColumns: 'repeat(6, minmax(0, 1fr))', alignItems: 'start' }} role="tablist" aria-label="Weeks" onKeyDown={onKey}>
                {WEEKS.map((e, t) => {
                  let n = isOpen(t),
                    i = d.includes(t)
                  return (
                    <button
                      key={e.t}
                      type="button"
                      role="tab"
                      id={`sl-tab-${t}`}
                      aria-controls="sl-panel"
                      aria-selected={open === t}
                      tabIndex={open === t ? 0 : -1}
                      onClick={() => {
                        setOpen(t), buzz('snap')
                      }}
                      className="flex flex-col items-center gap-1.5 py-2"
                      style={{ marginTop: dy(t) }}
                    >
                      <span className="relative block rounded-full" style={{ background: '#1c3a33' }}>
                        <span className="block transition-opacity duration-500" style={{ opacity: n || open === t ? 1 : 0.55 }}>
                          <Moon phase={(t + 1) / 6} />
                        </span>
                        {open === t && (
                          <motion.span layoutId="week-pill" className="absolute rounded-full" style={{ inset: -4, border: '2.5px solid #f2b47e' }} transition={LIQUID} />
                        )}
                        {i && (
                          <span className="absolute -right-1 -bottom-1 grid size-5 place-items-center rounded-full" style={{ background: '#f2b47e', color: '#24170a' }}>
                            <Check size={13} aria-hidden="true" />
                          </span>
                        )}
                      </span>
                      <span className={`inline-flex items-center gap-1 font-mono text-[0.7rem] whitespace-nowrap ${open === t ? 'font-semibold' : ''}`}>
                        <span>
                          {'week '}
                          {t + 1}
                        </span>
                        {!n && !PHONE && <Lock size={11} aria-hidden="true" />}
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>
          </div>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={open}
              id="sl-panel"
              role="tabpanel"
              aria-labelledby={`sl-tab-${open}`}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.4, ease: EXHALE }}
              className="grid gap-6 border-t border-line p-5 sm:p-8"
              style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 19rem), 1fr))' }}
            >
              <div>
                <p className="label">
                  {'week '}
                  {open + 1}
                </p>
                <h3 className="mt-2 text-[2.2rem]">{WEEKS[open].t}</h3>
                <p className="mt-3 text-muted">Tick what you have tried.</p>
                {GO[open] &&
                  (GO[open][0][0] === '/' ? (
                    <Link to={GO[open][0]} className="btn btn-ghost mt-4 no-underline">
                      {GO[open]![1]}
                    </Link>
                  ) : (
                    <button type="button" onClick={() => jump(GO[open]![0])} className="btn btn-ghost mt-4">
                      {GO[open]![1]}
                    </button>
                  ))}
              </div>
              <ul className="space-y-2.5">
                {WEEKS[open].do.map((d, k) => {
                  let n = ticks.includes(k)
                  return (
                    <li key={d}>
                      <button
                        type="button"
                        aria-pressed={n}
                        onClick={() => tick(k)}
                        className={`flex w-full items-start gap-3 rounded-2xl border bg-bg px-4 py-3 text-start transition-colors duration-300 hover:border-accent ${
                          n ? 'border-accent' : 'border-line'
                        }`}
                      >
                        <span
                          className={`mt-0.5 grid size-6 shrink-0 place-items-center rounded-full font-mono text-[0.75rem] transition-colors duration-300 ${
                            n ? 'bg-accent text-on-accent' : 'bg-accent/15 text-accent'
                          }`}
                        >
                          {n ? <Check size={14} aria-hidden="true" /> : k + 1}
                        </span>
                        <span>{d}</span>
                      </button>
                    </li>
                  )
                })}
              </ul>
              <div className="flex flex-wrap items-center gap-3" style={{ gridColumn: '1 / -1' }}>
                {c ? (
                  d.includes(open) ? (
                    <>
                      <span className="inline-flex items-center gap-2 font-semibold text-accent">
                        <Check size={16} />
                        Week done
                      </span>
                      <button type="button" onClick={() => undo(open)} className="btn btn-ghost">
                        Mark as not done
                      </button>
                    </>
                  ) : isOpen(open) ? (
                    <>
                      <button type="button" onClick={() => markWeek(open)} className="btn btn-accent">
                        I’ve tried this for a week
                      </button>
                      <span className="text-[0.88rem] text-muted">Take longer than a week if you need. There’s no rush.</span>
                    </>
                  ) : (
                    <span className="text-[0.95rem] text-muted">Read ahead if you like. This one opens when the week before is done.</span>
                  )
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      save(base()), setOpen(0), buzz('tick')
                    }}
                    className="btn btn-accent h-14 px-7"
                  >
                    Start week one
                  </button>
                )}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
        <p className="mt-5 max-w-[70ch] rounded-2xl border border-line p-4 text-[0.9rem] text-muted">
          <strong className="text-ink">A note from us.</strong>
          {
            ' Full CBT-I also uses “sleep restriction”, which is very effective but can make you sleepier at first, so it should be guided by a doctor or sleep specialist. If poor sleep has lasted three months or more, or you snore loudly, stop breathing at night or feel very sleepy in the day, please see a doctor.'
          }
        </p>
        <div className="mt-12 grid gap-6 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
          <SleepDiary />
        </div>
      </div>
    </section>
  )
}

function SleepDiary() {
  let [log, setLog] = useState(() => local.get<any>('sleep-diary', {})),
    td = today(),
    [sel, setSel] = useState(td),
    prev = log[sel],
    [n, setN] = useState(prev ?? NIGHT0),
    [saved, setSaved] = useState(false),
    [time, setTime] = useState(() => local.get('winddown-time', '22:30')),
    [remind, setRemind] = useState(() => local.get('winddown-on', false)),
    [note, setNote] = useState(''),
    save = () => {
      let x = { ...log, [sel]: n }
      setLog(x), local.set('sleep-diary', x), setSaved(true), buzz('done'), sel === td && markShowedUp('sleep-log'), setTimeout(() => setSaved(false), 2200)
    },
    pickN = (t: any) => {
      t !== sel && (setSel(t), setN(log[t] ?? NIGHT0), setSaved(false), buzz('snap'))
    },
    dropN = () => {
      let n = { ...log }
      delete n[sel], setLog(n), local.set('sleep-diary', n), setN(NIGHT0), setSaved(false), buzz('snap')
    },
    setReminder = async (on: any, at = time) => {
      if ((setRemind(on), local.set('winddown-on', on), local.set('winddown-time', at), !isNative)) {
        setNote(on ? 'Reminders work in the Serene app. On the web, set a phone alarm for this time.' : '')
        return
      }
      let r = await scheduleDaily(REMINDER.winddown, on ? at : null, 'Time to start winding down.')
      setNote(r === 'denied' ? 'Notifications are off for Serene in your phone’s settings.' : on ? `We’ll nudge you at ${at}.` : 'Reminder off.')
    },
    nights = useMemo(
      () =>
        Array.from({ length: 14 }, (_, k) => {
          let d = new Date()
          d.setDate(d.getDate() - (13 - k))
          let id = today(d)
          return { id, d, n: id === sel ? n : log[id] }
        }),
      [log, n, sel]
    ),
    W = PHONE ? 320 : 560,
    step = W / 14,
    y = (t: any) => {
      let m = mins(t) - 1200
      return m < 0 && (m += 1440), (Math.min(m, 960) / 960) * 220
    },
    asleep = (x: any) => {
      let d = mins(x.wake) - mins(x.bed)
      return d < 0 && (d += 1440), Math.max(0, d - x.latency - x.wakes * 10) / 60
    },
    logged = nights.filter((x) => log[x.id]),
    avg = logged.length ? (logged.reduce((a, x) => a + asleep(x.n), 0) / logged.length).toFixed(1) : '–',
    field = 'h-11 rounded-full border border-line bg-bg px-4 text-[16px]',
    ix = nights.findIndex((e) => e.id === sel),
    wk = logged.map((e) => mins(e.n.wake)),
    drift = wk.length > 2 ? Math.max(...wk) - Math.min(...wk) : null,
    stepN = (e: any, t: any, n: any) => (
      <button
        type="button"
        aria-label={t}
        disabled={!nights[ix + e]}
        onClick={() => nights[ix + e] && pickN(nights[ix + e].id)}
        className="tap grid size-11 shrink-0 place-items-center rounded-full text-accent disabled:opacity-40"
      >
        <svg
          viewBox="0 0 24 24"
          width="20"
          height="20"
          aria-hidden="true"
          className="rtl:rotate-180"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d={n} />
        </svg>
      </button>
    )
  return (
    <>
      <div id="sleep-diary" style={{ scrollMarginTop: 104 }} className="card p-5 sm:p-7">
        <h3 className="text-[1.7rem]">Sleep diary</h3>
        <p className="mt-1 text-muted">Fill it in each morning, from memory. Rough is fine.</p>
        <div className="mt-4 flex items-center justify-between gap-2 rounded-full border border-line bg-bg p-1">
          {stepN(-1, 'Previous night', 'm15 18-6-6 6-6')}
          <p className="text-center font-semibold" aria-live="polite">
            {sel === td || !nights[ix] ? (
              'Last night'
            ) : (
              <>
                <span>Morning of</span>{' '}
                <span>{nights[ix].d.toLocaleDateString(document.documentElement.lang === 'ur' ? 'ur-PK' : 'en-GB', { weekday: 'short', day: 'numeric', month: 'short' })}</span>
              </>
            )}
          </p>
          {stepN(1, 'Next night', 'm9 18 6-6-6-6')}
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3">
          <label className="block">
            <span className="label">went to bed</span>
            <input type="time" value={n.bed} onChange={(e) => setN({ ...n, bed: e.target.value })} className={`${field} mt-1 w-full`} />
          </label>
          <label className="block">
            <span className="label">got up</span>
            <input type="time" value={n.wake} onChange={(e) => setN({ ...n, wake: e.target.value })} className={`${field} mt-1 w-full`} />
          </label>
        </div>
        <label className="mt-4 block">
          <span className="label">
            {'took about '}
            {n.latency}
            {' min to fall asleep'}
          </span>
          <input
            type="range"
            min={0}
            max={120}
            step={5}
            value={n.latency}
            onChange={(e) => setN({ ...n, latency: +e.target.value })}
            className="mt-2 w-full accent-[var(--accent)]"
            data-noswipe
          />
        </label>
        <label className="mt-3 block">
          <span className="label">{`woke up ${n.wakes} time${n.wakes === 1 ? '' : 's'} in the night`}</span>
          <input
            type="range"
            min={0}
            max={8}
            value={n.wakes}
            onChange={(e) => setN({ ...n, wakes: +e.target.value })}
            className="mt-2 w-full accent-[var(--accent)]"
            data-noswipe
          />
        </label>
        <p className="label mt-4">how rested do you feel?</p>
        <div className="mt-2 flex gap-2">
          {[1, 2, 3, 4, 5].map((q) => (
            <motion.button
              key={q}
              type="button"
              whileTap={{ scale: 0.94 }}
              aria-pressed={n.q === q}
              onClick={() => setN({ ...n, q })}
              className={`tap flex flex-1 flex-col items-center gap-1 rounded-2xl border py-2 font-mono text-[0.8rem] transition-colors duration-300 ${
                n.q === q ? 'border-accent bg-accent text-on-accent' : 'border-line'
              }`}
            >
              <BuddyFace size={36} level={[9, 7, 5, 3, 1][q - 1]} still />
              <span>{q}</span>
            </motion.button>
          ))}
        </div>
        <p className="serif mt-5 text-[1.5rem]">
          <span>roughly</span> <span className="text-accent">{asleep(n).toFixed(1)}</span> <span>h asleep</span>
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button type="button" onClick={save} className="btn btn-accent">
            {sel === td ? (prev ? 'Update last night' : 'Save last night') : prev ? 'Update this night' : 'Save this night'}
          </button>
          {prev && (
            <button type="button" onClick={dropN} className="btn btn-ghost">
              Remove this night
            </button>
          )}
          <AnimatePresence>
            {saved && (
              <motion.span initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} className="serif ital text-accent">
                Saved.
              </motion.span>
            )}
          </AnimatePresence>
        </div>
        <div id="sleep-winddown" style={{ scrollMarginTop: 120 }} className="mt-6 border-t border-line pt-5">
          <p className="label">wind-down reminder</p>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <input
              type="time"
              value={time}
              onChange={(e) => {
                setTime(e.target.value), remind ? setReminder(true, e.target.value) : local.set('winddown-time', e.target.value)
              }}
              className={field}
              aria-label="Wind-down time"
            />
            <button type="button" onClick={() => setReminder(!remind)} className={`btn ${remind ? 'btn-accent' : 'btn-ghost'}`}>
              {remind ? (
                <>
                  <Bell size={16} />
                  On
                </>
              ) : (
                <>
                  <BellOff size={16} />
                  Remind me
                </>
              )}
            </button>
          </div>
          <AnimatePresence>
            {note && (
              <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="mt-2 text-[0.88rem] text-muted">
                {note}
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      </div>
      <div id="sleep-nights" style={{ scrollMarginTop: 104 }} className="card flex flex-col overflow-hidden">
        <div className="relative flex-1 overflow-hidden p-5 sm:p-7" style={{ background: '#1c3a33', color: '#f3ecdf' }}>
          <LandFoot far="#244a41" near="#2f5d50" className="h-28" />
          <div className="relative flex flex-wrap items-baseline justify-between gap-2">
            <p className="font-mono text-[0.72rem] tracking-[0.16em] uppercase">last 14 nights</p>
            <p className="font-mono text-[0.8rem]">
              {logged.length ? (
                <>
                  {logged.length}
                  {' logged · about '}
                  {avg}
                  {' h asleep a night'}
                </>
              ) : (
                'no nights logged yet · save last night to begin'
              )}
            </p>
          </div>
          <svg viewBox={`0 -10 ${W + 40} 256`} className="relative mt-4 w-full" role="img" aria-label="Sleep times over the last 14 nights">
            {ix >= 0 && <rect x={40 + ix * step + 1} y={-8} width={step - 2} height={254} rx="10" fill="#f2b47e" fillOpacity=".2" />}
            {['8pm', '12am', '4am', '8am', '12pm'].map((l, i) => (
              <g key={l}>
                <line x1="40" x2={W + 40} y1={(i / 4) * 220} y2={(i / 4) * 220} stroke="#f3ecdf" strokeOpacity=".28" strokeDasharray="3 5" />
                <text x="0" y={(i / 4) * 220 + 4} fontSize={PHONE ? 14 : 13} fill="#f3ecdf" fontFamily="JetBrains Mono Variable, monospace">
                  {l}
                </text>
              </g>
            ))}
            {!logged.length &&
              nights.map((x, i) => (
                <rect
                  key={`g${x.id}`}
                  aria-hidden="true"
                  x={40 + i * step + step / 2 - 9}
                  width="18"
                  rx="9"
                  y={41.8 + Math.sin(i * 1.7) * 5}
                  height={110 + Math.cos(i * 2.3) * 5}
                  fill="#f3e2c4"
                  opacity=".13"
                />
              ))}
            {nights.map(
              (x, i) =>
                x.n && (
                  <motion.rect
                    key={x.id}
                    x={40 + i * step + step / 2 - 9}
                    width="18"
                    rx="9"
                    fill="#f3e2c4"
                    opacity={log[x.id] ? 1 : 0.35}
                    initial={{ y: y(x.n.bed), height: 0 }}
                    animate={{ y: y(x.n.bed), height: Math.max(6, y(x.n.wake) - y(x.n.bed)) }}
                    transition={{ duration: 0.9, ease: EXHALE, delay: i * 0.03 }}
                  />
                )
            )}
            {nights.map((x, i) => (
              <text
                key={`d${x.id}`}
                x={40 + i * step + step / 2}
                y={238}
                textAnchor="middle"
                fontSize={PHONE ? 14 : 13}
                fill="#f3ecdf"
                fontFamily="JetBrains Mono Variable, monospace"
              >
                {x.d.toLocaleDateString('en', { weekday: 'narrow' })}
              </text>
            ))}
            {nights.map((e, t) => (
              <rect key={`h${e.id}`} x={40 + t * step} y={-10} width={step} height={256} fill="transparent" className="cursor-pointer" onClick={() => pickN(e.id)} />
            ))}
          </svg>
        </div>
        <div className="p-5 sm:p-7">
          <p className="mb-2 font-semibold">Tap a night to fill it in or change it.</p>
          <p className="text-[0.88rem] text-muted">Steadier bars, starting and ending at similar times, usually mean steadier sleep. A regular wake-up time matters most.</p>
          {drift !== null && (
            <p className="mt-3 text-accent">
              <span>Your wake-up times are within</span> <span>{drift}</span> <span>minutes of each other.</span>
            </p>
          )}
        </div>
      </div>
    </>
  )
}
