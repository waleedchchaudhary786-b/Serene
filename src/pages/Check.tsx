import { useState, type CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowLeft, Copy, Check as Tick, RotateCcw } from 'lucide-react'
import { PageHeader } from '../components/PageHeader'
import { SourceTag } from '../components/SourceTag'
import { CheckArt } from '../sections/CheckArt'
import { NextRoom } from '../components/NextRoom'
import { CrisisCard } from '../components/CrisisCard'
import { LivelyFace } from '../components/chat/LivelyFace'
import type { Expression } from '../services/buddyMood'
import { useBuddyName } from '../services/buddyName'
import { EXHALE } from '../utils/motion'
import { buzz } from '../native'

/* A private check-in using the two questionnaires doctors use most for low mood (PHQ-9) and worry (GAD-7).
   Both have Urdu versions validated in Pakistan. Nothing is saved or sent anywhere: the answers live only on this page.
   It is a starting point for a conversation, never a diagnosis. Any answer above "not at all" on the PHQ-9 question
   about being better off dead or hurting yourself shows crisis support straight away, whatever the total. */
const OPTIONS = ['Not at all', 'Several days', 'More than half the days', 'Nearly every day']
const TESTS = {
  mood: {
    name: 'Mood check', tool: 'PHQ-9', src: ['phq9', 'phq9Urdu'], blurb: 'Nine questions about low mood over the last two weeks.',
    qs: [
      'Little interest or pleasure in doing things',
      'Feeling down, depressed or hopeless',
      'Trouble falling or staying asleep, or sleeping too much',
      'Feeling tired or having little energy',
      'Poor appetite or overeating',
      'Feeling bad about yourself, or that you are a failure or have let yourself or your family down',
      'Trouble concentrating on things, such as reading or watching something',
      'Moving or speaking so slowly that other people could have noticed, or the opposite, being so fidgety or restless that you move around a lot more than usual',
      'Thoughts that you would be better off dead, or of hurting yourself in some way',
    ],
    bands: [
      { max: 4, t: 'Few signs of low mood', line: 'Your answers show few signs of low mood right now. Keep doing what helps, and check in again if things change.' },
      { max: 9, t: 'Some signs of low mood', line: 'Your answers show some signs of low mood. Small daily steps often help, and it is worth keeping an eye on how the next two weeks go.' },
      { max: 14, t: 'A fair amount of low mood', line: 'Your answers suggest low mood is getting in the way. Talking to a counsellor, doctor or helpline would be a good next step.' },
      { max: 19, t: 'A lot of low mood', line: 'Your answers suggest low mood is weighing on you heavily. Please talk to a doctor or counsellor soon. You deserve real support with this.' },
      { max: 27, t: 'Very heavy low mood', line: 'Your answers suggest you are carrying a great deal. Please reach out to a doctor, counsellor or helpline this week, or today if you can.' },
    ],
  },
  worry: {
    name: 'Worry check', tool: 'GAD-7', src: ['gad7', 'gad7Urdu'], blurb: 'Seven questions about worry and nerves over the last two weeks.',
    qs: [
      'Feeling nervous, anxious or on edge',
      'Not being able to stop or control worrying',
      'Worrying too much about different things',
      'Trouble relaxing',
      'Being so restless that it is hard to sit still',
      'Becoming easily annoyed or irritable',
      'Feeling afraid, as if something awful might happen',
    ],
    bands: [
      { max: 4, t: 'Few signs of anxiety', line: 'Your answers show few signs of anxiety right now. The calm toolkit is there whenever you want it.' },
      { max: 9, t: 'Some signs of anxiety', line: 'Your answers show some signs of anxiety. Breathing, grounding and a worry slot can take the edge off.' },
      { max: 14, t: 'A fair amount of anxiety', line: 'Your answers suggest worry is getting in the way. Talking to a counsellor, doctor or helpline would be a good next step.' },
      { max: 21, t: 'A lot of anxiety', line: 'Your answers suggest anxiety is weighing on you heavily. Please talk to a doctor or counsellor soon. It is very treatable.' },
    ],
  },
} as const
type Test = keyof typeof TESTS
const LOOK: Record<Test, [string, string]> = { mood: ['#3f5870', '#eef3f7'], worry: ['#7a3f3a', '#fbeadf'] }

export default function Check() {
  const [test, setTest] = useState<Test | null>(null)
  const [i, setI] = useState(0)
  const [ans, setAns] = useState<number[]>([])
  const [copied, setCopied] = useState(false)
  const who = useBuddyName()
  const T = test ? TESTS[test] : null
  const done = !!T && ans.length === T.qs.length
  const total = ans.reduce((a, b) => a + b, 0)
  const band = T && done ? T.bands.find((b) => total <= b.max)! : null
  const risk = test === 'mood' && (ans[8] ?? 0) > 0
  const heavy = !!T && done && (total >= 10 || risk)

  const pick = (v: number) => {
    const next = [...ans.slice(0, i), v]
    setAns(next); buzz('tick')
    if (test === 'mood' && i === 8 && v > 0) { setI(i + 1); return }
    setTimeout(() => setI((x) => x + 1), 260)
  }
  const reset = (t: Test | null = null) => { setTest(t); setI(0); setAns([]); setCopied(false) }
  // the face listens while you answer, and meets the result with care, never with a cheer
  const face: Expression = !T ? 'curious' : !done ? (ans[i - 1] ?? 0) >= 2 ? 'caring' : 'listening' : heavy ? 'caring' : 'calm'
  const summary = T && band ? `${T.name} (${T.tool}) on ${new Date().toLocaleDateString()}: ${total} out of ${T.qs.length * 3}, ${band.t}.${risk ? ' I answered that I have had thoughts of being better off dead or hurting myself.' : ''} I would like to talk about this.` : ''

  return (
    <div className="zone min-h-full">
      <PageHeader art="check" label="A private check-in" title="How have the last two weeks been?"
        purpose="Two short questionnaires doctors use for low mood and worry. Your answers stay on this page and are never saved or sent. It is a starting point, not a diagnosis." />
      <div className="mx-auto max-w-[84rem] space-y-10 px-5 pb-20">
        <div className="card relative overflow-hidden p-5 sm:p-8">
          <div className="grid gap-8 lg:grid-cols-[auto_1fr] lg:items-start">
            <div className="flex items-center gap-4 lg:flex-col lg:items-center">
              <LivelyFace size={150} force={face} still />
              <p className="hand max-w-[14rem] text-center text-[1.3rem] text-muted">
                {!T ? `${who.name} here. Pick one, there are no wrong answers.` : !done ? 'Take your time. Go with your first answer.' : heavy ? 'Thank you for being honest. Let’s find you some support.' : 'Thank you for checking in with yourself.'}
              </p>
            </div>

            <AnimatePresence mode="wait">
              {!T && (
                <motion.div key="pick" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.45, ease: EXHALE }} className="grid gap-4 sm:grid-cols-2">
                  {(Object.keys(TESTS) as Test[]).map((k) => (
                    <button key={k} type="button" onClick={() => reset(k)} className="dg-card ck-card group text-start" style={{ '--g': LOOK[k][0], '--gf': LOOK[k][1], background: LOOK[k][0], color: LOOK[k][1] } as CSSProperties}>
                      <svg aria-hidden="true" viewBox="0 0 400 160" preserveAspectRatio="none" className="dg-land"><path className="dg-back" d="M0 62C70 30 150 56 226 46S346 22 400 40V160H0Z" /><path className="dg-front" d="M0 104C90 78 190 116 280 98S370 90 400 96V160H0Z" /></svg>
                      <span className="dg-win"><CheckArt id={k} /></span>
                      <span className="min-w-0">
                        <span className="block font-mono text-[0.68rem] tracking-[0.12em] uppercase opacity-85">{TESTS[k].tool} · {TESTS[k].qs.length} questions · about 2 minutes</span>
                        <span className="serif mt-2 block text-[1.7rem] leading-none sm:text-[1.9rem]">{TESTS[k].name}</span>
                        <span className="mt-2 block text-[0.97rem] leading-snug opacity-90">{TESTS[k].blurb}</span>
                        <span className="mt-3 inline-flex items-center gap-2 font-semibold">Start <span className="transition-transform duration-500 group-hover:translate-x-1">→</span></span>
                      </span>
                    </button>
                  ))}
                  <p className="text-[0.92rem] text-muted sm:col-span-2">
                    Both questionnaires are used worldwide, and both have Urdu versions tested with patients in Pakistan. <SourceTag ids={['phq9', 'gad7', 'phq9Urdu', 'gad7Urdu']} />
                    {' '}Depression symptoms are common among Pakistani students: a 2025 review of 35 studies found about half reported them. <SourceTag ids={['pkStudents']} />
                  </p>
                </motion.div>
              )}

              {T && !done && (
                <motion.div key={`q${i}`} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.4, ease: EXHALE }}>
                  <div className="flex items-center justify-between gap-4">
                    <button type="button" onClick={() => (i ? setI(i - 1) : reset())} className="tap inline-flex items-center gap-2 text-muted hover:text-ink"><ArrowLeft size={16} />Back</button>
                    <p className="label">{T.tool} · question {i + 1} of {T.qs.length}</p>
                  </div>
                  {/* a window for each question; it lights once you have answered */}
                  <div aria-hidden="true" className="ck-row">{T.qs.map((q, k) => <span key={q} className="dg-pane" data-on={k < i || undefined} data-now={k === i || undefined}><i /><b /></span>)}</div>
                  <p className="mt-6 text-muted">Over the last two weeks, how often have you been bothered by:</p>
                  <h2 className="serif mt-2 max-w-[30ch] text-[1.7rem] leading-snug sm:text-[2.1rem]">{T.qs[i]}</h2>
                  <div className="mt-6 grid gap-2 sm:grid-cols-2" role="radiogroup" aria-label={T.qs[i]}>
                    {OPTIONS.map((o, v) => (
                      <button key={o} type="button" role="radio" aria-checked={ans[i] === v} onClick={() => pick(v)}
                        className={`tap flex items-center gap-3 rounded-2xl border px-4 py-3 text-start transition-colors duration-300 ${ans[i] === v ? 'border-accent bg-accent/10' : 'border-line bg-surface hover:border-ink/30'}`}>
                        <span className={`grid size-7 shrink-0 place-items-center rounded-full border font-mono text-[0.8rem] ${ans[i] === v ? 'border-accent bg-accent text-on-accent' : 'border-line'}`}>{v}</span>{o}
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}

              {T && done && band && (
                <motion.div key="result" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: EXHALE }} className="space-y-6">
                  {risk && (
                    <div className="rounded-[1.4rem] border border-alert/40 bg-alert/10 p-5">
                      <p className="serif text-[1.4rem]">You said you have had thoughts of being better off dead or of hurting yourself.</p>
                      <p className="mt-2">Thank you for answering honestly. Please talk to someone today. If you might act on these thoughts, call 1122 or go to the nearest emergency department now.</p>
                      <div className="mt-4"><CrisisCard compact /></div>
                      <Link to="/safe" className="mt-3 inline-block font-semibold text-alert">Open the I’m not safe page →</Link>
                    </div>
                  )}
                  <div>
                    <p className="label">{T.tool} · your total</p>
                    <div className="mt-3 flex items-end gap-4">
                      <p className="serif text-[4rem] leading-none">{total}<span className="text-[1.6rem] text-muted">/{T.qs.length * 3}</span></p>
                      <p className="serif mb-2 text-[1.6rem] leading-tight">{band.t}</p>
                    </div>
                    {/* where the score sits along the scale */}
                    <div className="relative mt-5 h-3 rounded-full bg-[linear-gradient(90deg,#7fb5a3,#d49a4a_45%,#c98b6b_70%,#b04a2e)]">
                      <motion.span className="absolute top-1/2 size-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-4 border-surface bg-ink shadow" initial={{ left: '0%' }} animate={{ left: `${(total / (T.qs.length * 3)) * 100}%` }} transition={{ duration: 1, ease: EXHALE }} />
                    </div>
                    {/* where each range begins, so the number means something */}
                    <ol className="mt-4 grid gap-1.5 text-[0.92rem] sm:grid-cols-2">
                      {T.bands.map((b, k) => { const from = k ? T.bands[k - 1].max + 1 : 0, here = b === band; return (
                        <motion.li key={b.t} initial={{ opacity: 0, transform: 'translateX(-8px)' }} animate={{ opacity: 1, transform: 'translateX(0px)' }} transition={{ delay: 0.5 + k * 0.08, duration: 0.6, ease: EXHALE }}
                          className={`flex items-baseline gap-3 rounded-full px-3 py-1 ${here ? 'bg-accent/12 font-semibold' : 'text-muted'}`} aria-current={here || undefined}>
                          <span className="w-12 shrink-0 font-mono text-[0.8rem]" dir="ltr">{from}–{b.max}</span><span>{b.t}</span>
                        </motion.li>
                      ) })}
                    </ol>
                    <p className="mt-5 max-w-[60ch] text-[1.08rem]">{band.line} <SourceTag ids={[...T.src]} /></p>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-3">
                    {(heavy
                      ? [{ t: 'Talk to someone', s: 'Free helplines, including one for young people', to: '/helplines' }, { t: 'Tell family', s: 'Words to start the conversation', to: '/family' }, { t: 'Breathe now', s: 'Two minutes to settle your body', to: '/toolkit' }]
                      : [{ t: 'Calm toolkit', s: 'Breathing, grounding, worry jar', to: '/toolkit' }, { t: 'Daily shifts', s: 'Small habits that lift mood', to: '/lifestyle' }, { t: 'The Loop', s: 'How sleep and stress feed each other', to: '/loop' }]
                    ).map((x) => (
                      <Link key={x.t} to={x.to} className="tilt card block p-4 no-underline hover:border-accent"><p className="serif text-[1.2rem]">{x.t} →</p><p className="mt-1 text-[0.92rem] text-muted">{x.s}</p></Link>
                    ))}
                  </div>
                  <div className="rounded-[1.4rem] border border-line bg-surface p-4">
                    <p className="label">to show a doctor or counsellor</p>
                    <p className="mt-2 text-[0.95rem]">{summary}</p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <button type="button" onClick={() => { navigator.clipboard?.writeText(summary); setCopied(true); buzz('tick') }} className="btn btn-ghost h-11 px-4">{copied ? <><Tick size={16} />Copied</> : <><Copy size={16} />Copy</>}</button>
                      <button type="button" onClick={() => reset(test)} className="btn btn-ghost h-11 px-4"><RotateCcw size={16} />Take it again</button>
                      <button type="button" onClick={() => reset()} className="btn btn-ghost h-11 px-4">Try the other check</button>
                    </div>
                  </div>
                  <p className="text-[0.88rem] text-muted">This is not a diagnosis. Only a trained professional can tell you what is going on, and scores can change from week to week. Nothing you answered was saved.</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
      <NextRoom from="/understand" />
    </div>
  )
}
