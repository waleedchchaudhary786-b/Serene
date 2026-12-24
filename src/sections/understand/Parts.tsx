import { Ico, type IcoName } from '../../components/Ico'
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { AnimatePresence } from 'motion/react'
import { motion } from '../../utils/loop'
import { Copy, Check, Share2 } from 'lucide-react'
import { isNative, shareText } from '../../native'
import { Reveal, EXHALE, LIQUID } from '../../utils/motion'
import { local } from '../../services/store'
import { SourceTag } from '../../components/SourceTag'

export type Guide = 'thoughts' | 'low' | 'anxiety' | 'sleep'

/* ── small building blocks ───────────────────────────────── */
export const slug = (k: string) => k.replace(/[^a-z ]/gi, '').trim().replace(/\s+/g, '-').toLowerCase()

/** What each part of a guide is about, by its short name. */
const K_ICON: Record<string, IcoName> = {
  first: 'heart', 'the-tunnel': 'tunnel', 'what-can-contribute': 'stones', 'warning-signs': 'warning', 'right-now': 'timer', 'plan-ahead': 'shield', 'for-friends': 'support', 'myth-or-fact': 'question', 'sad-or-depressed': 'sad', 'how-it-shows': 'rain',
  'the-spiral': 'spiral', 'one-small-step': 'sprout', 'what-helps': 'idea', 'in-the-body': 'body', 'in-the-mind': 'mind', panic: 'panic', 'what-feeds-it': 'flame', 'check-in': 'checkin', 'build-a-bedtime': 'bed', 'sleep-resets': 'repeat',
}
export function Section({ k, n, title, children }: { k: string; n: number; title: ReactNode; children: ReactNode }) {
  return (
    <section id={slug(k)} className="relative grid scroll-mt-40 gap-6 py-14 lg:grid-cols-[13rem_1fr] lg:gap-14 lg:py-20">
      <motion.span aria-hidden className="absolute top-0 left-0 h-px w-full origin-left bg-line" initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true }} transition={{ duration: 1.4, ease: EXHALE }} />
      <div className="lg:sticky lg:top-44 lg:self-start">
        <motion.p dir="ltr" className="serif flex w-fit overflow-hidden text-[3.6rem] leading-none text-glow-ink/80 lg:text-[5.4rem]" initial="h" whileInView="s" viewport={{ once: true }} variants={{ h: {}, s: { transition: { staggerChildren: 0.12 } } }} aria-label={String(n)}>
          {String(n).padStart(2, '0').split('').map((d, k) => <motion.span key={k} className="inline-block" variants={{ h: { transform: 'translateY(105%)' }, s: { transform: 'translateY(0%)', transition: { duration: 1.1, ease: EXHALE } } }}>{d}</motion.span>)}
        </motion.p>
        <p className="label mt-2">{K_ICON[slug(k)] && <Ico n={K_ICON[slug(k)]} lead />}{k}</p>
      </div>
      <Reveal>
        <h3 className="max-w-[20ch] text-[2.1rem] leading-[1.05] sm:text-[3rem]">{title}</h3>
        <div className="measure mt-6 space-y-5 text-[1.06rem] leading-[1.75]">{children}</div>
      </Reveal>
    </section>
  )
}
export function Pills({ items }: { items: string[] }) {
  return (
    <motion.ul className="flex flex-wrap gap-2" initial="h" whileInView="s" viewport={{ once: true }} variants={{ h: {}, s: { transition: { staggerChildren: 0.04 } } }}>
      {items.map((i) => (
        <motion.li key={i} variants={{ h: { opacity: 0, y: 10, scale: 0.95 }, s: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.5, ease: EXHALE } } }}
          className="flex items-center gap-2 rounded-full border border-line bg-surface px-4 py-2 text-[0.95rem] transition-colors duration-500 hover:border-accent">
          <span className="h-1.5 w-1.5 rounded-full bg-glow" />{i}
        </motion.li>
      ))}
    </motion.ul>
  )
}

export const COVERS: Record<Guide, { bg: string; fg: string; kicker: string; title: [string, string]; intro: string; mins: number }> = {
  thoughts: { bg: '#16211f', fg: '#efe8da', kicker: 'guide one', title: ['When it feels like', 'there is no way out'], intro: 'Suicidal thoughts, what adds to them, the signs to watch for, and what to do in the next hour. Gentle, honest and safe to read.', mins: 7 },
  low: { bg: '#2c3a47', fg: '#eef2f4', kicker: 'guide two', title: ['When everything', 'feels grey'], intro: 'How low mood differs from sadness, why it makes you stop doing things, and the small steps and treatments that help it lift.', mins: 5 },
  anxiety: { bg: '#b04a2e', fg: '#fff6ec', kicker: 'guide three', title: ['The alarm that', 'won’t switch off'], intro: 'What anxiety does to your body and mind, why panic feels so frightening, and what actually helps it settle.', mins: 5 },
  sleep: { bg: '#1d2b45', fg: '#e8ecf4', kicker: 'guide four', title: ['When sleep', 'won’t come'], intro: 'How sleep and mood pull on each other, a quick insomnia check, and a bedtime you can build from your alarm backwards.', mins: 5 },
}

export function GuideCover({ g, sections }: { g: Guide; sections: [string, string][] }) {
  const c = COVERS[g]
  return (
    <motion.div initial={{ opacity: 0, y: 30, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 1, ease: EXHALE }}
      className="relative mt-8 overflow-hidden rounded-[2.25rem] p-7 sm:p-12" style={{ background: c.bg, color: c.fg }}>
      <CoverArt g={g} />
      <div className="relative grid gap-10 lg:grid-cols-[1.3fr_0.7fr]">
        <div>
          <p className="font-mono text-[0.72rem] tracking-[0.18em] uppercase opacity-70">{c.kicker} · {c.mins} min read</p>
          <h2 className="mt-4 text-[2.6rem] leading-[0.98] sm:text-[4.4rem]">{c.title[0]} <span className="ital block opacity-90">{c.title[1]}</span></h2>
          <p className="mt-5 max-w-[46ch] text-[1.08rem] opacity-85">{c.intro}</p>
        </div>
        <nav aria-label="In this guide" className="self-end">
          <p className="font-mono text-[0.72rem] tracking-[0.18em] uppercase opacity-70">in this guide</p>
          <ol className="mt-3 space-y-0.5">
            {sections.map(([t, name], i) => (
              <li key={t}><a href={`#${slug(t)}`} onClick={(e) => { e.preventDefault(); document.getElementById(slug(t))?.scrollIntoView({ behavior: 'smooth' }) }}
                className="group flex min-h-[40px] items-center gap-3 no-underline" style={{ color: c.fg }}>
                <span className="font-mono text-[0.75rem] opacity-60">{String(i + 1).padStart(2, '0')}</span>
                <span className="border-b border-transparent transition-colors duration-500 group-hover:border-current">{name}</span>
              </a></li>
            ))}
          </ol>
        </nav>
      </div>
    </motion.div>
  )
}

export function CoverArt({ g }: { g: Guide }) {
  if (g === 'thoughts') return (
    <div aria-hidden className="pointer-events-none absolute -top-24 -right-24 h-[26rem] w-[26rem]">
      {[0, 1, 2, 3].map((k) => <motion.div key={k} className="absolute inset-0 rounded-full border border-[#e9b48c]/25" animate={{ scale: [0.4 + k * 0.15, 1.1], opacity: [0.7, 0] }} transition={{ duration: 7, repeat: Infinity, delay: k * 1.75, ease: 'easeOut' }} />)}
      <div className="absolute inset-[38%] rounded-full bg-[radial-gradient(circle,#e9b48c,transparent_70%)] opacity-70" />
    </div>
  )
  if (g === 'low') return (
    <svg aria-hidden viewBox="0 0 400 300" preserveAspectRatio="xMaxYMid slice" className="pointer-events-none absolute inset-y-0 end-0 h-full w-[34rem] max-w-full opacity-25 sm:opacity-50">
      <defs><radialGradient id="low-sun"><stop offset="0" stopColor="#e9b48c" stopOpacity=".9" /><stop offset="1" stopColor="#e9b48c" stopOpacity="0" /></radialGradient></defs>
      <motion.circle cx="310" cy="70" r="90" fill="url(#low-sun)" animate={{ opacity: [0.35, 0.8, 0.35] }} transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }} />
      {Array.from({ length: 18 }).map((_, k) => <motion.path key={k} d={`M${30 + k * 21} ${-20 - (k * 37) % 80} l-7 26`} stroke="#eef2f4" strokeOpacity=".35" strokeWidth="1.6" strokeLinecap="round"
        animate={{ y: [0, 400], x: [0, -100] }} transition={{ duration: 3.2 + (k % 4) * 0.5, repeat: Infinity, ease: 'linear', delay: -k * 0.37 }} />)}
    </svg>
  )
  if (g === 'anxiety') return (
    <svg aria-hidden viewBox="0 0 400 200" className="pointer-events-none absolute right-0 bottom-0 w-[34rem] max-w-full opacity-30">
      {[0, 1, 2].map((k) => <motion.path key={k} d="M0 100 Q50 20 100 100 T200 100 T300 100 T400 100" fill="none" stroke="#fff6ec" strokeWidth="2"
        animate={{ d: ['M0 100 Q50 20 100 100 T200 100 T300 100 T400 100', 'M0 100 Q50 170 100 100 T200 100 T300 100 T400 100', 'M0 100 Q50 20 100 100 T200 100 T300 100 T400 100'] }}
        transition={{ duration: 3 + k, repeat: Infinity, ease: 'easeInOut' }} style={{ translateY: k * 22 - 22 }} />)}
    </svg>
  )
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      {Array.from({ length: 24 }).map((_, k) => <span key={k} className="twinkle absolute h-1 w-1 rounded-full bg-white" style={{ left: `${(k * 37) % 100}%`, top: `${(k * 53) % 70}%`, animationDelay: `${k * 0.3}s` }} />)}
      <div className="absolute top-8 right-10 h-24 w-24 rounded-full bg-[#ece6d2] shadow-[0_0_60px_10px_rgba(236,230,210,0.3)]">
        <div className="absolute top-[-8%] left-[28%] h-full w-full rounded-full" style={{ background: '#1d2b45' }} />
      </div>
    </div>
  )
}

export function Sources({ list }: { list: [string, string][] }) {
  return (
    <div className="border-t border-line py-8">
      <p className="label mb-3"><Ico n="sources" lead />sources</p>
      <ul className="space-y-1 text-[0.92rem]">{list.map(([t, u]) => <li key={u}><a href={u} target="_blank" rel="noopener noreferrer" className="text-exit-ink underline-offset-4 hover:underline">{t}</a></li>)}</ul>
      <p className="mt-3 text-[0.85rem] text-muted">General information, not a diagnosis. If something here sounds like you, a doctor or counsellor can help you make sense of it.</p>
    </div>
  )
}

/* ── 1. Suicidal thoughts: the tunnel ────────────────────── */
const WIDEN = ['Telling one person', 'Getting through tonight', 'Putting distance between you and anything you could use to hurt yourself', 'Sleep, water, food', 'A counsellor who listens', 'Time: feelings peak and pass']

export function Tunnel() {
  const [on, setOn] = useState<string[]>([])
  const open = on.length / WIDEN.length
  return (
    <div className="grid items-center gap-8 lg:grid-cols-[1fr_1fr]">
      <div className="relative aspect-square w-full overflow-hidden rounded-[2rem] bg-[#0d1312]">
        <motion.div className="absolute inset-0" animate={{ background: `radial-gradient(circle at 50% 55%, rgba(233,180,140,${0.35 + open * 0.6}) 0%, rgba(212,154,74,${0.15 + open * 0.3}) ${10 + open * 40}%, rgba(13,19,18,1) ${22 + open * 62}%)` }} transition={{ duration: 1.4, ease: EXHALE }} />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <motion.div key={i} className="absolute top-1/2 left-1/2 rounded-full border border-[#e9b48c]/20" style={{ translateX: '-50%', translateY: '-50%' }}
            animate={{ width: `${(20 + i * 14) * (0.5 + open * 0.8)}%`, height: `${(20 + i * 14) * (0.5 + open * 0.8)}%`, opacity: 0.6 - i * 0.08 }} transition={{ duration: 1.4, ease: EXHALE }} />
        ))}
        <motion.p className="serif ital absolute inset-x-0 bottom-6 text-center text-[1.3rem] text-[#f3ecdf]" key={on.length} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>
          {on.length === 0 ? 'It can feel like there is only one way out.' : on.length < 4 ? 'The walls move back a little.' : 'There is more here than it seemed.'}
        </motion.p>
      </div>
      <div>
        <p className="text-[1.05rem]">When pain is very intense, the mind narrows like a tunnel and it can seem as if nothing will ever change. That narrowing is a <strong>symptom of pain</strong>, not the truth about your life. Tap what could widen yours, even a little.</p>
        <div className="mt-5 flex flex-wrap gap-2">
          {WIDEN.map((w) => {
            const a = on.includes(w)
            return (
              <motion.button key={w} whileTap={{ scale: 0.96 }} onClick={() => setOn((o) => (a ? o.filter((x) => x !== w) : [...o, w]))} aria-pressed={a}
                className={`tap rounded-full border px-4 py-2 text-left text-[0.95rem] transition-colors duration-500 ${a ? 'border-glow bg-glow/20' : 'border-line bg-surface hover:border-ink/40'}`}>
                {a ? '✓ ' : '+ '}{w}
              </motion.button>
            )
          })}
        </div>
      </div>
    </div>
  )
}

export const PLAN = [
  ['signs', 'My warning signs', 'Thoughts, moods or situations that tell me a crisis may be starting'],
  ['calm', 'Things that calm me', 'Without needing anyone else: music, a walk, a shower, a prayer, a place'],
  ['people', 'People I can reach', 'Names and numbers of people I can call or sit with'],
  ['pros', 'Professionals and helplines', 'A counsellor, doctor, or the helplines on this site'],
  ['safe', 'Making my space safer', 'How I can put distance between me and anything I could use to hurt myself'],
  ['reasons', 'What matters to me', 'People, plans, small things I want to be here for'],
] as const

function CopyPlan({ plan }: { plan: Record<string, string> }) {
  const [ok, setOk] = useState<'' | 'copied' | 'shared'>('')
  const text = `My safety plan\n\n${PLAN.map(([k, t]) => `${t}:\n${plan[k] || '-'}`).join('\n\n')}`
  const canShare = isNative || typeof navigator.share === 'function'
  const flash = (v: 'copied' | 'shared') => { setOk(v); setTimeout(() => setOk(''), 1800) }
  return (
    <span className="flex shrink-0 gap-1.5">
      {canShare && (
        <button onClick={async () => { const r = await shareText('My safety plan', text); if (r !== 'failed') flash(r) }}
          className="tap inline-flex items-center gap-1.5 rounded-full border border-line px-3 text-[0.85rem] hover:border-accent" title="Send it to yourself or someone you trust">
          {ok === 'shared' ? <><Check size={14} />Sent</> : <><Share2 size={14} />Share</>}
        </button>
      )}
      <button onClick={async () => { try { await navigator.clipboard.writeText(text); flash('copied') } catch { /* clipboard blocked */ } }}
        className="tap inline-flex items-center gap-1.5 rounded-full border border-line px-3 text-[0.85rem] hover:border-accent">
        {ok === 'copied' ? <><Check size={14} />Copied</> : <><Copy size={14} />Copy</>}
      </button>
    </span>
  )
}

export function SafetyPlan() {
  const [plan, setPlan] = useState<Record<string, string>>(() => local.get('safety-plan', {}))
  const [status, setStatus] = useState<'idle' | 'saving' | 'saved'>('idle')
  const timer = useRef<number | null>(null)
  // Save once typing pauses, not on every key, and show the status in a fixed spot so nothing shifts.
  const update = (k: string, v: string) => {
    setPlan((p) => {
      const n = { ...p, [k]: v }
      if (timer.current) clearTimeout(timer.current)
      setStatus('saving')
      timer.current = window.setTimeout(() => { local.set('safety-plan', n); setStatus('saved') }, 600)
      return n
    })
  }
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current) }, [])
  return (
    <div className="card p-5 sm:p-8">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h4 className="serif text-[1.7rem] leading-tight">My safety plan</h4>
          <p className="label mt-1 h-4 !normal-case !tracking-[0.04em]" aria-live="polite">
            <motion.span key={status} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }} className="inline-block">
              {status === 'saving' ? 'Saving…' : status === 'saved' ? '✓ Saved on this device' : 'Only stored on this device'}
            </motion.span>
          </p>
        </div>
        <CopyPlan plan={plan} />
      </div>
      <p className="mt-3 text-[0.95rem] text-muted">Write it on a calm day so it is ready on a hard one. It never leaves this device.</p>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {PLAN.map(([k, t, hint], i) => (
          <label key={k} className="block">
            <span className="flex items-baseline gap-2"><span className="font-mono text-xs text-glow-ink">{i + 1}</span><span className="font-semibold">{t}</span></span>
            <textarea value={plan[k] ?? ''} onChange={(e) => update(k, e.target.value)} placeholder={hint} rows={3}
              className="mt-2 w-full resize-none rounded-2xl border border-line bg-bg/60 p-3 transition-colors duration-300 placeholder:text-muted/70 focus:border-accent focus:outline-none" />
          </label>
        ))}
      </div>
    </div>
  )
}

export const SPOTS = [
  { id: 'head', x: 100, y: 46, t: 'Head', s: ['Racing or looping thoughts', 'Feeling dizzy or light-headed', 'Headaches', 'Hard to concentrate'], why: 'Stress hormones put your brain on high alert, scanning for danger, so it keeps jumping to “what if”.' },
  { id: 'chest', x: 100, y: 128, t: 'Chest', s: ['Racing or pounding heart', 'Tight chest', 'Short, shallow breaths'], why: 'Adrenaline speeds up your heart and breathing to get oxygen to your muscles, as if you needed to run.' },
  { id: 'gut', x: 100, y: 182, t: 'Stomach', s: ['Butterflies or knots', 'Nausea', 'Needing the toilet more'], why: 'Stress hormones reach your whole body, and many people feel anxiety in their stomach first.' },
  { id: 'hands', x: 40, y: 196, t: 'Hands', s: ['Shaking or trembling', 'Sweaty palms', 'Pins and needles'], why: 'Blood moves towards big muscles and you sweat to cool down, getting ready for action.' },
  { id: 'body', x: 128, y: 268, t: 'Muscles', s: ['Tense shoulders, jaw or legs', 'Restlessness', 'Feeling tired out'], why: 'Muscles stay braced for a threat. Staying braced for hours is exhausting.' },
] as const

export function BodyMap() {
  const [sel, setSel] = useState<(typeof SPOTS)[number]['id']>('chest')
  const s = SPOTS.find((x) => x.id === sel)!
  return (
    <div className="grid items-center gap-8 lg:grid-cols-[minmax(0,0.8fr)_1fr]">
      <div className="relative mx-auto w-full max-w-[20rem]">
        <svg viewBox="0 0 200 340" className="w-full">
          <defs><radialGradient id="aura"><stop offset="0" stopColor="var(--alert)" stopOpacity=".35" /><stop offset="1" stopColor="var(--alert)" stopOpacity="0" /></radialGradient></defs>
          <g fill="var(--mist)" stroke="var(--line)" strokeWidth="1.5">
            <circle cx="100" cy="46" r="30" />
            <path d="M58 92 Q100 78 142 92 L150 220 Q100 236 50 220 Z" />
            <path d="M58 96 Q36 140 36 210 l12 2 Q52 150 68 116Z" /><path d="M142 96 Q164 140 164 210 l-12 2 Q148 150 132 116Z" />
            <path d="M62 222 L70 330 H94 L100 238 L106 330 H130 L138 222 Q100 236 62 222Z" />
          </g>
          {SPOTS.map((p) => (
            <g key={p.id} onClick={() => setSel(p.id)} className="cursor-pointer" role="button" tabIndex={0} aria-label={p.t} onKeyDown={(e) => e.key === 'Enter' && setSel(p.id)}>
              {sel === p.id && <motion.circle layoutId="aura" cx={p.x} cy={p.y} r="40" fill="url(#aura)" transition={LIQUID} />}
              <motion.circle cx={p.x} cy={p.y} r="16" fill="none" stroke="var(--alert)" animate={{ r: [8, 20], opacity: [0.8, 0] }} transition={{ duration: 2.2, repeat: Infinity, delay: SPOTS.indexOf(p) * 0.3 }} />
              <circle cx={p.x} cy={p.y} r={sel === p.id ? 8 : 6} fill={sel === p.id ? 'var(--alert)' : 'var(--ink)'} />
              <circle cx={p.x} cy={p.y} r="22" fill="transparent" />
            </g>
          ))}
        </svg>
        <p className="label mt-2 text-center">tap a point on the body</p>
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={s.id} initial={{ opacity: 0, x: 20, filter: 'blur(6px)' }} animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.6, ease: EXHALE }}>
          <p className="label">where you might feel it</p>
          <h4 className="serif mt-2 text-[2.6rem]">{s.t}</h4>
          <ul className="mt-4 space-y-2 text-[1.05rem]">{s.s.map((x) => <li key={x} className="flex gap-3"><span className="text-alert">●</span>{x}</li>)}</ul>
          <p className="card mt-5 p-4 text-[0.98rem]"><span className="label mb-1 block">why it happens</span>{s.why} <SourceTag ids={['nidirectAnx']} /></p>
        </motion.div>
      </AnimatePresence>
    </div>
  )
}

export const fmt = (m: number) => { m = ((m % 1440) + 1440) % 1440; const h = Math.floor(m / 60), mm = m % 60; return `${((h + 11) % 12) + 1}:${String(mm).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}` }

export function BedtimeBuilder() {
  const [wake, setWake] = useState(7 * 60)
  const [need, setNeed] = useState(8)
  const bed = wake - need * 60 - 15
  const steps = useMemo((): { at: number; t: string; g: IcoName; s: string[] }[] => [
    { at: bed - 9 * 60, t: 'Last coffee or energy drink', g: 'coffee', s: ['caffeine'] },
    { at: bed - 4 * 60, t: 'No alcohol from here', g: 'nodrink', s: ['alcohol'] },
    { at: bed - 90, t: 'Dim the lights, slow things down', g: 'dim', s: ['light'] },
    { at: bed - 60, t: 'Screens away. Write tomorrow’s worries down', g: 'phoneoff', s: ['light', 'worryPost'] },
    { at: bed - 30, t: 'Something calm: reading or slow breathing', g: 'book', s: ['slowBreath'] },
    { at: bed, t: 'Into bed, lights off', g: 'bed', s: [] },
    { at: wake, t: 'Get up at the same time, even after a bad night. Open the curtains', g: 'morning', s: ['cbti', 'light'] },
  ], [bed, wake])
  return (
    <div className="card overflow-hidden">
      <div className="grid gap-5 border-b border-line p-5 sm:grid-cols-2 sm:p-8">
        <label className="block"><span className="label">I need to wake up at</span>
          <input type="range" min={300} max={660} step={15} value={wake} onChange={(e) => setWake(+e.target.value)} className="mt-3 w-full accent-[var(--accent)]" aria-valuetext={fmt(wake)} />
          <span className="serif mt-1 block text-[2.2rem]">{fmt(wake)}</span></label>
        <label className="block"><span className="label">Sleep I feel best on</span>
          <input type="range" min={7} max={9} step={0.5} value={need} onChange={(e) => setNeed(+e.target.value)} className="mt-3 w-full accent-[var(--accent)]" />
          <span className="serif mt-1 block text-[2.2rem]">{need} hours</span></label>
      </div>
      <ol className="relative p-5 sm:p-8">
        <span className="absolute top-8 bottom-8 left-[2.3rem] w-px bg-line sm:left-[3.05rem]" />
        {steps.map((s, i) => (
          <motion.li key={s.t} layout initial={{ opacity: 0, transform: 'translateX(-10px)' }} whileInView={{ opacity: 1, transform: 'none' }} viewport={{ once: true }} transition={{ delay: i * 0.06, duration: 0.6, ease: EXHALE }}
            className="relative grid grid-cols-[2.6rem_6.2rem_1fr] items-baseline gap-3 py-2.5">
            <span className="relative z-10 grid h-9 w-9 place-items-center rounded-full border border-line bg-surface text-accent"><Ico n={s.g} size={17} /></span>
            <motion.span key={s.at} initial={{ opacity: 0.3 }} animate={{ opacity: 1 }} className="font-mono text-[0.9rem] whitespace-nowrap">{fmt(s.at)}</motion.span>
            <span className={i === 5 ? 'font-semibold' : ''}>{s.t} {s.s.length > 0 && <SourceTag ids={s.s} />}</span>
          </motion.li>
        ))}
      </ol>
    </div>
  )
}

export const CHECK = ['It takes me a long time to fall asleep', 'I wake up in the night and can’t get back to sleep', 'I wake up much too early', 'I still feel tired when I get up', 'Being tired makes the day hard', 'It happens at least 3 nights a week']

export function SleepCheck() {
  const [c, setC] = useState<number[]>([])
  return (
    <div className="space-y-2">
      {CHECK.map((t, i) => {
        const a = c.includes(i)
        return (
          <button key={t} onClick={() => setC((x) => (a ? x.filter((y) => y !== i) : [...x, i]))} aria-pressed={a}
            className={`tap flex w-full items-center gap-4 rounded-2xl border px-4 py-3 text-left transition-colors duration-500 ${a ? 'border-accent bg-accent/10' : 'border-line bg-surface'}`}>
            <motion.span animate={{ scale: a ? 1 : 0.8, backgroundColor: a ? 'var(--accent)' : 'rgba(0,0,0,0)' }} className="grid h-6 w-6 shrink-0 place-items-center rounded-full border border-accent text-[0.8rem] text-on-accent">{a ? '✓' : ''}</motion.span>{t}
          </button>
        )
      })}
      <AnimatePresence>{c.length >= 3 && (
        <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="card p-4 text-[0.98rem]">
          This sounds like it could be insomnia. If it has gone on for around three months or more, it is worth seeing a doctor. The most recommended treatment, CBT-I, does not rely on sleeping pills.
        </motion.p>)}</AnimatePresence>
    </div>
  )
}

