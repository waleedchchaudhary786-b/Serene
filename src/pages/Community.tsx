import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Flag, RefreshCw } from 'lucide-react'
import { RoomHero } from '../components/RoomHero'
import { NextRoom } from '../components/NextRoom'
import { Tabs } from '../components/Tabs'
import { CrisisCard } from '../components/CrisisCard'
import { EXHALE } from '../utils/motion'
import { moderate } from '../utils/safety'
import { addPost, heart, listPosts, randomName, report, subscribe, weekPrompt, type Layer, type Post } from '../services/community'
import { local } from '../services/store'
import { LanternRise } from '../sections/LanternRise'

const TINTS = ['#f3e2c7', '#e7d8f0', '#d9e8df', '#f6d7c6', '#e2e6cf', '#d8e3ee']
const since = (iso: string) => { const h = Math.max(0, (Date.now() - new Date(iso).getTime()) / 36e5); return h < 1 ? 'just now' : h < 24 ? `${Math.floor(h)}h ago` : `${Math.floor(h / 24)}d ago` }

function Lantern({ p, i, fresh }: { p: Post; i: number; fresh?: boolean }) {
  const [hearts, setHearts] = useState(p.hearts)
  const [burst, setBurst] = useState(0)
  const [gone, setGone] = useState(false)
  const tint = TINTS[i % TINTS.length]
  if (gone) return null
  return (
    <motion.article layout initial={{ opacity: 0, y: 40, rotate: (i % 2 ? 2 : -2) }} animate={{ opacity: 1, y: 0, rotate: i % 3 === 0 ? -1.2 : i % 3 === 1 ? 1 : 0 }}
      transition={{ duration: 0.9, ease: EXHALE, delay: Math.min(i, 8) * 0.05 }} className="mb-4 break-inside-avoid">
      <motion.div animate={{ y: [0, -4, 0] }} transition={{ duration: 5 + (i % 4), repeat: Infinity, ease: 'easeInOut', delay: i * 0.3 }}
        className="relative rounded-[1.4rem] p-5 text-[#1d2320] shadow-[0_18px_40px_-24px_rgba(30,35,32,0.45)]" style={{ background: tint }}>
        {fresh && <motion.span className="pointer-events-none absolute -inset-1 rounded-[1.6rem] border-2 border-glow" initial={{ opacity: 1, scale: 0.96 }} animate={{ opacity: [1, 0.2, 0.8, 0], scale: [0.96, 1.02, 1, 1.04] }} transition={{ duration: 3, delay: 1.8 }} />}
        <span className="absolute -top-2 left-1/2 h-4 w-px -translate-x-1/2 bg-[#1d2320]/30" />
        <p className="serif text-[1.25rem] leading-snug">“{p.body}”</p>
        <div className="mt-4 flex items-center justify-between gap-2 text-[0.82rem]">
          <span className="font-mono opacity-70">{p.pseudonym} · {since(p.created_at)}{p.example ? ' · example' : ''}{p.mine ? ' · you' : ''}</span>
          <span className="flex items-center gap-1">
            <button className="tap relative inline-flex items-center gap-1 rounded-full px-2 hover:bg-black/5" aria-label="This helped me too"
              onClick={async () => { if (await heart(p.id)) { setHearts((h) => h + 1); setBurst((b) => b + 1) } }}>
              <span className="relative">♡
                <AnimatePresence>{burst > 0 && [0, 1, 2, 3, 4].map((k) => (
                  <motion.span key={`${burst}-${k}`} className="absolute top-0 left-0 text-[#b04a2e]" initial={{ opacity: 1, x: 0, y: 0, scale: 0.6 }}
                    animate={{ opacity: 0, x: Math.cos(k * 1.26) * 26, y: Math.sin(k * 1.26) * 26 - 10, scale: 1.2 }} transition={{ duration: 0.9 }}>♥</motion.span>
                ))}</AnimatePresence>
              </span>
              <motion.span key={hearts} initial={{ y: -6, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>{hearts}</motion.span>
            </button>
            {!p.example && !p.mine && <button className="tap inline-flex items-center justify-center rounded-full opacity-50 hover:opacity-100" aria-label="Report this post" onClick={() => { report(p.id); setGone(true) }}><Flag size={14} /></button>}
          </span>
        </div>
      </motion.div>
    </motion.article>
  )
}

function Composer({ layer, promptId, onPosted }: { layer: Layer; promptId: number | null; onPosted: (p: Post, at: { x: number; y: number }) => void }) {
  const btn = useRef<HTMLButtonElement>(null)
  const [name, setName] = useState(() => local.get('pseudonym', '') || randomName())
  const [body, setBody] = useState('')
  const [state, setState] = useState<'idle' | 'crisis' | 'blocked' | 'error' | 'sent'>('idle')
  const send = async () => {
    const m = moderate(body)
    if (!m.ok) { setState(m.reason === 'crisis' ? 'crisis' : m.reason === 'blocked' ? 'blocked' : 'idle'); return }
    try {
      local.set('pseudonym', name)
      const p = await addPost({ layer, prompt_id: promptId, pseudonym: name.trim() || 'Quiet Visitor', body: body.trim() })
      const r = btn.current?.getBoundingClientRect()
      onPosted(p, { x: r ? r.left + r.width / 2 : innerWidth / 2, y: r ? r.top : innerHeight / 2 }); setBody(''); setState('sent'); setTimeout(() => setState('idle'), 2400)
    } catch { setState('error') }
  }
  return (
    <div className="card p-5 sm:p-6">
      <textarea value={body} onChange={(e) => { setBody(e.target.value); if (state !== 'idle') setState('idle') }} rows={3} maxLength={400}
        placeholder={layer === 'helped' ? 'Something small that helped you today…' : 'Your answer to this week’s question…'}
        className="w-full resize-none bg-transparent text-[1.1rem] placeholder:text-muted/70 focus:outline-none" />
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-3">
        <label className="flex items-center gap-2 text-[0.9rem] text-muted">posting as
          <input value={name} onChange={(e) => setName(e.target.value.slice(0, 40))} className="w-36 rounded-full border border-line bg-bg/60 px-3 py-1.5 text-ink focus:border-accent focus:outline-none" />
          <button onClick={() => setName(randomName())} className="tap inline-flex items-center justify-center rounded-full" aria-label="New random name"><RefreshCw size={15} /></button>
        </label>
        <span className="flex items-center gap-3"><span className="font-mono text-xs text-muted">{body.length}/400</span>
          <button ref={btn} onClick={send} disabled={body.trim().length < 3} className="btn btn-accent disabled:opacity-40">Release a lantern ✦</button></span>
      </div>
      <AnimatePresence mode="wait">
        {state === 'crisis' && <motion.div key="c" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="mt-4">
          <p className="mb-3 text-[0.95rem]">We haven’t posted this. It sounds like you’re going through something really painful, and you deserve more than a wall of strangers right now.</p>
          <CrisisCard compact />
        </motion.div>}
        {state === 'blocked' && <motion.p key="b" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="mt-3 text-[0.92rem] text-alert">This space can’t include harsh words, medication doses or descriptions of harm. Could you say it another way?</motion.p>}
        {state === 'error' && <motion.p key="e" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="mt-3 text-[0.92rem] text-alert">That didn’t send. Please try again in a moment.</motion.p>}
        {state === 'sent' && <motion.p key="s" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="serif ital mt-3 text-[1.2rem] text-accent">Your lantern is up. Thank you for sharing.</motion.p>}
      </AnimatePresence>
    </div>
  )
}

export default function Community() {
  const [layer, setLayer] = useState<Layer>('helped')
  const [posts, setPosts] = useState<Post[]>([])
  const [live, setLive] = useState(false)
  const [sort, setSort] = useState<'new' | 'loved'>('new')
  const [launch, setLaunch] = useState<{ x: number; y: number; k: number } | null>(null)
  const [fresh, setFresh] = useState<string | null>(null)
  const shown = sort === 'new' ? posts : [...posts].sort((a, b) => b.hearts - a.hearts)
  const wp = weekPrompt()
  useEffect(() => {
    let alive = true
    listPosts(layer).then((r) => { if (alive) { setPosts(r.posts); setLive(r.live) } })
    const off = subscribe(layer, (p) => setPosts((x) => (x.some((y) => y.id === p.id) ? x : [p, ...x])))
    return () => { alive = false; off() }
  }, [layer])

  return (
    <>
      {launch && <LanternRise key={launch.k} x={launch.x} y={launch.y} onDone={() => setLaunch(null)} />}
      <RoomHero n="05" label="Community" art="community" bg="#1f3a33" fg="#eae5d8" title="Lanterns from people like you"
        purpose="Small wins and gentle answers, shared under a made-up name. Read, add your own, and send a ♡ when something helps." />
      <section className="mx-auto max-w-[84rem] px-5 py-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Tabs id="layer" value={layer} onChange={setLayer} tabs={[{ key: 'helped', label: 'What helped me today' }, { key: 'checkin', label: 'Weekly check-in' }]} />
          <span className="label flex items-center gap-2">
            <motion.span className={`inline-block h-2 w-2 rounded-full ${live ? 'bg-accent' : 'bg-glow'}`} animate={{ opacity: [1, 0.3, 1] }} transition={{ duration: 2, repeat: Infinity }} />
            {live ? 'live · shared with everyone' : 'preview · posts stay on this device'}
          </span>
        </div>

        <AnimatePresence mode="wait">
          <motion.div key={layer} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.6, ease: EXHALE }} className="mt-8 grid gap-8 lg:grid-cols-[0.85fr_1.4fr]">
            <div className="space-y-5 lg:sticky lg:top-28 lg:self-start">
              {layer === 'checkin' ? (
                <div className="rounded-[2rem] bg-accent p-6 text-on-accent">
                  <p className="font-mono text-[0.72rem] tracking-[0.16em] uppercase opacity-80">this week’s question · new every monday</p>
                  <p className="serif mt-3 text-[1.9rem] leading-tight">{wp.text}</p>
                </div>
              ) : (
                <div><h2 className="text-[2.4rem] leading-tight">Tiny wins <span className="ital text-accent">count.</span></h2>
                  <p className="mt-3 text-muted">Ate breakfast, opened the curtains, sent a message. Share what helped, so it can help someone else.</p></div>
              )}
              <Composer layer={layer} promptId={layer === 'checkin' ? wp.id : null} onPosted={(p, at) => { setLaunch({ ...at, k: Date.now() }); setFresh(p.id); setTimeout(() => setPosts((x) => [p, ...x]), 5200) }} />
              <p className="text-[0.85rem] text-muted">House rules: be kind, no advice about medication, no descriptions of harm. Posts that sound like someone is in crisis are not published. The writer is shown helplines instead.</p>
            </div>
            <div>
              <div className="mb-4 flex items-center justify-between gap-3">
                <p className="label">{posts.length} lantern{posts.length === 1 ? '' : 's'} lit</p>
                <div className="flex gap-1 rounded-full border border-line p-1">
                  {(['new', 'loved'] as const).map((k) => (
                    <button key={k} onClick={() => setSort(k)} className={`relative tap rounded-full px-4 text-[0.85rem] ${sort === k ? 'text-on-accent' : 'text-muted'}`}>
                      {sort === k && <motion.span layoutId="sort" className="absolute inset-0 rounded-full bg-accent" />}<span className="relative">{k === 'new' ? 'Newest' : 'Most ♡'}</span>
                    </button>
                  ))}
                </div>
              </div>
              <div className="columns-1 gap-4 sm:columns-2">
              <AnimatePresence>{shown.map((p, i) => <Lantern key={p.id} p={p} i={i} fresh={p.id === fresh} />)}</AnimatePresence>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </section>
      <NextRoom from="/community" />
    </>
  )
}
