import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { X, CornerDownRight, Check, Flag } from 'lucide-react'
import { EXHALE, useMedia } from '../../utils/motion'
import { pauseScroll } from '../../components/SmoothScroll'
import { moderate } from '../../utils/safety'
import { needsCW, isLive, SPACES, createReply, deleteReply, editReply, editThread, hasReacted, listReplies, markHelpful, react, report, type Reply, type Thread } from '../../services/forum'
import { Avatar, Edited, GrowArea, Menu, Pill, ReactionBar, Toast, since } from './bits'
import { ChatSafeTips, CWBody, CWToggle, CrisisRoute, StatusBadge } from './care'

type Props = { thread: Thread; myId: string; pseudonym: string; onClose: () => void; onChanged: (t: Thread) => void; onDelete: (t: Thread) => void }

export function ThreadView({ thread, myId, pseudonym, onClose, onChanged, onDelete }: Props) {
  const [replies, setReplies] = useState<Reply[]>([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(false)
  const [title, setTitle] = useState(thread.title)
  const [body, setBody] = useState(thread.body)
  const [hidden, setHidden] = useState<Set<string>>(new Set())
  const [toast, setToast] = useState<{ msg: string; undo?: () => void } | null>(null)
  const [replyTo, setReplyTo] = useState<Reply | null>(null)
  const panel = useRef<HTMLDivElement>(null)
  const mine = thread.author === myId
  const space = SPACES.find((s) => s.key === thread.space)!
  const wide = useMedia('(min-width: 640px)')
  const reduce = useReducedMotion()
  // the page behind stays still while a thread is open
  useEffect(() => {
    const html = document.documentElement, was = html.style.overflow
    html.style.overflow = 'hidden'; pauseScroll(true)
    return () => { html.style.overflow = was; pauseScroll(false) }
  }, [])
  /* The panel moves as one whole transform, which the browser runs on the compositor, so it stays smooth on phones.
     Phones get a sheet that rises from the bottom, wider screens a panel that glides in from the side.
     Opening uses a long, soft settle. Closing is quicker and accelerates away, the way a sheet is pushed off. */
  const off = reduce ? 'translate(0px, 0px) scale(0.985)' : wide ? 'translate(calc(100% + 1.5rem), 0px) scale(1)' : 'translate(0px, 100%) scale(1)'
  const sheet = {
    shut: { opacity: reduce ? 0 : 1, transform: off },
    // closing keeps everything inside visible, so it reads as the same sheet being slid away
    gone: { opacity: reduce ? 0 : 1, transform: off, transition: { duration: reduce ? 0.25 : 0.46, ease: [0.4, 0, 0.8, 0.4] as const } },
    open: { opacity: 1, transform: 'translate(0px, 0px) scale(1)', transition: { duration: reduce ? 0.3 : 0.72, ease: [0.22, 0.9, 0.24, 1] as const } },
  }

  // replies are fetched once the sheet has nearly settled, so drawing them never competes with the slide
  useEffect(() => {
    let live = true
    const t = setTimeout(() => listReplies(thread.id).then((r) => { if (live) { setReplies(r); setLoading(false) } }), 420)
    return () => { live = false; clearTimeout(t) }
  }, [thread.id])
  useEffect(() => { const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose(); addEventListener('keydown', k); return () => removeEventListener('keydown', k) }, [onClose])

  const tree = useMemo(() => {
    const vis = replies.filter((r) => !hidden.has(r.id))
    return vis.filter((r) => !r.parent_id).map((r) => ({ r, kids: vis.filter((k) => k.parent_id === r.id) }))
  }, [replies, hidden])

  const saveThread = async () => {
    const m1 = moderate(title, 120), m2 = moderate(body, 1500)
    if (!m1.ok || !m2.ok) return
    await editThread(thread.id, { title: title.trim(), body: body.trim() })
    const t: Thread = { ...thread, title: title.trim(), body: body.trim(), edited_at: new Date().toISOString(), status: isLive() && thread.status !== 'held' ? 'pending' : thread.status }
    onChanged(t); setEditing(false)
  }

  const removeReply = (r: Reply) => {
    const ids = [r.id, ...replies.filter((k) => k.parent_id === r.id).map((k) => k.id)]
    setHidden((h) => new Set([...h, ...ids]))
    let undone = false
    setToast({ msg: 'Reply deleted', undo: () => { undone = true; setHidden((h) => { const n = new Set(h); ids.forEach((i) => n.delete(i)); return n }) } })
    setTimeout(() => { if (!undone) { deleteReply(r.id); setReplies((x) => x.filter((k) => !ids.includes(k.id))); onChanged({ ...thread, reply_count: Math.max(0, thread.reply_count - ids.length) }) } }, 5200)
  }

  return (
    <motion.div className="fixed inset-0 z-[60] flex items-end justify-end sm:items-stretch" initial="shut" animate="open" exit="gone">
      <motion.div className="absolute inset-0 bg-[#070a09]/50 sm:backdrop-blur-[3px]" onClick={onClose}
        variants={{ shut: { opacity: 0 }, gone: { opacity: 0, transition: { duration: 0.42, ease: 'easeIn' } }, open: { opacity: 1, transition: { duration: 0.5, ease: 'easeOut' } } }} />
      <motion.div ref={panel} variants={sheet} role="dialog" aria-modal="true" aria-label={thread.title} data-lenis-prevent style={{ willChange: 'transform' }}
        className="relative flex h-[calc(100%-1.25rem-env(safe-area-inset-top))] w-full max-w-[46rem] flex-col overflow-y-auto overscroll-contain rounded-t-[1.75rem] border-t border-line bg-bg shadow-[0_-24px_60px_-30px_rgba(0,0,0,0.45)] sm:m-3 sm:h-[calc(100%-1.5rem)] sm:rounded-[2rem] sm:border sm:shadow-[0_30px_80px_-30px_rgba(0,0,0,0.45)]">
        <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-line bg-bg px-5 py-3 sm:bg-bg/90 sm:px-7 sm:backdrop-blur">
          <Pill c={space.c}>{space.g} {space.t}</Pill>
          <div className="flex items-center gap-1">
            {mine ? <Menu items={[{ label: 'Edit post', onClick: () => setEditing(true) }, { label: 'Delete post', onClick: () => onDelete(thread), danger: true }]} />
              : !thread.example && <button onClick={() => { report(thread.id); setToast({ msg: 'Thanks. A moderator will take a look.' }) }} className="tap inline-flex items-center justify-center rounded-full text-muted hover:text-ink" aria-label="Report post"><Flag size={16} /></button>}
            <button onClick={onClose} className="tap inline-flex items-center justify-center rounded-full" aria-label="Close thread"><X size={20} /></button>
          </div>
        </div>

        <motion.article className="px-5 pt-6 pb-6 sm:px-7" variants={{ shut: { opacity: 0, transform: 'translateY(18px)' }, open: { opacity: 1, transform: 'translateY(0px)', transition: { delay: 0.22, duration: 0.7, ease: EXHALE } } }}>
          <div className="flex items-center gap-3">
            <Avatar name={thread.pseudonym} size={42} />
            <div><p className="font-semibold">{thread.pseudonym}{mine && <span className="ml-2 font-mono text-[0.72rem] text-accent">you</span>}</p>
              <p className="font-mono text-[0.75rem] text-muted">{since(thread.created_at)} <Edited at={thread.edited_at} />{thread.example && ' · example'}</p></div>
          </div>
          {editing ? (
            <div className="mt-5 space-y-3">
              <input value={title} onChange={(e) => setTitle(e.target.value.slice(0, 120))} className="serif w-full rounded-2xl border border-line bg-surface px-4 py-3 text-[1.5rem] focus:border-accent focus:outline-none" />
              <GrowArea value={body} onChange={(e) => setBody(e.target.value.slice(0, 1500))} rows={4} className="w-full resize-none rounded-2xl border border-line bg-surface p-4 focus:border-accent focus:outline-none" />
              {(!moderate(title, 120).ok || !moderate(body, 1500).ok) && <p className="text-[0.9rem] text-alert">This can’t be posted as written. Check for harsh words, medication doses or descriptions of harm.</p>}
              <div className="flex gap-2"><button onClick={saveThread} className="btn btn-accent">Save changes</button><button onClick={() => { setEditing(false); setTitle(thread.title); setBody(thread.body) }} className="btn btn-ghost">Cancel</button></div>
            </div>
          ) : (<>
            {mine && <div className="mt-4"><StatusBadge status={thread.status} /></div>}
            <h2 className="mt-5 text-[2rem] leading-tight sm:text-[2.4rem]">{thread.title}</h2>
            <div className="mt-4"><CWBody cw={thread.cw && !mine}><p className="text-[1.08rem] leading-relaxed whitespace-pre-line">{thread.body}</p></CWBody></div>
          </>)}
          <div className="mt-6"><ReactionBar id={thread.id} counts={thread.counts} /></div>
        </motion.article>

        <div className="flex-1 border-t border-line px-5 py-6 sm:px-7">
          <p className="label mb-4">{tree.length ? `${replies.filter((r) => !hidden.has(r.id)).length} replies` : loading ? 'loading replies…' : 'no replies yet'}</p>
          {loading && [0, 1].map((k) => <div key={k} className="mb-4 h-20 animate-pulse rounded-2xl bg-surface" />)}
          {!loading && tree.length === 0 && <p className="serif ital text-[1.3rem] text-muted">Be the first to reply. A few kind words can mean a lot.</p>}
          <motion.ul className="space-y-5" initial="h" animate="s" variants={{ h: {}, s: { transition: { delayChildren: 0.32, staggerChildren: 0.08 } } }}>
            <AnimatePresence>
              {tree.map(({ r, kids }) => (
                <motion.li key={r.id} layout variants={{ h: { opacity: 0, y: 14 }, s: { opacity: 1, y: 0 } }} exit={{ opacity: 0, x: -20, height: 0 }} transition={{ duration: 0.5, ease: EXHALE }}>
                  <ReplyItem r={r} thread={thread} myId={myId} onReply={() => setReplyTo(r)} onDelete={() => removeReply(r)}
                    onSaved={(b) => setReplies((x) => x.map((k) => (k.id === r.id ? { ...k, body: b, edited_at: new Date().toISOString() } : k)))}
                    onHelpful={(v) => { markHelpful(r.id, v); setReplies((x) => x.map((k) => (k.id === r.id ? { ...k, helpful: v } : k))) }} />
                  {kids.length > 0 && (
                    <ul className="relative mt-3 ml-5 space-y-3 pl-5">
                      <motion.span aria-hidden className="absolute top-0 bottom-2 left-0 w-px origin-top bg-line" initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} transition={{ duration: 0.7, ease: EXHALE }} />
                      <AnimatePresence>
                        {kids.map((k) => (
                          <motion.li key={k.id} layout initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.5, ease: EXHALE }}>
                            <ReplyItem r={k} thread={thread} myId={myId} small onReply={() => setReplyTo(r)} onDelete={() => removeReply(k)}
                              onSaved={(b) => setReplies((x) => x.map((y) => (y.id === k.id ? { ...y, body: b, edited_at: new Date().toISOString() } : y)))}
                              onHelpful={(v) => { markHelpful(k.id, v); setReplies((x) => x.map((y) => (y.id === k.id ? { ...y, helpful: v } : y))) }} />
                          </motion.li>
                        ))}
                      </AnimatePresence>
                    </ul>
                  )}
                </motion.li>
              ))}
            </AnimatePresence>
          </motion.ul>
        </div>

        <ReplyBox thread={thread} pseudonym={pseudonym} replyTo={replyTo} clearReplyTo={() => setReplyTo(null)}
          onPosted={(r) => { setReplies((x) => [...x, r]); onChanged({ ...thread, reply_count: thread.reply_count + 1 }); setReplyTo(null); setTimeout(() => panel.current?.scrollTo({ top: panel.current.scrollHeight, behavior: 'smooth' }), 100) }} />
      </motion.div>
      <AnimatePresence>{toast && <Toast key={toast.msg + Date.now()} msg={toast.msg} onUndo={toast.undo} onClose={() => setToast(null)} />}</AnimatePresence>
    </motion.div>
  )
}

function ReplyItem({ r, thread, myId, small, onReply, onDelete, onSaved, onHelpful }: {
  r: Reply; thread: Thread; myId: string; small?: boolean; onReply: () => void; onDelete: () => void; onSaved: (b: string) => void; onHelpful: (v: boolean) => void
}) {
  const mine = r.author === myId
  const [edit, setEdit] = useState(false)
  const [text, setText] = useState(r.body)
  const [hearts, setHearts] = useState(r.hearts)
  const [gone, setGone] = useState(false)
  const ok = moderate(text, 800).ok
  if (gone) return <p className="text-[0.9rem] text-muted">Reported. Thanks for helping keep this space kind.</p>
  return (
    <div className={`rounded-[1.4rem] border p-4 transition-colors duration-500 ${r.helpful ? 'border-accent bg-accent/8' : 'border-line bg-surface'}`}>
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <Avatar name={r.pseudonym} size={small ? 28 : 32} />
          <p className="text-[0.92rem]"><span className="font-semibold">{r.pseudonym}</span>
            {(thread.example ? r.pseudonym === thread.pseudonym : r.author === thread.author) && <span className="ml-1.5 rounded-full bg-glow/25 px-1.5 font-mono text-[0.66rem] text-glow-ink">OP</span>}
            {mine && <span className="ml-1.5 font-mono text-[0.72rem] text-accent">you</span>}
            <span className="ml-2 font-mono text-[0.72rem] text-muted">{since(r.created_at)}</span> <Edited at={r.edited_at} /></p>
        </div>
        {mine ? <Menu items={[{ label: 'Edit reply', onClick: () => setEdit(true) }, { label: 'Delete reply', onClick: onDelete, danger: true }]} />
          : !r.example && <Menu items={[{ label: 'Report reply', onClick: () => { report(r.id); setGone(true) } }]} />}
      </div>
      {r.helpful && <p className="mt-2 inline-flex items-center gap-1 font-mono text-[0.72rem] text-accent"><Check size={13} />marked helpful by the poster</p>}
      {edit ? (
        <div className="mt-3 space-y-2">
          <GrowArea value={text} onChange={(e) => setText(e.target.value.slice(0, 800))} className="w-full resize-none rounded-xl border border-line bg-bg p-3 focus:border-accent focus:outline-none" />
          {!ok && <p className="text-[0.85rem] text-alert">This can’t be posted as written.</p>}
          <div className="flex gap-2"><button disabled={!ok} onClick={async () => { await editReply(r.id, text.trim()); onSaved(text.trim()); setEdit(false) }} className="btn btn-accent h-10 min-h-0 text-[0.85rem] disabled:opacity-40">Save</button>
            <button onClick={() => { setEdit(false); setText(r.body) }} className="btn btn-ghost h-10 min-h-0 text-[0.85rem]">Cancel</button></div>
        </div>
      ) : <div className="mt-2.5">{mine && <div className="mb-2"><StatusBadge status={r.status} /></div>}<CWBody cw={r.cw && !mine}><p className="leading-relaxed whitespace-pre-line">{r.body}</p></CWBody></div>}
      <div className="mt-3 flex flex-wrap items-center gap-1">
        <button onClick={async () => { if (await react(r.id, 'reply-heart')) setHearts((h) => h + 1) }} aria-pressed={hasReacted(r.id, 'reply-heart')}
          className="tap inline-flex items-center gap-1.5 rounded-full px-3 text-[0.85rem] text-muted hover:text-ink">♡ <motion.span key={hearts} initial={{ y: -5, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="font-mono">{hearts}</motion.span></button>
        <button onClick={onReply} className="tap inline-flex items-center gap-1.5 rounded-full px-3 text-[0.85rem] text-muted hover:text-ink"><CornerDownRight size={14} />Reply</button>
        {thread.author === myId && !mine && (
          <button onClick={() => onHelpful(!r.helpful)} className={`tap inline-flex items-center gap-1.5 rounded-full px-3 text-[0.85rem] ${r.helpful ? 'text-accent' : 'text-muted hover:text-ink'}`}><Check size={14} />{r.helpful ? 'Helpful' : 'Mark helpful'}</button>
        )}
      </div>
    </div>
  )
}

function ReplyBox({ thread, pseudonym, replyTo, clearReplyTo, onPosted }: { thread: Thread; pseudonym: string; replyTo: Reply | null; clearReplyTo: () => void; onPosted: (r: Reply) => void }) {
  const [text, setText] = useState('')
  const [state, setState] = useState<'idle' | 'crisis' | 'blocked' | 'error' | 'sending'>('idle')
  const [cw, setCw] = useState<boolean | null>(null)
  const autoCw = needsCW(text), cwOn = cw ?? autoCw
  const area = useRef<HTMLTextAreaElement>(null)
  useEffect(() => { if (replyTo) area.current?.focus() }, [replyTo])
  const send = async (held = false) => {
    const m = moderate(text, 800)
    if (!m.ok && !(held && m.reason === 'crisis')) { setState(m.reason === 'crisis' ? 'crisis' : m.reason === 'blocked' ? 'blocked' : 'idle'); return }
    setState('sending')
    try { const r = await createReply({ thread_id: thread.id, parent_id: replyTo?.id ?? null, body: text.trim(), pseudonym, cw: cwOn }, held); setText(''); setCw(null); setState('idle'); onPosted(r) } catch { setState('error') }
  }
  return (
    <div className="sticky bottom-0 border-t border-line bg-bg/95 px-5 py-4 backdrop-blur sm:px-7">
      <AnimatePresence>{replyTo && (
        <motion.p initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="mb-2 flex items-center gap-2 text-[0.85rem] text-muted">
          <CornerDownRight size={14} />Replying to <strong className="text-ink">{replyTo.pseudonym}</strong>
          <button onClick={clearReplyTo} className="ml-1 underline">cancel</button>
        </motion.p>)}</AnimatePresence>
      <AnimatePresence>{state === 'crisis' && <div className="mb-3"><CrisisRoute sending={false} onPrivate={() => send(true)} onEdit={() => setState('idle')} /></div>}</AnimatePresence>
      {state === 'blocked' && <p className="mb-2 text-[0.88rem] text-alert">This space can’t include harsh words, medication doses or descriptions of harm.</p>}
      {state === 'error' && <p className="mb-2 text-[0.88rem] text-alert">That didn’t send. Please try again.</p>}
      <div className="flex items-end gap-2 rounded-[1.4rem] border border-line bg-surface p-2 pl-4 focus-within:border-accent">
        <GrowArea ref={area} value={text} onChange={(e) => { setText(e.target.value.slice(0, 800)); if (state !== 'idle' && state !== 'sending') setState('idle') }}
          placeholder={`Reply as ${pseudonym}…`} className="min-h-[44px] flex-1 resize-none bg-transparent py-2.5 placeholder:text-muted/70 focus:outline-none"
          onKeyDown={(e) => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) send() }} />
        <button onClick={() => send()} disabled={text.trim().length < 2 || state === 'sending'} className="btn btn-accent h-11 min-h-0 disabled:opacity-40">{state === 'sending' ? 'Sending…' : 'Reply'}</button>
      </div>
      <AnimatePresence>{text.length > 0 && (
        <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
          <ChatSafeTips typing={text.length} />
          <CWToggle on={cwOn} auto={autoCw && cw === null} set={setCw} />
        </motion.div>)}</AnimatePresence>
      <p className="mt-1.5 font-mono text-[0.68rem] text-muted">{text.length}/800 · Ctrl+Enter to send · be kind</p>
    </div>
  )
}
