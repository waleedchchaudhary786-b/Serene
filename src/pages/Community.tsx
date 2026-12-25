import { Ico } from '../components/Ico'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { createPortal } from 'react-dom'
import { AnimatePresence, LayoutGroup } from 'motion/react'
import { motion } from '../utils/loop'
import { Search, PenLine, MessageCircle, EyeOff, Eye, X, Bookmark } from 'lucide-react'
import { RoomHero } from '../components/RoomHero'
import { NextRoom } from '../components/NextRoom'
import { EXHALE, LIQUID } from '../utils/motion'
import { local } from '../services/store'
import { randomName, weekPrompt } from '../services/community'
import { SPACES, deleteThread, isLive, listThreads, me, reported, subscribe, hiddenSpaces, setHiddenSpaces, REACTIONS } from '../services/forum'
import { StatusBadge } from '../sections/forum/care'
import { Lantern, LanternRise } from '../sections/LanternRise'
import { ThreadView } from '../sections/forum/ThreadView'
import { SaveThread, useSaved } from '../sections/forum/saved'
import { NewThread, draft } from '../sections/forum/NewThread'
import { CastMeet, Hills } from '../sections/forum/Cast'
import { Avatar, Pill, Toast, since } from '../sections/forum/bits'


const OWN: any[] = [
    { key: 'mine', t: 'Your threads', g: 'lantern', d: 'Everything you have posted, in one place.', c: '#4e7565' },
    { key: 'saved', t: 'Saved threads', I: Bookmark, d: 'Threads you kept to come back to. Only you can see this list.', c: '#c98b6b' },
  ]


function SpaceHead({ sp: e, onStart: t }: any) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.7, ease: EXHALE }}
      className="cm-head mt-6"
      style={{ '--sc': e.c } as any}
    >
      <span aria-hidden className="cm-sun" />
      <Hills />
      <div className="cm-head-in">
        <span aria-hidden className="cm-badge">
          {e.I ? <e.I size={24} /> : <Ico n={e.g} size={26} />}
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="serif text-[1.7rem] leading-tight" style={{ color: 'inherit' }}>
            {e.t}
          </h2>
          <p className="mt-1 text-[0.95rem] opacity-85">{e.d}</p>
        </div>
        {t && (
          <button type="button" onClick={t} className="btn" style={{ background: '#f6eee0', color: '#1d2320' }}>
            Start a thread here
          </button>
        )}
      </div>
    </motion.div>
  )
}











/* A post rises into place a moment after the one above it, and a line in its topic's colour runs down its edge as it lands.
   `link` ties the card to its open panel. It belongs to this visit to the list only: with one name for every visit, a post that
   appears in two lists would fly from its old place to its new one, over the others. */
function ThreadCard({ t, i, link, shown, fresh, mine, onOpen }: any) {
  let s = (SPACES as any[]).find((x) => x.key === t.space),
    wait = Math.min(i, 7) * 0.085,
    total = t.counts.heart + t.counts.alone + t.counts.calm
  return (
    <motion.li
      className="cm-li relative"
      initial={{ opacity: 0, y: 44, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.75, ease: EXHALE, delay: wait, opacity: { duration: 0.45, ease: 'easeOut', delay: wait } }}
    >
      <motion.button
        onClick={onOpen}
        whileHover={{ y: -3 }}
        whileTap={{ scale: 0.985 }}
        transition={{ duration: 0.5, ease: EXHALE }}
        data-cursor="read"
        className="tilt group relative isolate block w-full rounded-[1.6rem] p-5 text-start sm:p-6"
      >
        <motion.span
          aria-hidden
          layoutId={link}
          layoutDependency={shown}
          transition={{ duration: 0.5, ease: [0.4, 0, 0.2, 1] }}
          className="absolute inset-0 -z-10 border border-line bg-surface transition-colors duration-500 group-hover:border-ink/25"
          style={{ borderRadius: 25.6 }}
        />
        <span aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden rounded-[1.6rem]">
          <span
            className="absolute inset-y-0 left-0 w-1 origin-top scale-y-0 transition-transform duration-700 ease-[var(--ease-exhale)] group-hover:scale-y-100"
            style={{ background: s.c }}
          />
          <span className="post-edge" style={{ background: s.c, animationDelay: `${wait + 0.18}s` }} />
        </span>
        {fresh && (
          <motion.span
            aria-hidden
            className="pointer-events-none absolute inset-0 rounded-[1.6rem] border-2 border-glow"
            initial={{ opacity: 1 }}
            animate={{ opacity: [1, 0.3, 1, 0] }}
            transition={{ duration: 3 }}
          />
        )}
        <div className="flex flex-wrap items-center gap-2.5">
          <Avatar name={t.pseudonym} size={40} />
          <span className="text-[0.9rem] font-semibold">{t.pseudonym}</span>
          <span className="font-mono text-[0.72rem] text-muted">
            {since(t.created_at)}
            {t.edited_at ? ' · edited' : ''}
            {t.example ? ' · example' : ''}
          </span>
          <span className="ml-auto">
            <Pill c={s.c}>{s.t}</Pill>
          </span>
        </div>
        <h3 className="mt-3 text-[1.45rem] leading-snug transition-colors duration-500 group-hover:text-accent sm:text-[1.65rem]">{t.title}</h3>
        {mine && t.status && t.status !== 'published' && (
          <div className="mt-2">
            <StatusBadge status={t.status} />
          </div>
        )}
        {t.cw && !mine ? (
          <p className="mt-1.5 inline-flex items-center gap-1.5 text-[0.92rem] text-muted">
            <EyeOff size={14} />
            Content warning · open to read
          </p>
        ) : (
          <p className="mt-1.5 line-clamp-2 text-[0.98rem] text-muted">{t.body}</p>
        )}
        <div className="cm-meta mt-4 flex items-center gap-4 font-mono text-[0.78rem] text-muted">
          <span className="inline-flex items-center gap-1.5">
            <MessageCircle size={14} />
            {t.reply_count} {t.reply_count === 1 ? 'reply' : 'replies'}
          </span>
          <span className="inline-flex items-center gap-1.5" aria-label={`${total} kind reactions`} role="img">
            {total
              ? REACTIONS.filter((t_3: any) => t.counts[t_3.k] > 0).map((t_4: any) => (
                  <span key={t_4.k} title={t_4.t} className="cm-re">
                    <Ico n={t_4.g} size={14} />
                    {t.counts[t_4.k]}
                  </span>
                ))
              : [<Ico key={'h'} n="heart" size={14} />, total]}
          </span>
          {t.reply_count === 0 && <span className="rounded-full bg-glow/20 px-2 text-glow-ink">waiting for a reply</span>}
          <span className="ml-auto translate-x-0 opacity-0 transition-all duration-500 group-hover:translate-x-1 group-hover:opacity-100">open →</span>
        </div>
      </motion.button>
      <SaveThread id={t.id} className="cm-save" />
    </motion.li>
  )
}

export default function Community() {
  const sent = useLocation() // search can send someone straight to one space
  useEffect(() => { const s = (sent.state as any)?.space; if (!s) return; setSpace(s); const t = setTimeout(() => { const y = col.current?.getBoundingClientRect().top; if (y) scrollBy({ top: y - 110, behavior: 'smooth' }) }, 850); return () => clearTimeout(t) }, [sent.key]) // eslint-disable-line react-hooks/exhaustive-deps
  let [threads, setThreads] = useState<any>([]),
    [loaded, setLoaded] = useState(false),
    [myId, setMyId] = useState(''),
    [space, setSpace] = useState((sent.state as any)?.space ?? 'all'),
    [sort, setSort] = useState('latest'),
    [q, setQ] = useState(''),
    [open, setOpen] = useState<any>(null),
    [composing, setComposing] = useState(false),
    [pseudonym, setPseudonymState] = useState(() => local.get('pseudonym', '') || randomName()),
    [launch, setLaunch] = useState<any>(null),
    [fresh, setFresh] = useState<any>(null),
    [hidden, setHidden] = useState(new Set()),
    [hideSp, setHideSp] = useState(() => hiddenSpaces()),
    [hideOpen, setHideOpen] = useState(false),
    toggleSp = (k: any) =>
      setHideSp((h) => {
        let n = new Set(h)
        return n.has(k) ? n.delete(k) : n.add(k), setHiddenSpaces(n), n
      }),
    [toast, setToast] = useState<any>(null),
    wp = weekPrompt(),
    setPseudonym = (n: any) => {
      setPseudonymState(n), local.set('pseudonym', n)
    },
    refresh = useCallback(
      () =>
        listThreads().then((t) => {
          setThreads(t), setLoaded(true)
        }),
      []
    )
  ;useEffect(() => (me().then(setMyId), refresh(), subscribe(refresh)), [refresh])
  let visit = `${space}-${sort}`,
    link = (id: any) => `thread-${visit}-${id}`,
    col = useRef<any>(null),
    settle = () => {
      let top = col.current?.getBoundingClientRect().top ?? 112
      top < 96 && scrollTo({ top: scrollY + top - 112, behavior: 'instant' })
    },
    rep = reported(),
    cmK = useSaved(),
    visible = useMemo(() => {
      let l = threads.filter((t: any) => !hidden.has(t.id) && !rep.has(t.id))
      if (
        ((l =
          space === 'all'
            ? l.filter((t: any) => !hideSp.has(t.space))
            : space === 'mine'
            ? l.filter((e: any) => e.author === myId)
            : space === 'saved'
            ? l.filter((e: any) => cmK.includes(e.id))
            : l.filter((t: any) => t.space === space)),
        q.trim())
      ) {
        let n = q.toLowerCase()
        l = l.filter((t: any) => (t.title + ' ' + t.body + ' ' + t.pseudonym).toLowerCase().includes(n))
      }
      return (
        sort === 'support' && (l = [...l].sort((a, b) => b.counts.heart + b.counts.alone + b.counts.calm - (a.counts.heart + a.counts.alone + a.counts.calm))),
        sort === 'unanswered' && (l = l.filter((a: any) => !a.reply_count)),
        l
      )
    }, [threads, hidden, space, q, sort, rep, hideSp, myId, cmK]),
    pinned = (space === 'all' || space === 'checkin') && !q,
    count = (s: any) => threads.filter((t: any) => (s === 'mine' ? t.author === myId : s === 'saved' ? cmK.includes(t.id) : t.space === s) && !hidden.has(t.id)).length,
    empty: any[] = q
      ? ['Nothing matches that yet.', null, 'Clear search', () => setQ('')]
      : sort === 'unanswered' && (space === 'all' ? threads.length : count(space)) > 0
      ? ['Every thread here has a reply.', 'Nobody is waiting right now. That’s a good thing.', 'See the latest', () => setSort('latest')]
      : space === 'mine'
      ? ['You haven’t posted anything yet.', null, 'Start a thread', () => setComposing(true)]
      : space === 'saved'
      ? ['Nothing saved yet.', 'Tap the bookmark on any thread to keep it here.', 'Browse all spaces', () => setSpace('all')]
      : ['This space is quiet for now.', null, 'Start the first thread', () => setComposing(true)],
    current = threads.find((t: any) => t.id === open) ?? null,
    removeThread = (t: any) => {
      setOpen(null), setHidden((h) => new Set([...h, t.id]))
      let undone = false
      setToast({
        msg: 'Post deleted',
        undo: () => {
          ;(undone = true),
            setHidden((h) => {
              let n = new Set(h)
              return n.delete(t.id), n
            })
        },
      }),
        setTimeout(() => {
          undone || (deleteThread(t.id).catch(() => {}), setThreads((x: any) => x.filter((y: any) => y.id !== t.id)))
        }, 5200)
    }
  return (
    <>
      <RoomHero
        n="05"
        label="Community"
        art="community"
        bg="#1f3a33"
        fg="#eae5d8"
        title="A kinder kind of forum"
        purpose="Start a thread, reply, react and look out for each other under a made-up name. Edit or delete anything you post, any time."
      />
      <CastMeet name={pseudonym} setName={setPseudonym} />
      <section className="mx-auto grid max-w-[84rem] grid-cols-[minmax(0,1fr)] gap-8 px-5 py-10 lg:grid-cols-[17rem_minmax(0,1fr)]">
        <aside className="min-w-0 space-y-6 lg:sticky lg:top-28 lg:self-start">
          <motion.button onClick={() => setComposing(true)} whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }} className="btn btn-accent h-14 w-full text-base">
            <PenLine size={18} />
            Start a thread
          </motion.button>
          <LayoutGroup>
            <nav aria-label="Spaces" className="cm-spaces border border-line bg-surface">
              <svg viewBox="0 0 272 140" preserveAspectRatio="none" aria-hidden="true" className="cm-land">
                <path className="cm-far" d="M0 24C34 4 74 6 112 18S196 30 226 14 260 6 272 10V140H0Z" />
                <path className="cm-near" d="M0 88C46 68 92 90 146 82S232 68 272 80V140H0Z" />
              </svg>
              {[{ key: 'all', t: 'All spaces', g: 'all', c: '#6a4430' }, ...SPACES, ...OWN].map((s) => (
                <button
                  key={s.key}
                  type="button"
                  onClick={(e) => {
                    setSpace(s.key)
                    let n = e.currentTarget,
                      r: any = n.parentElement
                    r.scrollTo({ left: n.offsetLeft - (r.clientWidth - n.offsetWidth) / 2, behavior: 'smooth' })
                  }}
                  aria-pressed={space === s.key}
                  className={`cm-sp tap relative flex shrink-0 items-center text-start text-[0.95rem] whitespace-nowrap transition-colors duration-500 ${
                    s.key === 'mine' ? 'cm-own' : ''
                  } ${space === s.key ? 'font-semibold text-ink' : 'text-muted hover:text-ink'}`}
                >
                  {space === s.key && <motion.span layoutId="space" style={{ borderRadius: 18 }} className="cm-pick absolute inset-0" transition={LIQUID} />}
                  <span aria-hidden className="cm-ic" style={{ '--sc': s.c } as any}>
                    {s.I ? <s.I size={14} /> : <Ico n={s.g} size={15} />}
                  </span>
                  <span className="relative flex-1">{s.t}</span>
                  <span className="cm-n relative font-mono text-[0.72rem]">
                    {s.key === 'all' ? threads.filter((t: any) => !hidden.has(t.id)).length : count(s.key)}
                  </span>
                </button>
              ))}
            </nav>
          </LayoutGroup>
          <div>
            <motion.button
              type="button"
              onClick={() => setHideOpen((o) => !o)}
              aria-expanded={hideOpen}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.96 }}
              className={`tap relative isolate inline-flex items-center gap-2 overflow-hidden rounded-full border bg-surface px-4 py-2 text-[0.88rem] font-semibold transition-colors duration-500 ${hideOpen ? 'border-accent text-on-accent' : 'border-line text-muted hover:border-accent hover:text-ink'}`}
            >
              <motion.span aria-hidden className="absolute inset-0 -z-10 rounded-full bg-accent" initial={false} animate={{ opacity: hideOpen ? 1 : 0, scale: hideOpen ? 1 : 0.6 }} transition={{ duration: 0.45, ease: EXHALE }} />
              {/* the eye opens and shuts with the list, and blinks now and then */}
              <motion.span key={hideOpen ? 'eye-open' : 'eye-shut'} aria-hidden className="grid shrink-0 place-items-center" initial={{ scaleY: 0.1 }} animate={{ scaleY: 1 }} transition={{ duration: 0.55, ease: EXHALE }}>
                <motion.span className="grid place-items-center" animate={{ scaleY: [1, 1, 0.1, 1] }} transition={{ duration: 4.5, times: [0, 0.93, 0.965, 1], repeat: Infinity, ease: 'easeInOut' }}>{hideOpen ? <Eye size={17} /> : <EyeOff size={17} />}</motion.span>
              </motion.span>
              <span>Hide topics{hideSp.size ? ` · ${hideSp.size} hidden` : ''}</span>
              <span aria-hidden className="grid place-items-center"><PenLine size={15} /></span>
            </motion.button>
            <AnimatePresence>
              {hideOpen && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.4, ease: EXHALE }}
                  className="overflow-hidden"
                >
                  <p className="mt-3 text-[0.82rem] text-muted">Hidden spaces won’t show in “All spaces”. Saved on this device.</p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {SPACES.map((sp, idx) => {
                      let off = hideSp.has(sp.key)
                      return (
                        <motion.button
                          key={sp.key}
                          type="button"
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ opacity: { duration: 0.35, delay: 0.08 + idx * 0.04 }, y: { duration: 0.45, ease: EXHALE, delay: 0.08 + idx * 0.04 } }}
                          whileTap={{ scale: 0.95 }}
                          aria-pressed={off}
                          onClick={() => toggleSp(sp.key)}
                          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[0.82rem] transition-colors duration-300 ${
                            off ? 'border-line text-muted line-through' : 'border-line bg-surface'
                          }`}
                        >
                          {off ? <EyeOff size={13} /> : <Eye size={13} />}
                          {sp.t}
                        </motion.button>
                      )
                    })}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          <div className="hidden space-y-3 text-[0.85rem] text-muted lg:block">
            <p className="label flex items-center gap-2">
              <motion.span
                className={`inline-block h-2 w-2 rounded-full ${isLive() ? 'bg-accent' : 'bg-glow'}`}
                animate={{ opacity: [1, 0.3, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
              />
              {isLive() ? 'live · shared with everyone' : 'preview · stays on this device'}
            </p>
            <p>
              {'Posting as '}
              <strong className="text-ink">{pseudonym}</strong>. Change it when you post.
            </p>
            <p>House rules: be kind. No advice on medication, no descriptions of harm. Report anything that feels wrong.</p>
          </div>
        </aside>
        <div ref={col} className="min-w-0 lg:min-h-[calc(100svh-9rem)]">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <label className="relative flex-1">
              <Search size={17} className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-muted" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search threads…"
                aria-label="Search threads"
                className="cm-q h-12 w-full rounded-full border border-line bg-surface pr-4 pl-11 placeholder:text-muted/70 focus:border-accent focus:outline-none"
              />
              {q && (
                <button
                  type="button"
                  onClick={() => setQ('')}
                  aria-label="Clear search"
                  className="cm-clear tap inline-flex items-center justify-center rounded-full text-muted hover:text-ink"
                >
                  <X size={16} />
                </button>
              )}
            </label>
            <div className="flex gap-1 rounded-full border border-line bg-surface p-1">
              {['latest', 'support', 'unanswered'].map((k) => (
                <button
                  key={k}
                  onClick={() => setSort(k)}
                  className={`relative tap rounded-full px-3.5 text-[0.85rem] whitespace-nowrap ${sort === k ? 'text-on-accent' : 'text-muted'}`}
                >
                  {sort === k && <motion.span layoutId="fsort" className="absolute inset-0 rounded-full bg-accent" transition={LIQUID} />}
                  <span className="relative">{k === 'latest' ? 'Latest' : k === 'support' ? 'Most support' : 'Unanswered'}</span>
                </button>
              ))}
            </div>
          </div>
          <AnimatePresence mode="wait" onExitComplete={settle}>
            <motion.div key={visit} exit={{ opacity: 0, y: -8, transition: { duration: 0.18, ease: 'easeIn' } }}>
              {!pinned && !q && <SpaceHead sp={[...SPACES, ...OWN].find((e) => e.key === space)} onStart={SPACES.some((e) => e.key === space) ? () => setComposing(true) : null} />}
              {pinned && (
                <motion.div
                  initial={{ opacity: 0, y: 30, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.7, ease: EXHALE }}
                  className="relative mt-6 overflow-hidden rounded-[1.8rem] bg-accent p-6 text-on-accent sm:p-7"
                >
                  <motion.span
                    aria-hidden
                    className="absolute -top-16 -right-16 h-56 w-56 rounded-full bg-[radial-gradient(circle,rgba(233,180,140,0.5),transparent_65%)]"
                    animate={{ scale: [1, 1.15, 1] }}
                    transition={{ duration: 6, repeat: Infinity }}
                  />
                  <Hills />
                  <p className="relative font-mono text-[0.72rem] tracking-[0.16em] uppercase opacity-80">pinned · this week’s check-in · new every monday</p>
                  <p className="serif relative mt-2 max-w-[32ch] text-[1.7rem] leading-tight">{wp.text}</p>
                  <div className="relative mt-4 flex flex-wrap gap-2">
                    <button
                      onClick={() => {
                        setSpace('checkin'), setComposing(true)
                      }}
                      className="btn bg-on-accent text-accent"
                    >
                      Answer this week’s question
                    </button>
                    {space !== 'checkin' && count('checkin') > 0 && (
                      <button type="button" onClick={() => setSpace('checkin')} className="cm-line btn text-on-accent">
                        Read the answers
                      </button>
                    )}
                  </div>
                </motion.div>
              )}
              <ul className="mt-6 space-y-3">
                {!loaded && [0, 1, 2].map((k) => <li key={k} className="h-36 animate-pulse rounded-[1.6rem] bg-surface" />)}
                {visible.map((t: any, i: any) => (
                  <ThreadCard
                    key={t.id}
                    mine={t.author === myId}
                    t={t}
                    i={pinned ? i + 1 : i}
                    link={link(t.id)}
                    shown={open === t.id}
                    fresh={t.id === fresh}
                    onOpen={() => setOpen(t.id)}
                  />
                ))}
              </ul>
              {loaded && visible.length === 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.7, ease: EXHALE, delay: pinned ? 0.085 : 0 }}
                  className="mt-6 rounded-[1.6rem] border border-dashed border-line p-10 text-center"
                >
                  <span aria-hidden className="cm-lamp">
                    <Lantern size={40} />
                  </span>
                  <p className="serif ital text-[1.6rem]">{empty[0]}</p>
                  {empty[1] && <p className="mt-1 text-[0.95rem] text-muted">{empty[1]}</p>}
                  <button type="button" onClick={empty[3]} className="btn btn-ghost mt-4">
                    {empty[2]}
                  </button>
                </motion.div>
              )}
            </motion.div>
          </AnimatePresence>
          <div className="cm-foot text-[0.85rem] text-muted">
            <p className="label">{isLive() ? 'live · shared with everyone' : 'preview · stays on this device'}</p>
            <p className="mt-2">House rules: be kind. No advice on medication, no descriptions of harm. Report anything that feels wrong.</p>
          </div>
        </div>
      </section>
      {createPortal(
        <>
          {launch && (
            <LanternRise
              key={launch.k}
              x={launch.x}
              y={launch.y}
              onDone={() => {
                let e = launch.then
                setLaunch(null), setOpen(e)
              }}
            />
          )}
          <AnimatePresence>
            {current && myId && (
              <ThreadView
                key={current.id}
                link={link(current.id)}
                thread={current}
                myId={myId}
                pseudonym={pseudonym}
                onClose={() => setOpen(null)}
                onChanged={(t: any) => setThreads((x: any) => x.map((y: any) => (y.id === t.id ? t : y)))}
                onDelete={removeThread}
              />
            )}
          </AnimatePresence>
          <AnimatePresence>
            {composing && (
              <NewThread
                initialSpace={SPACES.some((e) => e.key === space) ? space : null}
                pseudonym={pseudonym}
                setPseudonym={setPseudonym}
                onClose={() => {
                  setComposing(false), (draft.t.trim() || draft.b.trim()) && setToast({ msg: 'Draft kept until you close this page' })
                }}
                onPosted={(t: any, at: any) => {
                  setComposing(false), setThreads((x: any) => [t, ...x]), setFresh(t.id), setLaunch({ ...at, k: Date.now(), then: t.id })
                }}
              />
            )}
          </AnimatePresence>
          <AnimatePresence>{toast && <Toast key={toast.msg} msg={toast.msg} onUndo={toast.undo} onClose={() => setToast(null)} />}</AnimatePresence>
        </>,
        document.body
      )}
      <NextRoom from="/community" />
    </>
  )
}
