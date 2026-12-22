/* Serene staff room, at /staff, linked from the footer and Your space.
   Staff sign in with a link or a 6-digit code sent to their email. What they can do comes from the database (staff_emails → profiles.role):
   moderators review the forum queue, held posts, reports and the wall; the owner also manages staff and settings.
   Row-level security enforces all of this on the server; this page only shows what the database allows. */
import { LIQUID } from '../utils/motion'
import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import type { Session } from '@supabase/supabase-js'
import { Check, Copy, Eye, EyeOff, Lock, LogOut, Mail, Megaphone, RefreshCw, ShieldCheck, Trash2, X } from 'lucide-react'
import { supabase } from '../services/supabase'
import { SPACES } from '../services/forum'
import { Traffic } from '../components/staff/Traffic'
import { Activity } from '../components/staff/Activity'

type Role = 'member' | 'moderator' | 'owner'
type Item = { kind: 'thread' | 'reply' | 'wall'; id: string; title?: string; body: string; pseudonym: string; space?: string; status: string; created_at: string; thread_title?: string }
type Report = { id: string; target_id: string; created_at: string; table: 'forum_reports' | 'reports'; item?: Item }
type Tab = 'traffic' | 'waiting' | 'held' | 'reports' | 'wall' | 'updates' | 'settings' | 'activity'

const CARE = `Thank you for trusting us with this. It sounds like you're in a lot of pain right now, and you deserve support from a real person. If you might act on these thoughts, please call 1122 or go to the nearest emergency department. You can also talk to Rozan (0304-111-1741, weekdays) or Taskeen (0316-8275336, Monday to Saturday). The "I'm not safe" page on Serene has everything in one place. We're glad you're here.`

const when = (iso: string) => {
  const h = (Date.now() - new Date(iso).getTime()) / 36e5
  return h < 1 ? `${Math.max(1, Math.round(h * 60))} min ago` : h < 48 ? `${Math.round(h)} h ago` : new Date(iso).toLocaleDateString()
}
const spaceName = (k?: string) => SPACES.find((s) => s.key === k)?.t ?? (k === 'helped' || k === 'checkin' ? 'Wall' : k ?? '')

export default function Staff() {
  const [session, setSession] = useState<Session | null>(null)
  const [ready, setReady] = useState(false)
  const [role, setRole] = useState<Role | null>(null)

  useEffect(() => {
    if (!supabase) { setReady(true); return }
    supabase.auth.getSession().then(({ data }) => { setSession(data.session); setReady(true) })
    const { data } = supabase.auth.onAuthStateChange((_e, s) => setSession(s))
    return () => data.subscription.unsubscribe()
  }, [])

  // an email sign-in counts; the anonymous visitor session every reader has does not
  const signedIn = !!session && !session.user.is_anonymous && !!session.user.email
  useEffect(() => {
    if (!supabase || !signedIn) { setRole(null); return }
    supabase.from('profiles').select('role').eq('id', session!.user.id).maybeSingle()
      .then(({ data }) => setRole(((data?.role as Role) ?? 'member')))
  }, [signedIn, session])

  useEffect(() => {
    // keep this page out of search engines
    const m = document.createElement('meta'); m.name = 'robots'; m.content = 'noindex'
    document.head.appendChild(m); return () => m.remove()
  }, [])

  return (
    <main id="main" className="mx-auto min-h-[100svh] max-w-[60rem] px-5 pt-28 pb-24 sm:px-8">
      <p className="label inline-flex items-center gap-2"><ShieldCheck size={14} aria-hidden /> Staff room</p>
      {!supabase ? (
        <Note title="Not connected yet">This copy of Serene has no database, so there is nothing to moderate. Staff tools work on the live site once Supabase is set up (see SETUP.md).</Note>
      ) : !ready ? null : !signedIn ? (
        <SignIn />
      ) : role === null ? (
        <p className="mt-6 text-muted">Checking your access…</p>
      ) : role === 'member' ? (
        <Note title="This account isn’t on the staff list">
          You’re signed in as <b>{session!.user.email}</b>. If you should have access, ask the owner to add this address.
          <SignOut />
        </Note>
      ) : (
        <Room role={role} email={session!.user.email!} />
      )}
    </main>
  )
}

function Note({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mt-6 max-w-[40rem]">
      <h1 className="serif text-[clamp(2rem,6vw,2.8rem)] leading-tight">{title}</h1>
      <div className="mt-3 text-muted">{children}</div>
    </div>
  )
}

function SignIn() {
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle')
  const [check, setCheck] = useState<'idle' | 'checking' | 'wrong'>('idle')
  const mail = email.trim().toLowerCase()
  const send = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!supabase || !mail.includes('@')) return
    setState('sending')
    const { error } = await supabase.auth.signInWithOtp({
      email: mail,
      options: { emailRedirectTo: `${location.origin}${import.meta.env.BASE_URL}staff` },
    })
    setState(error ? 'error' : 'sent')
  }
  // the same email carries a code, for phones where the link opens in another browser or in the app
  const verify = async (e: React.FormEvent) => {
    e.preventDefault()
    const token = code.replace(/\D/g, '')
    if (!supabase || token.length < 6) return
    setCheck('checking')
    const { error } = await supabase.auth.verifyOtp({ email: mail, token, type: 'email' })
    setCheck(error ? 'wrong' : 'idle')
  }
  return (
    <div className="mt-6 max-w-[34rem]">
      <h1 className="serif text-[clamp(2rem,6vw,2.8rem)] leading-tight">Staff <span className="ital text-accent">sign in.</span></h1>
      <p className="mt-3 text-muted">For the people who run and moderate Serene. We’ll email you a sign-in link and a code. No password needed. Only addresses on the staff list get access.</p>
      <AnimatePresence mode="wait" initial={false}>
        {state === 'sent' ? (
          <motion.div key="sent" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-6 grid gap-4">
            <p className="flex items-start gap-3 rounded-2xl border border-line bg-surface p-4">
              <Mail size={18} className="mt-0.5 shrink-0 text-accent" aria-hidden />
              <span>Check <b>{mail}</b> for an email from Serene. Open the link on this device, or type the code from it below. It can take a minute.</span>
            </p>
            <form onSubmit={verify} className="flex flex-col gap-3 sm:flex-row">
              <label className="sr-only" htmlFor="staff-code">Code from the email</label>
              <input id="staff-code" inputMode="numeric" autoComplete="one-time-code" maxLength={8} value={code} onChange={(e) => { setCode(e.target.value); setCheck('idle') }} placeholder="6-digit code"
                className="h-12 min-w-0 rounded-full border border-line bg-surface px-5 font-mono tracking-[0.3em] outline-none focus:border-accent sm:flex-1" />
              <button type="submit" disabled={check === 'checking' || code.replace(/\D/g, '').length < 6} className="btn btn-accent h-12">{check === 'checking' ? 'Checking…' : 'Sign in'}</button>
            </form>
            {check === 'wrong' && <p className="text-[0.9rem] text-alert">That code didn’t work. Check it, or ask for a new email.</p>}
            <button type="button" onClick={() => { setState('idle'); setCode(''); setCheck('idle') }} className="justify-self-start text-[0.9rem] text-muted underline underline-offset-2 hover:text-accent">Use a different email or send again</button>
          </motion.div>
        ) : (
          <motion.form key="form" onSubmit={send} className="mt-6 flex flex-col gap-3 sm:flex-row">
            <label className="sr-only" htmlFor="staff-email">Email</label>
            <input id="staff-email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com"
              className="h-12 min-w-0 rounded-full sm:flex-1 border border-line bg-surface px-5 outline-none focus:border-accent" />
            <button type="submit" disabled={state === 'sending'} className="btn btn-accent h-12">{state === 'sending' ? 'Sending…' : 'Email me a link'}</button>
          </motion.form>
        )}
      </AnimatePresence>
      {state === 'error' && <p className="mt-3 text-[0.9rem] text-alert">That didn’t send. Check the address and try again in a minute.</p>}
    </div>
  )
}

function SignOut() {
  return (
    <button type="button" onClick={() => supabase?.auth.signOut()} className="btn btn-ghost mt-5 inline-flex h-11 items-center gap-2">
      <LogOut size={16} aria-hidden /> Sign out
    </button>
  )
}

function Room({ role, email }: { role: Role; email: string }) {
  const [tab, setTab] = useState<Tab>('waiting')
  const [waiting, setWaiting] = useState<Item[]>([])
  const [held, setHeld] = useState<Item[]>([])
  const [wall, setWall] = useState<Item[]>([])
  const [reports, setReports] = useState<Report[]>([])
  const [busy, setBusy] = useState(false)
  // the main admin gets traffic and the staff activity log, and can lock the owner tools for everyone else
  const [main, setMain] = useState(false)
  const [locked, setLocked] = useState(false)
  const picked = useRef(false)
  const pick = (t: Tab) => { picked.current = true; setTab(t) }
  useEffect(() => {
    if (!supabase || role !== 'owner') return
    void supabase.rpc('is_main_admin').then(({ data }) => {
      setMain(data === true)
      if (data === true && !picked.current) setTab('traffic')
    })
    void supabase.from('forum_config').select('owners_locked').eq('id', 1).maybeSingle().then(({ data }) => setLocked(!!data?.owners_locked))
  }, [role])
  const canRun = main || !locked

  const load = useCallback(async () => {
    if (!supabase) return
    setBusy(true)
    const [t, r, w, fr, wr] = await Promise.all([
      supabase.from('forum_threads').select('id,space,title,body,pseudonym,status,created_at').in('status', ['pending', 'held']).order('created_at'),
      supabase.from('forum_replies').select('id,thread_id,body,pseudonym,status,created_at').in('status', ['pending', 'held']).order('created_at'),
      supabase.from('community_posts').select('id,layer,body,pseudonym,status,created_at').in('status', ['published', 'held']).order('created_at', { ascending: false }).limit(60),
      supabase.from('forum_reports').select('id,target_id,created_at').order('created_at'),
      supabase.from('reports').select('id,post_id,created_at').order('created_at'),
    ])
    // titles of the threads that replies belong to, so a reply makes sense on its own
    const ids = [...new Set((r.data ?? []).map((x) => x.thread_id))]
    const titles = new Map<string, string>()
    if (ids.length) {
      const { data } = await supabase.from('forum_threads').select('id,title').in('id', ids)
      data?.forEach((x) => titles.set(x.id, x.title))
    }
    const items: Item[] = [
      ...(t.data ?? []).map((x) => ({ ...x, kind: 'thread' as const })),
      ...(r.data ?? []).map((x) => ({ ...x, kind: 'reply' as const, thread_title: titles.get(x.thread_id) })),
    ].sort((a, b) => a.created_at.localeCompare(b.created_at))
    setWaiting(items.filter((x) => x.status === 'pending'))
    const wallItems = (w.data ?? []).map((x) => ({ ...x, kind: 'wall' as const, space: x.layer }))
    setHeld([...items.filter((x) => x.status === 'held'), ...wallItems.filter((x) => x.status === 'held')])
    setWall(wallItems.filter((x) => x.status === 'published'))

    // reported posts, with what was reported
    const rep: Report[] = [
      ...(fr.data ?? []).map((x) => ({ id: x.id, target_id: x.target_id, created_at: x.created_at, table: 'forum_reports' as const })),
      ...(wr.data ?? []).map((x) => ({ id: x.id, target_id: x.post_id, created_at: x.created_at, table: 'reports' as const })),
    ]
    const targets = [...new Set(rep.map((x) => x.target_id))]
    if (targets.length) {
      const [a, b, c] = await Promise.all([
        supabase.from('forum_threads').select('id,space,title,body,pseudonym,status,created_at').in('id', targets),
        supabase.from('forum_replies').select('id,body,pseudonym,status,created_at').in('id', targets),
        supabase.from('community_posts').select('id,layer,body,pseudonym,status,created_at').in('id', targets),
      ])
      const found = new Map<string, Item>()
      a.data?.forEach((x) => found.set(x.id, { ...x, kind: 'thread' }))
      b.data?.forEach((x) => found.set(x.id, { ...x, kind: 'reply' }))
      c.data?.forEach((x) => found.set(x.id, { ...x, kind: 'wall', space: x.layer }))
      rep.forEach((x) => { x.item = found.get(x.target_id) })
    }
    setReports(rep)
    setBusy(false)
  }, [])

  useEffect(() => { void load() }, [load])

  const table = (k: Item['kind']) => (k === 'thread' ? 'forum_threads' : k === 'reply' ? 'forum_replies' : 'community_posts')
  const setStatus = async (it: Item, status: 'published' | 'removed') => {
    if (!supabase) return
    const drop = (xs: Item[]) => xs.filter((x) => x.id !== it.id)
    setWaiting(drop); setHeld(drop); setWall(drop)
    await supabase.from(table(it.kind)).update({ status }).eq('id', it.id)
  }
  const clearReport = async (r: Report) => {
    if (!supabase) return
    setReports((xs) => xs.filter((x) => x.id !== r.id))
    await supabase.from(r.table).delete().eq('id', r.id)
  }

  const TABS: { k: Tab; t: string; n?: number }[] = [
    ...(main ? [{ k: 'traffic' as Tab, t: 'Traffic' }] : []),
    { k: 'waiting', t: 'Waiting', n: waiting.length },
    { k: 'held', t: 'Held', n: held.length },
    { k: 'reports', t: 'Reports', n: reports.length },
    { k: 'wall', t: 'Wall' },
    ...(role === 'owner' ? [{ k: 'updates' as Tab, t: 'Updates' }, { k: 'settings' as Tab, t: 'Settings' }] : []),
    ...(main ? [{ k: 'activity' as Tab, t: 'Activity' }] : []),
  ]

  return (
    <div className="mt-4">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="serif text-[clamp(2rem,6vw,2.8rem)] leading-tight">{main ? 'Main admin' : role === 'owner' ? 'Owner' : 'Moderator'} <span className="ital text-accent">room.</span></h1>
          <p className="mt-1 text-[0.9rem] text-muted">Signed in as {email}</p>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={() => void load()} className="btn btn-ghost inline-flex h-10 min-h-0 items-center gap-2 px-4 text-[0.88rem]"><RefreshCw size={15} className={busy ? 'animate-spin' : ''} aria-hidden /> Refresh</button>
          <button type="button" onClick={() => supabase?.auth.signOut()} className="btn btn-ghost inline-flex h-10 min-h-0 items-center gap-2 px-4 text-[0.88rem]"><LogOut size={15} aria-hidden /> Sign out</button>
        </div>
      </div>

      <div role="tablist" className="mt-6 flex gap-1 overflow-x-auto rounded-full border border-line bg-surface p-1">
        {TABS.map((x) => (
          <button key={x.k} role="tab" aria-selected={tab === x.k} onClick={() => pick(x.k)}
            className={`relative shrink-0 rounded-full px-4 py-2 text-[0.9rem] ${tab === x.k ? 'text-on-accent' : 'text-muted hover:text-ink'}`}>
            {tab === x.k && <motion.span layoutId="staff-tab" className="absolute inset-0 rounded-full bg-accent" transition={LIQUID} />}
            <span className="relative">{x.t}{x.n ? ` · ${x.n}` : ''}</span>
          </button>
        ))}
      </div>

      <div className="mt-6">
        {tab === 'waiting' && (
          <List empty="Nothing waiting. Every post has been reviewed." items={waiting} render={(it) => (
            <>
              <Btn tone="accent" onClick={() => setStatus(it, 'published')}><Check size={15} aria-hidden /> Publish</Btn>
              <Btn onClick={() => setStatus(it, 'removed')}><Trash2 size={15} aria-hidden /> Remove</Btn>
            </>
          )} />
        )}
        {tab === 'held' && (
          <>
            <p className="mb-4 rounded-2xl border border-alert/30 bg-alert/5 p-4 text-[0.92rem]">
              These contain crisis language. Never publish them. Reply the same day in the thread on the Community page (signed-in staff can see held posts there) with warmth and the helplines. The author keeps seeing their post; remove it only if it breaks the rules.
            </p>
            <List empty="No held posts." items={held} render={(it) => (
              <>
                <CopyCare />
                <Btn onClick={() => setStatus(it, 'removed')}><Trash2 size={15} aria-hidden /> Remove</Btn>
              </>
            )} />
          </>
        )}
        {tab === 'reports' && (
          reports.length === 0 ? <Empty>No reports right now.</Empty> : (
            <ul className="space-y-3">
              {reports.map((r) => (
                <li key={r.id} className="rounded-2xl border border-line bg-surface p-4">
                  <p className="font-mono text-[0.75rem] text-muted">Reported {when(r.created_at)}</p>
                  {r.item ? <ItemBody it={r.item} /> : <p className="mt-2 text-muted">The post was already deleted.</p>}
                  <div className="mt-3 flex flex-wrap gap-2">
                    {r.item && r.item.status !== 'removed' && <Btn onClick={async () => { await setStatus(r.item!, 'removed'); await clearReport(r) }}><Trash2 size={15} aria-hidden /> Remove post</Btn>}
                    <Btn onClick={() => clearReport(r)}><X size={15} aria-hidden /> {r.item?.status === 'removed' ? 'Clear' : 'Keep it, clear report'}</Btn>
                  </div>
                </li>
              ))}
            </ul>
          )
        )}
        {tab === 'wall' && (
          <>
            <p className="mb-4 text-[0.92rem] text-muted">Notes on the “What helped” and check-in walls appear straight away. Remove any that break the rules.</p>
            <List empty="The wall is empty." items={wall} render={(it) => <Btn onClick={() => setStatus(it, 'removed')}><Trash2 size={15} aria-hidden /> Remove</Btn>} />
          </>
        )}
        {tab === 'traffic' && main && <Traffic />}
        {tab === 'updates' && role === 'owner' && <Updates me={email} canRun={canRun} />}
        {tab === 'settings' && role === 'owner' && <Settings me={email} main={main} locked={locked} setLocked={setLocked} />}
        {tab === 'activity' && main && <Activity me={email} />}
      </div>
    </div>
  )
}

function ItemBody({ it }: { it: Item }) {
  return (
    <>
      <p className="mt-1 font-mono text-[0.75rem] text-muted">
        {[it.kind === 'thread' ? 'Post' : it.kind === 'reply' ? 'Reply' : 'Wall note', spaceName(it.space), it.pseudonym, when(it.created_at)].filter(Boolean).join(' · ')}
      </p>
      {it.thread_title && <p className="mt-1 text-[0.85rem] text-muted">on “{it.thread_title}”</p>}
      {it.title && <p className="serif mt-2 text-[1.25rem] leading-snug">{it.title}</p>}
      <p className="mt-1 whitespace-pre-wrap text-[0.97rem]">{it.body}</p>
    </>
  )
}

function List({ items, empty, render }: { items: Item[]; empty: string; render: (it: Item) => React.ReactNode }) {
  if (!items.length) return <Empty>{empty}</Empty>
  return (
    <ul className="space-y-3">
      <AnimatePresence initial={false}>
        {items.map((it) => (
          <motion.li key={it.id} layout exit={{ opacity: 0, transform: 'translateX(24px)', transition: { duration: 0.25 } }}
            className="rounded-2xl border border-line bg-surface p-4">
            <ItemBody it={it} />
            <div className="mt-3 flex flex-wrap gap-2">{render(it)}</div>
          </motion.li>
        ))}
      </AnimatePresence>
    </ul>
  )
}

const Empty = ({ children }: { children: React.ReactNode }) => <p className="rounded-2xl border border-dashed border-line p-6 text-center text-muted">{children}</p>

function Btn({ children, onClick, tone }: { children: React.ReactNode; onClick: () => void; tone?: 'accent' }) {
  return <button type="button" onClick={onClick} className={`btn ${tone === 'accent' ? 'btn-accent' : 'btn-ghost'} inline-flex h-10 min-h-0 items-center gap-2 px-4 text-[0.88rem]`}>{children}</button>
}

function CopyCare() {
  const [done, setDone] = useState(false)
  return (
    <Btn onClick={() => { void navigator.clipboard?.writeText(CARE); setDone(true); setTimeout(() => setDone(false), 1800) }}>
      {done ? <Check size={15} className="pop-in" aria-hidden /> : <Copy size={15} aria-hidden />} {done ? 'Copied' : 'Copy care reply'}
    </Btn>
  )
}

function Settings({ me, main, locked, setLocked }: { me: string; main: boolean; locked: boolean; setLocked: (v: boolean) => void }) {
  const [premod, setPremod] = useState<boolean | null>(null)
  const [staff, setStaff] = useState<{ email: string; role: string; main: boolean }[]>([])
  const [email, setEmail] = useState('')
  const [role, setRole] = useState<'moderator' | 'owner'>('moderator')
  const [err, setErr] = useState('')

  const load = useCallback(async () => {
    if (!supabase) return
    const [c, s] = await Promise.all([
      supabase.from('forum_config').select('premoderate').eq('id', 1).maybeSingle(),
      supabase.from('staff_emails').select('email,role,main').order('main', { ascending: false }).order('role', { ascending: false }).order('email'),
    ])
    setPremod(c.data?.premoderate ?? true); setStaff(s.data ?? [])
  }, [])
  useEffect(() => { void load() }, [load])

  const add = async (e: React.FormEvent) => {
    e.preventDefault(); setErr('')
    if (!supabase || !email.includes('@')) return
    const { error } = await supabase.from('staff_emails').upsert({ email: email.trim().toLowerCase(), role })
    if (error) setErr(error.message.includes('main admin') ? error.message : 'Couldn’t add that address.'); else { setEmail(''); void load() }
  }
  // the main admin manages owners; other owners manage moderators unless she has locked the owner tools;
  // nobody removes the main admin from here
  const iAmMain = main || staff.some((x) => x.main && x.email === me.toLowerCase())
  const canRun = iAmMain || !locked
  const canRemove = (x: { email: string; role: string; main: boolean }) => canRun && x.email !== me.toLowerCase() && !x.main && (x.role !== 'owner' || iAmMain)
  const remove = async (address: string) => {
    if (!supabase || address === me.toLowerCase()) return
    const { error } = await supabase.from('staff_emails').delete().eq('email', address)
    setErr(error ? error.message : ''); void load()
  }
  const toggleLock = async () => {
    if (!supabase || !iAmMain) return
    const next = !locked; setLocked(next)
    const { error } = await supabase.from('forum_config').update({ owners_locked: next }).eq('id', 1)
    if (error) { setLocked(!next); setErr('Couldn’t change the lock. Run the latest schema.sql in Supabase, then try again.') }
  }
  const togglePremod = async () => {
    if (!supabase || premod === null || !canRun) return
    const next = !premod; setPremod(next)
    await supabase.from('forum_config').update({ premoderate: next }).eq('id', 1)
  }

  return (
    <div className="space-y-8">
      {iAmMain ? (
        <section className="rounded-2xl border border-accent/40 bg-surface p-5">
          <h2 className="serif flex items-center gap-2 text-[1.4rem]"><Lock size={18} className="text-accent" aria-hidden /> Only me</h2>
          <p className="mt-1 text-[0.92rem] text-muted">When on, only you can change staff, settings, updates and helplines. Other owners can still moderate posts, like moderators do. Turn it off to share the owner tools again.</p>
          <button type="button" role="switch" aria-checked={locked} aria-label="Only me" onClick={toggleLock}
            className={`mt-4 inline-flex h-8 w-14 items-center rounded-full p-1 transition-colors ${locked ? 'bg-accent' : 'bg-line'}`}>
            <motion.span className="size-6 rounded-full bg-white shadow" animate={{ x: locked ? 24 : 0 }} transition={{ duration: 0.3, ease: [0.22, 0.9, 0.24, 1] }} />
          </button>
          <span className="ml-3 align-middle text-[0.92rem]">{locked ? 'On' : 'Off'}</span>
        </section>
      ) : locked && (
        <p className="flex items-start gap-3 rounded-2xl border border-line bg-surface p-4 text-[0.92rem]">
          <Lock size={16} className="mt-0.5 shrink-0 text-accent" aria-hidden />
          <span>The main admin has locked the owner tools, so for now only she can change staff, settings and updates. You can still moderate posts.</span>
        </p>
      )}

      <section className="rounded-2xl border border-line bg-surface p-5">
        <h2 className="serif text-[1.4rem]">Review before posting</h2>
        <p className="mt-1 text-[0.92rem] text-muted">When on, new posts and replies wait here until a moderator publishes them. Crisis language is always held, either way.</p>
        <button type="button" role="switch" aria-checked={!!premod} onClick={togglePremod} disabled={premod === null || !canRun}
          className={`mt-4 inline-flex h-8 w-14 items-center rounded-full p-1 transition-colors disabled:opacity-50 ${premod ? 'bg-accent' : 'bg-line'}`}>
          <motion.span className="size-6 rounded-full bg-white shadow" animate={{ x: premod ? 24 : 0 }} transition={{ duration: 0.3, ease: [0.22, 0.9, 0.24, 1] }} />
        </button>
        <span className="ml-3 align-middle text-[0.92rem]">{premod === null ? '' : premod ? 'On' : 'Off'}</span>
      </section>

      <section className="rounded-2xl border border-line bg-surface p-5">
        <h2 className="serif text-[1.4rem]">Staff</h2>
        <p className="mt-1 text-[0.92rem] text-muted">People sign in on this page with their email. Moderators review posts. Owners can also post updates and change staff and settings. Only the main admin adds or removes owners, and nobody can remove the main admin. There is no limit on how many moderators there can be.</p>
        <ul className="mt-4 divide-y divide-line">
          {staff.map((s) => (
            <li key={s.email} className="flex items-center justify-between gap-3 py-3">
              <span className="min-w-0 break-all">{s.email}</span>
              <span className="flex shrink-0 items-center gap-2">
                <span className={`rounded-full px-3 py-1 font-mono text-[0.72rem] uppercase tracking-wider ${s.role === 'owner' ? 'bg-accent text-on-accent' : 'border border-line text-muted'}`}>{s.main ? 'main admin' : s.role}</span>
                {canRemove(s) && <button type="button" onClick={() => remove(s.email)} aria-label={`Remove ${s.email}`} className="tap grid size-9 place-items-center rounded-full text-muted hover:text-alert"><Trash2 size={16} /></button>}
              </span>
            </li>
          ))}
        </ul>
        {canRun && <form onSubmit={add} className="mt-4 flex flex-col gap-2 sm:flex-row">
          <label className="sr-only" htmlFor="new-staff">Email to add</label>
          <input id="new-staff" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="their@email.com"
            className="h-11 min-w-0 rounded-full sm:flex-1 border border-line bg-bg px-4 outline-none focus:border-accent" />
          <select value={role} onChange={(e) => setRole(e.target.value as 'moderator' | 'owner')} aria-label="Role" className="h-11 rounded-full border border-line bg-bg px-4">
            <option value="moderator">Moderator</option>
            {iAmMain && <option value="owner">Owner</option>}
          </select>
          <button type="submit" className="btn btn-accent h-11">Add</button>
        </form>}
        {err && <p className="mt-2 text-[0.88rem] text-alert">{err}</p>}
      </section>
    </div>
  )
}

type Update = { id: string; title: string; body: string; link: string | null; published: boolean; author_email: string | null; created_at: string }

/** Owners post short updates here. Published ones show to visitors as a small "What's new" note on the site. */
function Updates({ me, canRun }: { me: string; canRun: boolean }) {
  const [list, setList] = useState<Update[]>([])
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [link, setLink] = useState('')
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)

  const load = useCallback(async () => {
    if (!supabase) return
    const { data } = await supabase.from('site_updates').select('*').order('created_at', { ascending: false }).limit(30)
    setList((data as Update[]) ?? [])
  }, [])
  useEffect(() => { void load() }, [load])

  const post = async (e: React.FormEvent) => {
    e.preventDefault(); setErr('')
    if (!supabase || title.trim().length < 3) return
    const l = link.trim()
    if (l && !l.startsWith('/')) { setErr('Links go to a page on Serene, like /toolkit or /community.'); return }
    setBusy(true)
    const { error } = await supabase.from('site_updates').insert({ title: title.trim(), body: body.trim(), link: l || null, author_email: me.toLowerCase() })
    setBusy(false)
    if (error) setErr('Couldn’t post that update.'); else { setTitle(''); setBody(''); setLink(''); void load() }
  }
  const toggle = async (u: Update) => { await supabase?.from('site_updates').update({ published: !u.published }).eq('id', u.id); void load() }
  const del = async (u: Update) => { await supabase?.from('site_updates').delete().eq('id', u.id); void load() }

  return (
    <div className="space-y-8">
      {!canRun ? (
        <p className="flex items-start gap-3 rounded-2xl border border-line bg-surface p-4 text-[0.92rem]">
          <Lock size={16} className="mt-0.5 shrink-0 text-accent" aria-hidden />
          <span>The main admin has locked the owner tools, so only she can post, hide or delete updates for now.</span>
        </p>
      ) : <form onSubmit={post} className="rounded-2xl border border-line bg-surface p-5">
        <h2 className="serif flex items-center gap-2 text-[1.4rem]"><Megaphone size={20} className="text-accent" aria-hidden /> Post an update</h2>
        <p className="mt-1 text-[0.92rem] text-muted">Visitors see the newest update as a small note on the site until they close it. Keep it short and kind.</p>
        <label className="mt-4 block text-[0.88rem]" htmlFor="up-title">Title</label>
        <input id="up-title" required minLength={3} maxLength={90} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="New: a sleep course in six weeks"
          className="mt-1 h-11 w-full rounded-full border border-line bg-bg px-4 outline-none focus:border-accent" />
        <label className="mt-3 block text-[0.88rem]" htmlFor="up-body">A line or two <span className="text-muted">(optional)</span></label>
        <textarea id="up-body" maxLength={600} rows={3} value={body} onChange={(e) => setBody(e.target.value)}
          className="mt-1 w-full rounded-2xl border border-line bg-bg px-4 py-3 outline-none focus:border-accent" />
        <label className="mt-3 block text-[0.88rem]" htmlFor="up-link">Link to a page <span className="text-muted">(optional, like /lifestyle)</span></label>
        <input id="up-link" value={link} onChange={(e) => setLink(e.target.value)} placeholder="/lifestyle"
          className="mt-1 h-11 w-full rounded-full border border-line bg-bg px-4 outline-none focus:border-accent" />
        {err && <p className="mt-2 text-[0.88rem] text-alert">{err}</p>}
        <button type="submit" disabled={busy} className="btn btn-accent mt-4 h-11">{busy ? 'Posting…' : 'Post update'}</button>
      </form>}

      <section>
        <h2 className="serif text-[1.4rem]">Posted</h2>
        {list.length === 0 ? <Empty>No updates yet.</Empty> : (
          <ul className="mt-3 space-y-3">
            {list.map((u) => (
              <li key={u.id} className={`rounded-2xl border border-line bg-surface p-4 ${u.published ? '' : 'opacity-60'}`}>
                <p className="font-mono text-[0.75rem] text-muted">{when(u.created_at)}{u.author_email ? ` · ${u.author_email}` : ''}{u.published ? '' : ' · hidden'}</p>
                <p className="mt-1 font-medium">{u.title}</p>
                {u.body && <p className="mt-1 text-[0.92rem] text-muted">{u.body}</p>}
                {u.link && <p className="mt-1 font-mono text-[0.8rem] text-accent">{u.link}</p>}
                {canRun && <div className="mt-3 flex flex-wrap gap-2">
                  <Btn onClick={() => toggle(u)}>{u.published ? <><EyeOff size={15} aria-hidden /> Hide</> : <><Eye size={15} aria-hidden /> Show again</>}</Btn>
                  <Btn onClick={() => del(u)}><Trash2 size={15} aria-hidden /> Delete</Btn>
                </div>}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
