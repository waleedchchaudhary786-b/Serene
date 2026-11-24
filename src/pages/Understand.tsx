import { useMemo, useState, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Link, useLocation } from 'react-router-dom'
import { RoomHero } from '../components/RoomHero'
import { Tabs } from '../components/Tabs'
import { CrisisCard } from '../components/CrisisCard'
import { Reveal, EXHALE } from '../utils/motion'
import { local } from '../services/store'
import { FlipCards } from '../components/FlipCards'
import { NextRoom } from '../components/NextRoom'
import { ReadProgress } from '../components/ReadProgress'

type Guide = 'thoughts' | 'anxiety' | 'sleep'

/* ── small building blocks ───────────────────────────────── */
const slug = (k: string) => k.replace(/[^a-z ]/gi, '').trim().replace(/\s+/g, '-').toLowerCase()

function Section({ k, n, title, children }: { k: string; n: number; title: ReactNode; children: ReactNode }) {
  return (
    <section id={slug(k)} className="relative grid scroll-mt-40 gap-6 py-14 lg:grid-cols-[13rem_1fr] lg:gap-14 lg:py-20">
      <motion.span aria-hidden className="absolute top-0 left-0 h-px w-full origin-left bg-line" initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true }} transition={{ duration: 1.4, ease: EXHALE }} />
      <div className="lg:sticky lg:top-44 lg:self-start">
        <motion.p initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.9, ease: EXHALE }}
          className="serif text-[3.6rem] leading-none text-glow-ink/80 lg:text-[5.4rem]">{String(n).padStart(2, '0')}</motion.p>
        <p className="label mt-2">{k}</p>
      </div>
      <Reveal>
        <h3 className="max-w-[20ch] text-[2.1rem] leading-[1.05] sm:text-[3rem]">{title}</h3>
        <div className="measure mt-6 space-y-5 text-[1.06rem] leading-[1.75]">{children}</div>
      </Reveal>
    </section>
  )
}
function Pills({ items }: { items: string[] }) {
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

const COVERS: Record<Guide, { bg: string; fg: string; kicker: string; title: [string, string]; intro: string; mins: number }> = {
  thoughts: { bg: '#16211f', fg: '#efe8da', kicker: 'guide one', title: ['When it feels like', 'there is no way out'], intro: 'Suicidal thoughts, what adds to them, the signs to watch for, and what to do in the next hour. Gentle, honest and safe to read.', mins: 7 },
  anxiety: { bg: '#b04a2e', fg: '#fff6ec', kicker: 'guide two', title: ['The alarm that', 'won’t switch off'], intro: 'What anxiety does to your body and mind, why panic feels so frightening, and what actually helps it settle.', mins: 5 },
  sleep: { bg: '#1d2b45', fg: '#e8ecf4', kicker: 'guide three', title: ['When sleep', 'won’t come'], intro: 'How sleep and mood pull on each other, a quick insomnia check, and a bedtime you can build from your alarm backwards.', mins: 5 },
}

function GuideCover({ g, sections }: { g: Guide; sections: [string, string][] }) {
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

function CoverArt({ g }: { g: Guide }) {
  if (g === 'thoughts') return (
    <div aria-hidden className="pointer-events-none absolute -top-24 -right-24 h-[26rem] w-[26rem]">
      {[0, 1, 2, 3].map((k) => <motion.div key={k} className="absolute inset-0 rounded-full border border-[#e9b48c]/25" animate={{ scale: [0.4 + k * 0.15, 1.1], opacity: [0.7, 0] }} transition={{ duration: 7, repeat: Infinity, delay: k * 1.75, ease: 'easeOut' }} />)}
      <div className="absolute inset-[38%] rounded-full bg-[radial-gradient(circle,#e9b48c,transparent_70%)] opacity-70" />
    </div>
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

function Sources({ list }: { list: [string, string][] }) {
  return (
    <div className="border-t border-line py-8">
      <p className="label mb-3">§ sources</p>
      <ul className="space-y-1 text-[0.92rem]">{list.map(([t, u]) => <li key={u}><a href={u} target="_blank" rel="noopener noreferrer" className="text-exit-ink underline-offset-4 hover:underline">{t}</a></li>)}</ul>
      <p className="mt-3 text-[0.85rem] text-muted">General information, not a diagnosis. If something here sounds like you, a doctor or counsellor can help you make sense of it.</p>
    </div>
  )
}

/* ── 1. Suicidal thoughts: the tunnel ────────────────────── */
const WIDEN = ['Telling one person', 'Getting through tonight', 'Putting distance between you and anything you could use to hurt yourself', 'Sleep, water, food', 'A counsellor who listens', 'Time: feelings peak and pass']

function Tunnel() {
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
                {a ? '✦ ' : '+ '}{w}
              </motion.button>
            )
          })}
        </div>
      </div>
    </div>
  )
}

const PLAN = [
  ['signs', 'My warning signs', 'Thoughts, moods or situations that tell me a crisis may be starting'],
  ['calm', 'Things that calm me', 'Without needing anyone else: music, a walk, a shower, a prayer, a place'],
  ['people', 'People I can reach', 'Names and numbers of people I can call or sit with'],
  ['pros', 'Professionals and helplines', 'A counsellor, doctor, or the helplines on this site'],
  ['safe', 'Making my space safer', 'How I can put distance between me and anything I could use to hurt myself'],
  ['reasons', 'What matters to me', 'People, plans, small things I want to be here for'],
] as const

function SafetyPlan() {
  const [plan, setPlan] = useState<Record<string, string>>(() => local.get('safety-plan', {}))
  const [saved, setSaved] = useState(false)
  const update = (k: string, v: string) => { const n = { ...plan, [k]: v }; setPlan(n); local.set('safety-plan', n); setSaved(true); setTimeout(() => setSaved(false), 1200) }
  return (
    <div className="card p-5 sm:p-8">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h4 className="serif text-[1.7rem]">My safety plan</h4>
        <AnimatePresence>{saved && <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="label">saved on this device only</motion.span>}</AnimatePresence>
      </div>
      <p className="mt-1 text-[0.95rem] text-muted">Write it on a calm day so it is ready on a hard one. It never leaves this device.</p>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {PLAN.map(([k, t, hint], i) => (
          <label key={k} className="block">
            <span className="flex items-baseline gap-2"><span className="font-mono text-xs text-glow-ink">{i + 1}</span><span className="font-semibold">{t}</span></span>
            <textarea value={plan[k] ?? ''} onChange={(e) => update(k, e.target.value)} placeholder={hint} rows={3}
              className="mt-2 w-full resize-none rounded-2xl border border-line bg-bg/60 p-3 placeholder:text-muted/70 focus:border-accent focus:outline-none" />
          </label>
        ))}
      </div>
    </div>
  )
}

function Thoughts() {
  return (
    <>
      <GuideCover g="thoughts" sections={[["✦ first", "Start here"], ["◌ the tunnel", "Why it feels hopeless"], ["§ what can contribute", "What adds to the weight"], ["§ warning signs", "Warning signs"], ["→ right now", "The next hour"], ["♡ plan ahead", "Your safety plan"], ["♡ for friends", "Helping a friend"], ["↻ myth or fact", "Myths and facts"]]} />
      <Section n={1} k="✦ first" title={<>If you are here because of your own thoughts, <span className="ital text-accent">thank you for staying.</span></>}>
        <p>Thoughts of not wanting to be alive are more common than people say out loud. They are not a sign of weakness or of being a bad person. They are usually a sign of how much pain you are carrying, and how long you have been carrying it alone.</p>
        <p>These thoughts tend to come in waves. Waves rise, and waves pass. The goal right now is not to fix your whole life. It is to get through the next few hours safely and let someone help.</p>
        <CrisisCard compact />
      </Section>
      <Section n={2} k="◌ the tunnel" title="Why everything can feel hopeless"><Tunnel /></Section>
      <Section n={3} k="§ what can contribute" title="Things that add to the weight">
        <p>There is rarely one single reason. Pain usually builds from several things at once. Things researchers link to higher risk include:</p>
        <Pills items={['Depression, anxiety or other mental health conditions', 'Using alcohol or drugs to cope', 'Long-term pain or illness', 'Losing someone, or a relationship ending', 'Money worries and pressure at home', 'Shame, bullying, harassment or discrimination', 'Exam and family pressure', 'Feeling alone or like a burden', 'Someone close having died by suicide', 'A past suicide attempt', 'Very little sleep for a long time']} />
        <p className="text-muted">Most people who live with these risk factors never attempt suicide. They are reasons to reach out early, not a prediction.</p>
      </Section>
      <Section n={4} k="§ warning signs" title="Signs to take seriously, in yourself or a friend">
        <div className="grid gap-4 sm:grid-cols-3">
          {[
            ['Talking about', ['Wanting to die', 'Great guilt or shame', 'Being a burden to others']],
            ['Feeling', ['Empty, hopeless or trapped', 'Extremely sad, anxious, agitated or angry', 'Pain that feels unbearable']],
            ['Doing', ['Withdrawing from people, saying goodbye', 'Giving away important things or making a plan', 'Sudden mood swings, risky behaviour', 'Sleeping or eating much more or less', 'Drinking or using drugs more']],
          ].map(([h, l]) => (
            <motion.div key={h as string} whileHover={{ y: -4 }} transition={{ duration: 0.4 }} className="card overflow-hidden">
              <p className="px-5 py-3 font-mono text-[0.72rem] tracking-[0.16em] text-[#fff6ec] uppercase" style={{ background: h === 'Talking about' ? '#4e7565' : h === 'Feeling' ? '#d49a4a' : '#b04a2e' }}>{h as string}</p>
              <ul className="space-y-2 p-5 text-[0.95rem]">{(l as string[]).map((x) => <li key={x} className="flex gap-2"><span className="text-glow-ink">·</span>{x}</li>)}</ul>
            </motion.div>
          ))}
        </div>
        <p>If these signs are new or getting worse, get help as soon as possible. Any talk of suicide deserves to be taken seriously.</p>
      </Section>
      <Section n={5} k="→ right now" title="Getting through the next hour">
        <ol className="relative space-y-6 pl-2">
          <motion.span aria-hidden className="absolute top-3 bottom-3 left-[1.15rem] w-px origin-top bg-glow" initial={{ scaleY: 0 }} whileInView={{ scaleY: 1 }} viewport={{ once: true }} transition={{ duration: 1.6, ease: EXHALE }} />
          {['Go to where other people are, or move away from anything you could use to hurt yourself.', 'Call or message someone: a friend, family member, or one of the helplines above. You can say “I’m not okay and I don’t want to be alone.”', 'Slow your breathing. A long out-breath tells your body it is safe. The Calm Toolkit can guide you.', 'Remind yourself: this is the peak of a wave. It will not stay this intense.'].map((t, i) => (
            <motion.li key={i} initial={{ opacity: 0, x: -12 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: 0.2 + i * 0.15, duration: 0.7, ease: EXHALE }} className="relative flex gap-5">
              <span className="relative z-10 grid h-9 w-9 shrink-0 place-items-center rounded-full border border-glow bg-bg serif text-[1.1rem] text-glow-ink">{i + 1}</span><span className="pt-1">{t}</span>
            </motion.li>
          ))}
        </ol>
        <Link to="/toolkit" className="btn btn-ghost no-underline">Open a breathing exercise →</Link>
      </Section>
      <Section n={6} k="♡ plan ahead" title="A safety plan you keep for yourself"><SafetyPlan /></Section>
      <Section n={7} k="♡ for friends" title="If you are worried about someone">
        <ol className="space-y-3">
          {[['Ask directly.', '“Are you thinking about suicide?” Asking does not put the idea in their head. It shows you can handle the answer.'], ['Listen without fixing.', 'You don’t need the perfect words. Let them talk, and take them seriously.'], ['Help keep them safe.', 'Stay with them if they are in danger, and help move away anything they could use to hurt themselves.'], ['Connect them to help.', 'Sit with them while they call a helpline, a doctor, or someone they trust.'], ['Follow up.', 'A message the next day matters more than you think.']].map(([a, b]) => (
            <li key={a}><strong>{a}</strong> {b}</li>
          ))}
        </ol>
      </Section>
      <Section n={8} k="↻ myth or fact" title="Things people get wrong">
        <FlipCards items={[
          ['Asking someone about suicide puts the idea in their head.', 'Asking directly does not plant the idea. It shows the person they can talk to you, and many people feel relief at being asked.'],
          ['People who talk about it won’t actually do it.', 'All talk of suicide should be taken seriously. Talking about it is often a way of asking for help.'],
          ['Having these thoughts means you are weak or broken.', 'They are a sign of how much pain you are in. Effective, proven treatments exist, and many people who felt this way go on to feel better.'],
          ['If someone wants to die, nothing can change their mind.', 'Suicidal crises often come in waves. Getting through the most intense moments, with support, makes a real difference.'],
        ]} />
      </Section>
      <Sources list={[['NIMH · Warning Signs of Suicide', 'https://www.nimh.nih.gov/health/publications/warning-signs-of-suicide'], ['NIMH · Frequently Asked Questions About Suicide', 'https://www.nimh.nih.gov/health/publications/suicide-faq']]} />
    </>
  )
}

/* ── 2. Anxiety: body map ────────────────────────────────── */
const SPOTS = [
  { id: 'head', x: 100, y: 46, t: 'Head', s: ['Racing or looping thoughts', 'Feeling dizzy or light-headed', 'Headaches', 'Hard to concentrate'], why: 'Stress hormones put your brain on high alert, scanning for danger, so it keeps jumping to “what if”.' },
  { id: 'chest', x: 100, y: 128, t: 'Chest', s: ['Racing or pounding heart', 'Tight chest', 'Short, shallow breaths'], why: 'Adrenaline speeds up your heart and breathing to get oxygen to your muscles, as if you needed to run.' },
  { id: 'gut', x: 100, y: 182, t: 'Stomach', s: ['Butterflies or knots', 'Nausea', 'Needing the toilet more'], why: 'When your body thinks it is in danger, it pauses digestion. Your stomach feels it first.' },
  { id: 'hands', x: 40, y: 196, t: 'Hands', s: ['Shaking or trembling', 'Sweaty palms', 'Pins and needles'], why: 'Blood moves towards big muscles and you sweat to cool down, getting ready for action.' },
  { id: 'body', x: 128, y: 268, t: 'Muscles', s: ['Tense shoulders, jaw or legs', 'Restlessness', 'Feeling tired out'], why: 'Muscles stay braced for a threat. Staying braced for hours is exhausting.' },
] as const

function BodyMap() {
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
              {sel === p.id && <motion.circle layoutId="aura" cx={p.x} cy={p.y} r="40" fill="url(#aura)" transition={{ duration: 0.7, ease: EXHALE }} />}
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
          <p className="card mt-5 p-4 text-[0.98rem]"><span className="label mb-1 block">why it happens</span>{s.why}</p>
        </motion.div>
      </AnimatePresence>
    </div>
  )
}

function Anxiety() {
  return (
    <>
      <GuideCover g="anxiety" sections={[["✦ first", "Start here"], ["◌ in the body", "In your body"], ["§ in the mind", "In your mind"], ["§ panic", "Panic attacks"], ["§ what feeds it", "What makes it worse"], ["→ what helps", "What helps"], ["↻ myth or fact", "Myths and facts"]]} />
      <Section n={1} k="✦ first" title={<>Anxiety is an alarm <span className="ital text-accent">that rings too easily.</span></>}>
        <p>Everyone feels anxious sometimes. It is your body’s alarm system, built to keep you safe. With an anxiety problem the alarm goes off when there is no real danger, or keeps ringing long after the danger has passed. The feelings are real, even when the threat is not.</p>
      </Section>
      <Section n={2} k="◌ in the body" title="What anxiety does to your body"><BodyMap /></Section>
      <Section n={3} k="§ in the mind" title="How it can feel inside">
        <Pills items={['Worry that is hard to control', 'Restless or on edge', 'A sense of dread', 'Irritable', 'Hard to concentrate', 'Trouble sleeping', 'Avoiding places or people', 'Checking things over and over']} />
        <p>When this happens on most days for months, and gets in the way of school, work or relationships, it may be generalised anxiety disorder. That is a common, treatable condition.</p>
      </Section>
      <Section n={4} k="§ panic" title="If it hits all at once">
        <p>A panic attack is a sudden rush of intense fear. Your heart races, you may feel faint or dizzy, and it can feel like you are losing control or something terrible is happening.</p>
        <p><strong>Panic attacks are frightening but not dangerous, and they pass.</strong> Breathing out slowly and naming things around you can help you ride the wave. If you have chest pain and are not sure what it is, get medical help.</p>
        <Link to="/toolkit" className="btn btn-ghost no-underline">Try 5-4-3-2-1 grounding →</Link>
      </Section>
      <Section n={5} k="§ what feeds it" title="Things that turn the volume up">
        <Pills items={['Too little sleep', 'Lots of caffeine or energy drinks', 'Avoiding what scares you', 'Alcohol, smoking or other drugs', 'Doom-scrolling', 'Skipping meals']} />
      </Section>
      <Section n={6} k="→ what helps" title="What actually helps">
        <p>Talking therapies like CBT (cognitive behavioural therapy) are one of the main treatments and work well for many people. Regular movement, steady sleep, slow breathing and talking to someone you trust all help too. If anxiety is affecting your daily life or causing you distress, see a doctor. You do not have to wait until it is unbearable.</p>
      </Section>
      <Section n={7} k="↻ myth or fact" title="Common anxiety myths">
        <FlipCards items={[
          ['A panic attack can make you lose control or go crazy.', 'Panic attacks feel terrifying, but they are not dangerous and they pass. The feeling of losing control is part of the alarm, not a sign of it actually happening.'],
          ['Avoiding what scares you is the safest thing to do.', 'Avoiding brings quick relief but teaches your brain the thing really was dangerous, so anxiety grows. Small, gradual steps towards it help it shrink.'],
          ['You should be able to just calm down.', 'Anxiety is a body response, not a choice. Calming skills like slow breathing work, but they take practice, like any skill.'],
          ['Needing help for anxiety means it is serious.', 'Anxiety is one of the most common mental health problems and one of the most treatable. Getting help early makes it easier.'],
        ]} />
      </Section>
      <Sources list={[['NHS · Symptoms of generalised anxiety disorder', 'https://www.nhs.uk/mental-health/conditions/generalised-anxiety-disorder/symptoms/'], ['NHS · Anxiety, fear and panic', 'https://www.nhs.uk/mental-health/feelings-symptoms-behaviours/feelings-and-symptoms/anxiety-disorder-signs/'], ['HSE · Generalised anxiety disorder', 'https://www2.hse.ie/conditions/generalised-anxiety-disorder/']]} />
    </>
  )
}

/* ── 3. Insomnia: bedtime builder ────────────────────────── */
const fmt = (m: number) => { m = ((m % 1440) + 1440) % 1440; const h = Math.floor(m / 60), mm = m % 60; return `${((h + 11) % 12) + 1}:${String(mm).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}` }

function BedtimeBuilder() {
  const [wake, setWake] = useState(7 * 60)
  const [need, setNeed] = useState(8)
  const bed = wake - need * 60 - 15
  const steps = useMemo(() => [
    { at: bed - 8 * 60, t: 'Last tea, coffee or energy drink', g: '☕' },
    { at: bed - 3 * 60, t: 'Last big meal', g: '◌' },
    { at: bed - 90, t: 'Dim the lights, slow things down', g: '☾' },
    { at: bed - 60, t: 'Screens away. Write tomorrow’s worries down', g: '✎' },
    { at: bed - 30, t: 'Something calm: reading, a shower, slow breathing', g: '≈' },
    { at: bed, t: 'Into bed, lights off', g: '✦' },
    { at: wake, t: 'Get up at the same time, even after a bad night. Open the curtains', g: '☀' },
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
          <motion.li key={s.t} layout initial={{ opacity: 0, x: -10 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.06, duration: 0.6, ease: EXHALE }}
            className="relative grid grid-cols-[2.6rem_6.2rem_1fr] items-baseline gap-3 py-2.5">
            <span className="relative z-10 grid h-9 w-9 place-items-center rounded-full border border-line bg-surface text-[0.95rem]">{s.g}</span>
            <motion.span key={s.at} initial={{ opacity: 0.3 }} animate={{ opacity: 1 }} className="font-mono text-[0.9rem] whitespace-nowrap">{fmt(s.at)}</motion.span>
            <span className={i === 5 ? 'font-semibold' : ''}>{s.t}</span>
          </motion.li>
        ))}
      </ol>
    </div>
  )
}

const CHECK = ['It takes me a long time to fall asleep', 'I wake up in the night and can’t get back to sleep', 'I wake up much too early', 'I still feel tired when I get up', 'Being tired makes the day hard', 'It happens at least 3 nights a week']

function SleepCheck() {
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

function Sleep() {
  return (
    <>
      <GuideCover g="sleep" sections={[["✦ first", "Start here"], ["◌ check in", "Is it insomnia?"], ["§ build a bedtime", "Build a bedtime"], ["→ sleep resets", "Sleep resets"], ["↻ myth or fact", "Sleep myths"]]} />
      <Section n={1} k="✦ first" title={<>Tired minds <span className="ital text-accent">feel everything louder.</span></>}>
        <p>After a bad night, small problems feel huge, patience runs out, and worries grow teeth. Poor sleep makes anxiety and low mood harder to manage. Then anxiety and low mood make it harder to sleep. Changes in sleep are also one of the warning signs to watch for when someone is struggling.</p>
        <p>The good news is that this loop can be loosened from the sleep side, and you do not need pills to start.</p>
      </Section>
      <Section n={2} k="◌ check in" title="Is this insomnia?"><SleepCheck /></Section>
      <Section n={3} k="§ build a bedtime" title="Work backwards from your alarm"><BedtimeBuilder /></Section>
      <Section n={4} k="→ sleep resets" title="What sleep specialists suggest">
        <ol className="space-y-3">
          {[['Same wake time, every day.', 'Even on weekends and after bad nights. This anchors your body clock faster than an early bedtime does.'], ['Bed is for sleep.', 'Not scrolling, studying or worrying. Your brain learns that bed means sleep.'], ['Can’t sleep? Get up.', 'If you have been lying awake for a while, go somewhere dim and do something boring until you feel sleepy, then try again.'], ['Worry earlier.', 'Spend 10 minutes in the early evening writing worries and one next step for each. Then they have somewhere to live that isn’t your pillow.'], ['Morning light.', 'Ten minutes outside soon after waking helps set your clock.'], ['Keep naps short.', 'Long naps steal tonight’s sleep.']].map(([a, b]) => (
            <li key={a}><strong>{a}</strong> {b}</li>
          ))}
        </ol>
        <p className="text-muted">These come from CBT-I, a structured therapy for insomnia. If sleep problems last for months, or you snore loudly or wake up gasping, see a doctor.</p>
      </Section>
      <Section n={5} k="↻ myth or fact" title="Sleep myths">
        <FlipCards items={[
          ['I can catch up on sleep at the weekend.', 'Big lie-ins shift your body clock, so Sunday night gets harder. A steady wake time does more than extra hours.'],
          ['If I can’t sleep, I should stay in bed and keep trying.', 'Lying awake for long stretches teaches your brain that bed is for worrying. Getting up and coming back when sleepy works better.'],
          ['Scrolling on my phone helps me wind down.', 'Bright screens and endless feeds keep your brain alert. Paper, audio or a calm routine wind you down faster.'],
          ['Everyone needs exactly eight hours.', 'Most adults need roughly 7 to 9 hours. Worrying about hitting a perfect number can itself keep you awake.'],
        ]} />
      </Section>
      <Sources list={[['Sleep Foundation · Cognitive behavioral therapy for insomnia', 'https://www.sleepfoundation.org/insomnia/treatment/cognitive-behavioral-therapy-insomnia'], ['NIMH · Warning Signs of Suicide (changes in sleep)', 'https://www.nimh.nih.gov/health/publications/warning-signs-of-suicide']]} />
    </>
  )
}

export default function Understand() {
  const loc = useLocation() as { state?: { guide?: Guide } }
  const [g, setG] = useState<Guide>(loc.state?.guide ?? 'thoughts')
  return (
    <>
      <ReadProgress />
      <RoomHero n="01" label="Understand" art="understand" bg="#2f5d50" fg="#f3ecdf" title="Make sense of what you feel"
        purpose="Plain, kind guides to suicidal thoughts, anxiety and sleepless nights. What is happening, why it is not your fault, and what helps." />
      <div className="sticky top-[4.5rem] z-30 mx-auto max-w-[84rem] px-5 py-3 sm:top-[5.2rem]">
        <div aria-hidden className="pointer-events-none absolute inset-x-0 -top-2 -bottom-2 bg-gradient-to-b from-bg via-bg/80 to-transparent" />
        <Tabs id="guide" value={g} onChange={(k) => { setG(k); document.getElementById('guide-top')?.scrollIntoView({ behavior: 'smooth' }) }}
          tabs={[{ key: 'thoughts', label: 'Suicidal thoughts' }, { key: 'anxiety', label: 'Anxiety' }, { key: 'sleep', label: 'Insomnia' }]} />
      </div>
      <div id="guide-top" className="mx-auto max-w-[84rem] scroll-mt-28 px-5 pb-16">
        <AnimatePresence mode="wait">
          <motion.div key={g} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.6, ease: EXHALE }}>
            {g === 'thoughts' ? <Thoughts /> : g === 'anxiety' ? <Anxiety /> : <Sleep />}
          </motion.div>
        </AnimatePresence>
      </div>
      <NextRoom from="/understand" />
    </>
  )
}
