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
type Course = { start: number; done: number[] }
type Night = { bed: string; wake: string; latency: number; wakes: number; q: number }
const today = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
const mins = (t: string) => { const [h, m] = t.split(':').map(Number); return h * 60 + m }

function Moon({ phase, size = 38 }: { phase: number; size?: number }) {
  // phase 0 (new) to 1 (full): a shadow slides off the lit disc across six weeks
  const id = `moon${Math.round(phase * 100)}`
  return (
    <svg width={size} height={size} viewBox="-20 -20 40 40" aria-hidden="true">
      <defs><clipPath id={id}><circle r="17" /></clipPath></defs>
      <circle r="17" fill="#f3e2c4" />
      <circle r="18" cx={phase * 36} fill="#1d2b45" clipPath={`url(#${id})`} />
      <circle r="17" fill="none" stroke="#1d2b45" strokeOpacity=".4" />
    </svg>
  )
}

export function SleepCourse() {
  const reduce = useReducedMotion()
  const [c, setC] = useState<Course | null>(() => local.get<Course | null>('sleep-course', null))
  const [open, setOpen] = useState(() => Math.min(5, c?.done.length ?? 0))
  const save = (n: Course) => { setC(n); local.set('sleep-course', n) }
  const markWeek = (i: number) => { if (!c) return; const done = [...new Set([...c.done, i])]; save({ ...c, done }); buzz('done'); markShowedUp('sleep-week'); setOpen(Math.min(5, i + 1)) }

  return (
    <section className="zone py-16" aria-labelledby="course-h">
      <div className="mx-auto max-w-[84rem] px-5">
        <p className="label">six-week sleep course</p>
        <h2 id="course-h" className="mt-3 text-[2.4rem] sm:text-[3.2rem]">Sleep better, <span className="ital text-accent">one week at a time</span></h2>
        <p className="mt-3 max-w-[60ch] text-muted">Based on CBT-I, the treatment sleep experts recommend first for long-term insomnia, before sleeping pills. One small change each week. <SourceTag ids={['cbti', 'aasmDcbti']} /></p>

        {!c ? (
          <button type="button" onClick={() => { save({ start: Date.now(), done: [] }); setOpen(0); buzz('tick') }} className="btn btn-accent mt-6 h-14 px-7">Start week one</button>
        ) : (
          <>
            <div className="mt-8 flex items-center gap-2 overflow-x-auto pb-2 [scrollbar-width:none]" role="tablist" aria-label="Weeks">
              {WEEKS.map((w, i) => {
                const unlocked = i <= c.done.length, done = c.done.includes(i)
                return (
                  <button key={w.t} type="button" role="tab" aria-selected={open === i} disabled={!unlocked} onClick={() => setOpen(i)}
                    className={`relative flex shrink-0 flex-col items-center gap-1 rounded-2xl px-3 py-2 transition-opacity duration-500 ${unlocked ? '' : 'opacity-40'}`}>
                    {open === i && <motion.span layoutId="week-pill" className="absolute inset-0 rounded-2xl border border-line bg-surface" transition={LIQUID} />}
                    <motion.span className="relative" animate={reduce ? {} : { rotate: done ? 0 : [0, -6, 0] }} transition={{ duration: 6, repeat: Infinity }}><Moon phase={(i + (done ? 1 : 0.5)) / 6} /></motion.span>
                    <span className="relative font-mono text-[0.7rem] text-muted">{done ? '✓ ' : !unlocked ? '' : ''}week {i + 1}</span>
                    {!unlocked && <Lock size={11} className="relative text-muted" />}
                  </button>
                )
              })}
            </div>
            <AnimatePresence mode="wait">
              <motion.div key={open} initial={{ opacity: 0, y: 14, filter: 'blur(6px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.55, ease: EXHALE }} className="card mt-4 p-5 sm:p-7">
                <p className="label">week {open + 1}</p>
                <h3 className="mt-1 text-[1.9rem]">{WEEKS[open].t}</h3>
                <ul className="mt-4 space-y-2.5">
                  {WEEKS[open].do.map((d, k) => (
                    <motion.li key={d} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 + k * 0.08 }} className="flex gap-3">
                      <span className="mt-1 grid size-6 shrink-0 place-items-center rounded-full bg-accent/15 font-mono text-[0.75rem] text-accent">{k + 1}</span><span>{d}</span>
                    </motion.li>
                  ))}
                </ul>
                <div className="mt-6 flex flex-wrap items-center gap-3">
                  {c.done.includes(open) ? <span className="inline-flex items-center gap-2 font-semibold text-accent"><Check size={16} />Week done</span>
                    : <button type="button" onClick={() => markWeek(open)} className="btn btn-accent">I’ve tried this for a week</button>}
                  <span className="text-[0.88rem] text-muted">Take longer than a week if you need. There’s no rush.</span>
                </div>
              </motion.div>
            </AnimatePresence>
          </>
        )}
        <p className="mt-5 max-w-[70ch] rounded-2xl border border-line p-4 text-[0.9rem] text-muted"><strong className="text-ink">A note from us.</strong> Full CBT-I also uses “sleep restriction”, which is very effective but can make you sleepier at first, so it should be guided by a doctor or sleep specialist. If poor sleep has lasted three months or more, or you snore loudly, stop breathing at night or feel very sleepy in the day, please see a doctor.</p>

        <div className="mt-12 grid gap-6 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
          <SleepDiary />
        </div>
      </div>
    </section>
  )
}

function SleepDiary() {
  const [log, setLog] = useState<Record<string, Night>>(() => local.get('sleep-diary', {}))
  const prev = log[today()]
  const [n, setN] = useState<Night>(prev ?? { bed: '23:30', wake: '07:00', latency: 20, wakes: 1, q: 3 })
  const [saved, setSaved] = useState(false)
  const [time, setTime] = useState(() => local.get<string>('winddown-time', '22:30'))
  const [remind, setRemind] = useState(() => local.get<boolean>('winddown-on', false))
  const [note, setNote] = useState('')
  const save = () => { const x = { ...log, [today()]: n }; setLog(x); local.set('sleep-diary', x); setSaved(true); buzz('done'); markShowedUp('sleep-log'); setTimeout(() => setSaved(false), 2200) }
  const setReminder = async (on: boolean, at = time) => {
    setRemind(on); local.set('winddown-on', on); local.set('winddown-time', at)
    if (!isNative) { setNote(on ? 'Reminders work in the Serene app. On the web, set a phone alarm for this time.' : ''); return }
    const r = await scheduleDaily(REMINDER.winddown, on ? at : null, 'Time to start winding down.')
    setNote(r === 'denied' ? 'Notifications are off for Serene in your phone’s settings.' : on ? `We’ll nudge you at ${at}.` : 'Reminder off.')
  }
  const nights = useMemo(() => Array.from({ length: 14 }, (_, k) => { const d = new Date(); d.setDate(d.getDate() - (13 - k)); const id = today(d); return { id, d, n: id === today() ? n : log[id] } }), [log, n])
  // chart: a window from 8 pm to noon, each night a bar from bedtime to waking
  const START = 20 * 60, SPAN = 16 * 60, H = 220, W = PHONE ? 320 : 560, step = W / 14
  const y = (t: string) => { let m = mins(t) - START; if (m < 0) m += 1440; return (Math.min(m, SPAN) / SPAN) * H }
  const asleep = (x: Night) => { let d = mins(x.wake) - mins(x.bed); if (d < 0) d += 1440; return Math.max(0, d - x.latency - x.wakes * 10) / 60 }
  const logged = nights.filter((x) => log[x.id])
  const avg = logged.length ? (logged.reduce((a, x) => a + asleep(x.n!), 0) / logged.length).toFixed(1) : '–'
  const field = 'h-11 rounded-full border border-line bg-bg px-4 text-[16px]'

  return (
    <>
      <div className="card p-5 sm:p-7">
        <h3 className="text-[1.7rem]">Sleep diary</h3>
        <p className="mt-1 text-muted">Fill it in each morning, from memory. Rough is fine.</p>
        <div className="mt-4 grid grid-cols-2 gap-3">
          <label className="block"><span className="label">went to bed</span><input type="time" value={n.bed} onChange={(e) => setN({ ...n, bed: e.target.value })} className={`${field} mt-1 w-full`} /></label>
          <label className="block"><span className="label">got up</span><input type="time" value={n.wake} onChange={(e) => setN({ ...n, wake: e.target.value })} className={`${field} mt-1 w-full`} /></label>
        </div>
        <label className="mt-4 block"><span className="label">took about {n.latency} min to fall asleep</span><input type="range" min={0} max={120} step={5} value={n.latency} onChange={(e) => setN({ ...n, latency: +e.target.value })} className="mt-2 w-full accent-[var(--accent)]" data-noswipe /></label>
        <label className="mt-3 block"><span className="label">{`woke up ${n.wakes} time${n.wakes === 1 ? '' : 's'} in the night`}</span><input type="range" min={0} max={8} value={n.wakes} onChange={(e) => setN({ ...n, wakes: +e.target.value })} className="mt-2 w-full accent-[var(--accent)]" data-noswipe /></label>
        <p className="label mt-4">how rested do you feel?</p>
        <div className="mt-2 flex gap-2">{[1, 2, 3, 4, 5].map((q) => (
          <motion.button key={q} type="button" whileTap={{ scale: 0.9 }} aria-pressed={n.q === q} onClick={() => setN({ ...n, q })} className={`tap size-11 rounded-full border ${n.q === q ? 'border-accent bg-accent text-on-accent' : 'border-line'}`}>{q}</motion.button>
        ))}</div>
        <div className="mt-5 flex items-center gap-3">
          <button type="button" onClick={save} className="btn btn-accent">{prev ? 'Update last night' : 'Save last night'}</button>
          <AnimatePresence>{saved && <motion.span initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} className="serif ital text-accent">Saved.</motion.span>}</AnimatePresence>
        </div>
        <div className="mt-6 border-t border-line pt-5">
          <p className="label">wind-down reminder</p>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <input type="time" value={time} onChange={(e) => { setTime(e.target.value); if (remind) setReminder(true, e.target.value); else local.set('winddown-time', e.target.value) }} className={field} aria-label="Wind-down time" />
            <button type="button" onClick={() => setReminder(!remind)} className={`btn ${remind ? 'btn-accent' : 'btn-ghost'}`}>{remind ? <><Bell size={16} />On</> : <><BellOff size={16} />Remind me</>}</button>
          </div>
          <AnimatePresence>{note && <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="mt-2 text-[0.88rem] text-muted">{note}</motion.p>}</AnimatePresence>
        </div>
      </div>
      <div className="card p-5 sm:p-7">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <p className="label">last 14 nights</p>
          <p className="font-mono text-[0.8rem] text-muted">{logged.length ? <>{logged.length} logged · about {avg} h asleep a night</> : 'no nights logged yet · save last night to begin'}</p>
        </div>
        <svg viewBox={`0 -10 ${W + 40} ${H + 36}`} className="mt-4 w-full" role="img" aria-label="Sleep times over the last 14 nights">
          <defs><linearGradient id="night" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#1d2b45" /><stop offset="1" stopColor="#6f8fae" /></linearGradient></defs>
          {['8pm', '12am', '4am', '8am', '12pm'].map((l, i) => (
            <g key={l}><line x1="40" x2={W + 40} y1={(i / 4) * H} y2={(i / 4) * H} stroke="var(--line)" strokeDasharray="3 5" /><text x="0" y={(i / 4) * H + 4} fontSize={PHONE ? 14 : 11} fill="var(--muted)" fontFamily="JetBrains Mono Variable, monospace">{l}</text></g>
          ))}
          {/* before the first night is saved: what a steady fortnight would look like, only as a shadow */}
          {!logged.length && nights.map((x, i) => <rect key={`g${x.id}`} aria-hidden="true" x={40 + i * step + step / 2 - 9} width="18" rx="9" y={H * 0.19 + Math.sin(i * 1.7) * 5} height={H * 0.5 + Math.cos(i * 2.3) * 5} fill="url(#night)" opacity=".13" />)}
          {nights.map((x, i) => x.n && (log[x.id] || x.id === today()) && (
            <motion.rect key={x.id} x={40 + i * step + step / 2 - 9} width="18" rx="9" fill="url(#night)" opacity={log[x.id] ? 1 : 0.35}
              initial={{ y: y(x.n.bed), height: 0 }} animate={{ y: y(x.n.bed), height: Math.max(6, y(x.n.wake) - y(x.n.bed)) }} transition={{ duration: 0.9, ease: EXHALE, delay: i * 0.03 }} />
          ))}
          {nights.map((x, i) => <text key={`d${x.id}`} x={40 + i * step + step / 2} y={H + 18} textAnchor="middle" fontSize={PHONE ? 14 : 11} fill="var(--muted)" fontFamily="JetBrains Mono Variable, monospace">{x.d.toLocaleDateString('en', { weekday: 'narrow' })}</text>)}
        </svg>
        <p className="mt-3 text-[0.88rem] text-muted">Steadier bars, starting and ending at similar times, usually mean steadier sleep. A regular wake-up time matters most.</p>
      </div>
    </>
  )
}
