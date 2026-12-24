import { Ico } from '../components/Ico'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, LayoutGroup } from 'motion/react'
import { motion } from '../utils/loop'
import { Search, PenLine, MessageCircle, EyeOff, Eye } from 'lucide-react'
import { RoomHero } from '../components/RoomHero'
import { NextRoom } from '../components/NextRoom'
import { EXHALE, LIQUID } from '../utils/motion'
import { local } from '../services/store'
import { randomName, weekPrompt } from '../services/community'
import { SPACES, deleteThread, isLive, listThreads, me, reported, subscribe, hiddenSpaces, setHiddenSpaces, type Space, type Thread } from '../services/forum'
import { StatusBadge } from '../sections/forum/care'
import { LanternRise } from '../sections/LanternRise'
import { ThreadView } from '../sections/forum/ThreadView'
import { NewThread } from '../sections/forum/NewThread'
import { Avatar, Pill, Toast, since } from '../sections/forum/bits'

type Sort = 'latest' | 'support' | 'unanswered'

/* A post rises into place a moment after the one above it, and a line in its topic's colour runs down its edge as it lands.
   `link` ties the card to its open panel. It belongs to this visit to the list only: with one name for every visit, a post that
   appears in two lists would fly from its old place to its new one, over the others. */
function ThreadCard({ t, i, link, shown, fresh, mine, onOpen }: { t: Thread; i: number; link: string; shown: boolean; fresh: boolean; mine: boolean; onOpen: () => void }) {
  const s = SPACES.find((x) => x.key === t.space)!
  const wait = Math.min(i, 7) * 0.085
  const total = t.counts.heart + t.counts.alone + t.counts.calm
  return (
    <motion.li initial={{ opacity: 0, y: 44, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.75, ease: EXHALE, delay: wait, opacity: { duration: 0.45, ease: 'easeOut', delay: wait } }}>
      <motion.button onClick={onOpen} whileHover={{ y: -3 }} whileTap={{ scale: 0.985 }} transition={{ duration: 0.5, ease: EXHALE }}
        data-cursor="read" className="tilt group relative isolate block w-full rounded-[1.6rem] p-5 text-left sm:p-6">
        {/* the card's background is its own shape, so it alone can grow into the open thread */}
        <motion.span aria-hidden layoutId={link} layoutDependency={shown} transition={{ duration: 0.5, ease: [0.4, 0, 0.2, 1] }}
          className="absolute inset-0 -z-10 border border-line bg-surface transition-colors duration-500 group-hover:border-ink/25" style={{ borderRadius: 25.6 }} />
        <span aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden rounded-[1.6rem]"><span className="absolute inset-y-0 left-0 w-1 origin-top scale-y-0 transition-transform duration-700 ease-[var(--ease-exhale)] group-hover:scale-y-100" style={{ background: s.c }} /><span className="post-edge" style={{ background: s.c, animationDelay: `${wait + 0.18}s` }} /></span>
        {fresh && <motion.span aria-hidden className="pointer-events-none absolute inset-0 rounded-[1.6rem] border-2 border-glow" initial={{ opacity: 1 }} animate={{ opacity: [1, 0.3, 1, 0] }} transition={{ duration: 3 }} />}
        <div className="flex flex-wrap items-center gap-2.5">
          <Avatar name={t.pseudonym} size={30} />
          <span className="text-[0.9rem] font-semibold">{t.pseudonym}</span>
          <span className="font-mono text-[0.72rem] text-muted">{since(t.created_at)}{t.edited_at ? ' · edited' : ''}{t.example ? ' · example' : ''}</span>
          <span className="ml-auto"><Pill c={s.c}><Ico n={s.g} lead />{s.t}</Pill></span>
        </div>
        <h3 className="mt-3 text-[1.45rem] leading-snug transition-colors duration-500 group-hover:text-accent sm:text-[1.65rem]">{t.title}</h3>
        {mine && t.status && t.status !== 'published' && <div className="mt-2"><StatusBadge status={t.status} /></div>}
        {t.cw && !mine ? <p className="mt-1.5 inline-flex items-center gap-1.5 text-[0.92rem] text-muted"><EyeOff size={14} />Content warning · open to read</p>
          : <p className="mt-1.5 line-clamp-2 text-[0.98rem] text-muted">{t.body}</p>}
        <div className="mt-4 flex items-center gap-4 font-mono text-[0.78rem] text-muted">
          <span className="inline-flex items-center gap-1.5"><MessageCircle size={14} />{t.reply_count} {t.reply_count === 1 ? 'reply' : 'replies'}</span>
          <span className="inline-flex items-center gap-1.5" aria-label={`${total} kind reactions`}><Ico n="heart" size={14} />{total}</span>
          {t.reply_count === 0 && <span className="rounded-full bg-glow/20 px-2 text-glow-ink">waiting for a reply</span>}
          <span className="ml-auto translate-x-0 opacity-0 transition-all duration-500 group-hover:translate-x-1 group-hover:opacity-100">open →</span>
        </div>
      </motion.button>
    </motion.li>
  )
}

export default function Community() {
  const [threads, setThreads] = useState<Thread[]>([])
  const [loaded, setLoaded] = useState(false)
  const [myId, setMyId] = useState('')
  const [space, setSpace] = useState<Space | 'all'>('all')
  const [sort, setSort] = useState<Sort>('latest')
  const [q, setQ] = useState('')
  const [open, setOpen] = useState<string | null>(null)
  const [composing, setComposing] = useState(false)
  const [pseudonym, setPseudonymState] = useState(() => local.get('pseudonym', '') || randomName())
  const [launch, setLaunch] = useState<{ x: number; y: number; k: number; then: string } | null>(null)
  const [fresh, setFresh] = useState<string | null>(null)
  const [hidden, setHidden] = useState<Set<string>>(new Set())
  const [hideSp, setHideSp] = useState<Set<Space>>(() => hiddenSpaces())
  const [hideOpen, setHideOpen] = useState(false)
  const toggleSp = (k: Space) => setHideSp((h) => { const n = new Set(h); if (n.has(k)) n.delete(k); else n.add(k); setHiddenSpaces(n); return n })
  const [toast, setToast] = useState<{ msg: string; undo?: () => void } | null>(null)
  const wp = weekPrompt()

  const setPseudonym = (n: string) => { setPseudonymState(n); local.set('pseudonym', n) }
  const refresh = useCallback(() => listThreads().then((t) => { setThreads(t); setLoaded(true) }), [])
  useEffect(() => { me().then(setMyId); refresh(); return subscribe(refresh) }, [refresh])
  /* Another space or order is a new visit: the old list fades out whole, then the new one arrives post by post.
     In the gap between them, a page that was scrolled far down a long list goes back to where the list starts. */
  const visit = `${space}-${sort}`, link = (id: string) => `thread-${visit}-${id}`
  const col = useRef<HTMLDivElement>(null)
  const settle = () => { const top = col.current?.getBoundingClientRect().top ?? 112; if (top < 96) scrollTo({ top: scrollY + top - 112, behavior: 'instant' }) }

  const rep = reported()
  const visible = useMemo(() => {
    let l = threads.filter((t) => !hidden.has(t.id) && !rep.has(t.id))
    if (space !== 'all') l = l.filter((t) => t.space === space)
    else l = l.filter((t) => !hideSp.has(t.space))
    if (q.trim()) { const n = q.toLowerCase(); l = l.filter((t) => (t.title + ' ' + t.body + ' ' + t.pseudonym).toLowerCase().includes(n)) }
    if (sort === 'support') l = [...l].sort((a, b) => (b.counts.heart + b.counts.alone + b.counts.calm) - (a.counts.heart + a.counts.alone + a.counts.calm))
    if (sort === 'unanswered') l = [...l].sort((a, b) => a.reply_count - b.reply_count)
    return l
  }, [threads, hidden, space, q, sort, rep, hideSp])
  const pinned = (space === 'all' || space === 'checkin') && !q
  const count = (s: Space) => threads.filter((t) => t.space === s && !hidden.has(t.id)).length
  const current = threads.find((t) => t.id === open) ?? null

  const removeThread = (t: Thread) => {
    setOpen(null); setHidden((h) => new Set([...h, t.id]))
    let undone = false
    setToast({ msg: 'Post deleted', undo: () => { undone = true; setHidden((h) => { const n = new Set(h); n.delete(t.id); return n }) } })
    setTimeout(() => { if (!undone) { deleteThread(t.id).catch(() => {}); setThreads((x) => x.filter((y) => y.id !== t.id)) } }, 5200)
  }

  return (
    <>
      {launch && <LanternRise key={launch.k} x={launch.x} y={launch.y} onDone={() => { const id = launch.then; setLaunch(null); setOpen(id) }} />}
      <RoomHero n="05" label="Community" art="community" bg="#1f3a33" fg="#eae5d8" title="A kinder kind of forum"
        purpose="Start a thread, reply, react and look out for each other under a made-up name. Edit or delete anything you post, any time." />

      <section className="mx-auto grid max-w-[84rem] grid-cols-[minmax(0,1fr)] gap-8 px-5 py-10 lg:grid-cols-[17rem_minmax(0,1fr)]">
        <aside className="min-w-0 space-y-6 lg:sticky lg:top-28 lg:self-start">
          <motion.button onClick={() => setComposing(true)} whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }} className="btn btn-accent h-14 w-full text-base"><PenLine size={18} />Start a thread</motion.button>
          <LayoutGroup>
            <nav aria-label="Spaces" className="-mx-5 flex gap-1 overflow-x-auto px-5 pb-1 [scrollbar-width:none] lg:mx-0 lg:flex-col lg:overflow-visible lg:px-0">
              {[{ key: 'all' as const, t: 'All spaces', g: 'all' as const, c: '#1d2320' }, ...SPACES].map((s) => (
                <button key={s.key} onClick={() => setSpace(s.key)} aria-pressed={space === s.key}
                  className={`tap relative flex shrink-0 items-center gap-3 rounded-2xl px-3 py-2 text-left text-[0.95rem] whitespace-nowrap transition-colors duration-500 ${space === s.key ? 'text-ink' : 'text-muted hover:text-ink'}`}>
                  {space === s.key && <motion.span layoutId="space" className="absolute inset-0 rounded-2xl border border-line bg-surface" transition={LIQUID} />}
                  <span className="relative grid h-7 w-7 place-items-center rounded-full text-[0.8rem] text-[#fff6ec]" style={{ background: s.c }}><Ico n={s.g} size={15} /></span>
                  <span className="relative flex-1">{s.t}</span>
                  <span className="relative font-mono text-[0.72rem] text-muted">{s.key === 'all' ? threads.filter((t) => !hidden.has(t.id)).length : count(s.key)}</span>
                </button>
              ))}
            </nav>
          </LayoutGroup>
          <div>
            <button type="button" onClick={() => setHideOpen((o) => !o)} aria-expanded={hideOpen} className="tap inline-flex items-center gap-2 text-[0.88rem] text-muted hover:text-ink">
              <EyeOff size={15} />Hide topics{hideSp.size ? ` · ${hideSp.size} hidden` : ''}
            </button>
            <AnimatePresence>
              {hideOpen && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.4, ease: EXHALE }} className="overflow-hidden">
                  <p className="mt-1 text-[0.82rem] text-muted">Hidden spaces won’t show in “All spaces”. Saved on this device.</p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {SPACES.map((sp) => {
                      const off = hideSp.has(sp.key)
                      return (
                        <motion.button key={sp.key} type="button" whileTap={{ scale: 0.95 }} aria-pressed={off} onClick={() => toggleSp(sp.key)}
                          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[0.82rem] transition-colors duration-300 ${off ? 'border-line text-muted line-through' : 'border-line bg-surface'}`}>
                          {off ? <EyeOff size={13} /> : <Eye size={13} />}{sp.t}
                        </motion.button>
                      )
                    })}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          <div className="hidden space-y-3 text-[0.85rem] text-muted lg:block">
            <p className="label flex items-center gap-2"><motion.span className={`inline-block h-2 w-2 rounded-full ${isLive() ? 'bg-accent' : 'bg-glow'}`} animate={{ opacity: [1, 0.3, 1] }} transition={{ duration: 2, repeat: Infinity }} />{isLive() ? 'live · shared with everyone' : 'preview · stays on this device'}</p>
            <p>Posting as <strong className="text-ink">{pseudonym}</strong>. Change it when you post.</p>
            <p>House rules: be kind. No advice on medication, no descriptions of harm. Report anything that feels wrong.</p>
          </div>
        </aside>

        {/* never shorter than the screen on a computer, so the topics beside it stay where they are when a list is short */}
        <div ref={col} className="min-w-0 lg:min-h-[calc(100svh-9rem)]">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <label className="relative flex-1">
              <Search size={17} className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-muted" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search threads…" aria-label="Search threads"
                className="h-12 w-full rounded-full border border-line bg-surface pr-4 pl-11 placeholder:text-muted/70 focus:border-accent focus:outline-none" />
            </label>
            <div className="flex gap-1 rounded-full border border-line bg-surface p-1">
              {(['latest', 'support', 'unanswered'] as Sort[]).map((k) => (
                <button key={k} onClick={() => setSort(k)} className={`relative tap rounded-full px-3.5 text-[0.85rem] whitespace-nowrap ${sort === k ? 'text-on-accent' : 'text-muted'}`}>
                  {sort === k && <motion.span layoutId="fsort" className="absolute inset-0 rounded-full bg-accent" transition={LIQUID} />}
                  <span className="relative">{k === 'latest' ? 'Latest' : k === 'support' ? 'Most support' : 'Unanswered'}</span>
                </button>
              ))}
            </div>
          </div>

          <AnimatePresence mode="wait" onExitComplete={settle}>
          <motion.div key={visit} exit={{ opacity: 0, y: -8, transition: { duration: 0.18, ease: 'easeIn' } }}>
          {pinned && (
            <motion.div initial={{ opacity: 0, y: 30, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.7, ease: EXHALE }}
              className="relative mt-6 overflow-hidden rounded-[1.8rem] bg-accent p-6 text-on-accent sm:p-7">
              <motion.span aria-hidden className="absolute -top-16 -right-16 h-56 w-56 rounded-full bg-[radial-gradient(circle,rgba(233,180,140,0.5),transparent_65%)]" animate={{ scale: [1, 1.15, 1] }} transition={{ duration: 6, repeat: Infinity }} />
              <p className="relative font-mono text-[0.72rem] tracking-[0.16em] uppercase opacity-80">pinned · this week’s check-in · new every monday</p>
              <p className="serif relative mt-2 max-w-[32ch] text-[1.7rem] leading-tight">{wp.text}</p>
              <button onClick={() => { setSpace('checkin'); setComposing(true) }} className="btn relative mt-4 bg-on-accent text-accent">Answer this week’s question</button>
            </motion.div>
          )}

          <ul className="mt-6 space-y-3">
            {!loaded && [0, 1, 2].map((k) => <li key={k} className="h-36 animate-pulse rounded-[1.6rem] bg-surface" />)}
            {visible.map((t, i) => <ThreadCard mine={t.author === myId} key={t.id} t={t} i={pinned ? i + 1 : i} link={link(t.id)} shown={open === t.id} fresh={t.id === fresh} onOpen={() => setOpen(t.id)} />)}
          </ul>
          {loaded && visible.length === 0 && (
            <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: EXHALE, delay: pinned ? 0.085 : 0 }} className="mt-6 rounded-[1.6rem] border border-dashed border-line p-10 text-center">
              <p className="serif ital text-[1.6rem]">{q ? 'Nothing matches that yet.' : 'This space is quiet for now.'}</p>
              <button onClick={() => setComposing(true)} className="btn btn-ghost mt-4">Start the first thread</button>
            </motion.div>
          )}
          </motion.div>
          </AnimatePresence>
        </div>
      </section>

      {/* the post panel, the composer and the toast live on the page body, so they are placed against the screen and sit above the top bar */}
      {createPortal(<>
      <AnimatePresence>
        {current && myId && <ThreadView key={current.id} link={link(current.id)} thread={current} myId={myId} pseudonym={pseudonym} onClose={() => setOpen(null)}
          onChanged={(t) => setThreads((x) => x.map((y) => (y.id === t.id ? t : y)))} onDelete={removeThread} />}
      </AnimatePresence>
      <AnimatePresence>
        {composing && <NewThread initialSpace={space === 'all' ? null : space} pseudonym={pseudonym} setPseudonym={setPseudonym} onClose={() => setComposing(false)}
          onPosted={(t, at) => { setComposing(false); setThreads((x) => [t, ...x]); setFresh(t.id); setLaunch({ ...at, k: Date.now(), then: t.id }) }} />}
      </AnimatePresence>
      <AnimatePresence>{toast && <Toast key={toast.msg} msg={toast.msg} onUndo={toast.undo} onClose={() => setToast(null)} />}</AnimatePresence>
      </>, document.body)}
      <NextRoom from="/community" />
    </>
  )
}
