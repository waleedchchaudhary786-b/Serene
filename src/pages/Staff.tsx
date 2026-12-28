/* Serene staff room, at /staff, linked from the footer and Your space.
   Staff sign in with a link or a 6-digit code sent to their email. What they can do comes from the database (staff_emails → profiles.role):
   moderators review the forum queue, held posts, reports and the wall; the owner also manages staff and settings.
   Row-level security enforces all of this on the server; this page only shows what the database allows. */
import { LIQUID } from '../utils/motion'
import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import type { Session } from '@supabase/supabase-js'
import { Check, Copy, Eye, EyeOff, Lock, LogOut, Mail, Megaphone, RefreshCw, Trash2, X } from 'lucide-react'
import { supabase } from '../services/supabase'
import { SPACES } from '../services/forum'
import { Traffic } from '../components/staff/Traffic'
import { Activity } from '../components/staff/Activity'
import { Lodge, StaffWindow } from '../components/staff/StaffArt'
import { Toggle } from '../components/SettingRow'
import { useTheme } from '../theme/ThemeProvider'
import { buzz } from '../native'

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

  if (!supabase) return (
    <Scene title="Not connected yet">
      <Note>This copy of Serene has no database, so there is nothing to moderate. Staff tools work on the live site once Supabase is set up (see SETUP.md).</Note>
    </Scene>
  )
  if (!ready || (signedIn && role === null)) return <Scene title="Staff room" sub={ready ? 'Checking your access…' : undefined} />
  if (!signedIn) return <SignIn />
  if (role === 'member') return (
    <Scene title="This account isn’t on the staff list">
      <Note>
        You’re signed in as <b>{session!.user.email}</b>. If you should have access, ask the owner to add this address.
        <div><SignOut /></div>
      </Note>
    </Scene>
  )
  return <Room role={role!} email={session!.user.email!} />
}

/** The top of every staff screen: the valley and the lodge, with the words on the left and what follows below. */
function Scene({ title, sub, say, acts, lit, open, sent, inside, children }: { title: React.ReactNode; sub?: React.ReactNode; say?: string | string[]; acts?: React.ReactNode; lit?: (boolean | 'red')[]; open?: boolean; sent?: boolean; inside?: boolean; children?: React.ReactNode }) {
  const night = useTheme().theme === 'night'
  return (
    <div className="sr" data-night={night || undefined} data-in={inside || undefined}>
      <header className="sr-top" data-tone={night ? 'dark' : 'light'}>
        <span className="sr-halo" aria-hidden="true" />
        {night && <svg className="cb-stars sr-stars" viewBox="0 0 400 120" preserveAspectRatio="xMidYMin slice" aria-hidden="true">{[[24, 64], [70, 92], [118, 40], [262, 58], [318, 88], [368, 46], [296, 32], [150, 76], [214, 28]].map(([x, y], i) => <circle key={x} cx={x} cy={y} r={i % 3 ? 0.8 : 1.2} />)}</svg>}
        <svg className="sr-hills" viewBox="0 0 1200 160" preserveAspectRatio="none" aria-hidden="true"><path d="M0 84C150 34 330 44 500 72S860 104 1000 58S1150 34 1200 46V160H0Z" /></svg>
        <div className="sr-lodge"><Lodge lit={lit} open={open} sent={sent} /></div>
        <svg className="sr-hills sr-near" viewBox="0 0 1200 160" preserveAspectRatio="none" aria-hidden="true"><path d="M0 104C210 70 400 84 612 98S1010 116 1200 78V161H0Z" /></svg>
        <div className="sr-who">
          <h1 className="serif">{title}</h1>
          {say && <p className="sr-say" role="status">{typeof say === 'string' ? say : say.map((x, i) => <span key={x}>{i > 0 && ', '}<span>{x}</span></span>)}</p>}
          {sub && <p>{sub}</p>}
          {acts && <div className="sr-acts">{acts}</div>}
        </div>
      </header>
      <div className="sr-main">{children}</div>
    </div>
  )
}

const Note = ({ children }: { children: React.ReactNode }) => <div className="sr-card sr-narrow">{children}</div>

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
    setState(error ? 'error' : 'sent'); buzz(error ? 'tick' : 'latch')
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
    <Scene title={<>Staff <span className="ital">sign in.</span></>} sub="For the people who run and moderate Serene." sent={state === 'sent'} lit={state === 'sent' ? [true, true, true, true] : []}>
      <div className="sr-card sr-narrow">
        <AnimatePresence mode="wait" initial={false}>
          {state === 'sent' ? (
            <motion.div key="sent" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="grid gap-4">
              <div>
                <h2>You have a letter</h2>
                <p>Check your inbox at <b className="break-all text-ink">{mail}</b> for an email from Serene. Open the link on this device, or type the code from it below. It can take a minute.</p>
              </div>
              <form onSubmit={verify} className="grid gap-3">
                <div>
                  <label className="sr-label" htmlFor="staff-code">Code from the email</label>
                  <input id="staff-code" inputMode="numeric" autoComplete="one-time-code" maxLength={8} value={code} onChange={(e) => { setCode(e.target.value); setCheck('idle') }} placeholder="••••••" aria-describedby={check === 'wrong' ? 'staff-wrong' : undefined} className="sr-in sr-code" dir="ltr" />
                </div>
                {check === 'wrong' && <p id="staff-wrong" role="alert" className="text-[0.92rem] text-alert">That code didn’t work. Check it, or ask for a new email.</p>}
                <button type="submit" disabled={check === 'checking' || code.replace(/\D/g, '').length < 6} className="btn btn-accent">{check === 'checking' ? 'Checking…' : 'Sign in'}</button>
              </form>
              <button type="button" onClick={() => { setState('idle'); setCode(''); setCheck('idle') }} className="min-h-[2.75rem] justify-self-center text-[0.95rem] text-muted underline underline-offset-4 hover:text-accent">Use a different email or send again</button>
            </motion.div>
          ) : (
            <motion.form key="form" onSubmit={send} exit={{ opacity: 0 }} className="grid gap-4">
              <p className="text-[1rem] leading-relaxed text-muted">We’ll email you a sign-in link and a code. No password needed. Only addresses on the staff list get access.</p>
              <div>
                <label className="sr-label" htmlFor="staff-email">Your staff email</label>
                <input id="staff-email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className="sr-in" dir="ltr" />
              </div>
              {state === 'error' && <p role="alert" className="text-[0.92rem] text-alert">That didn’t send. Check the address and try again in a minute.</p>}
              <button type="submit" disabled={state === 'sending'} className="btn btn-accent"><Mail size={17} aria-hidden />{state === 'sending' ? 'Sending…' : 'Email me a link'}</button>
            </motion.form>
          )}
        </AnimatePresence>
      </div>
    </Scene>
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
  const [loaded, setLoaded] = useState(false)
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
    setBusy(false); setLoaded(true)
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

  const need = [waiting.length && `${waiting.length} waiting`, held.length && `${held.length} held`, reports.length && `${reports.length} reported`].filter(Boolean) as string[]
  return (
    <Scene inside open lit={[waiting.length > 0, held.length > 0 && 'red', reports.length > 0, wall.length > 0]}
      title={<>{main ? 'Main admin' : role === 'owner' ? 'Owner' : 'Moderator'} <span className="ital">room.</span></>}
      say={!loaded ? 'Opening the letters…' : need.length ? need : 'All quiet. Nothing needs you right now.'}
      sub={<span className="break-all"><span>Signed in as</span> <bdi>{email}</bdi></span>}
      acts={<>
        <button type="button" onClick={() => { buzz('tick'); void load() }}><RefreshCw size={15} className={busy ? 'animate-spin' : ''} aria-hidden /> Refresh</button>
        <button type="button" onClick={() => supabase?.auth.signOut()}><LogOut size={15} aria-hidden /> Sign out</button>
      </>}>
      <div role="tablist" aria-label="Staff room" className="sr-tabs">
        {TABS.map((x) => (
          <button key={x.k} type="button" role="tab" id={`sr-t-${x.k}`} aria-controls="sr-body" aria-selected={tab === x.k} onClick={() => { buzz('tick'); pick(x.k) }} className="sr-tab">
            {!!x.n && <span className="sr-n">{x.n}</span>}
            <StaffWindow k={x.k} />
            <span className="sr-sill">{tab === x.k && <motion.i layoutId="staff-tab" transition={LIQUID} />}</span>
            {x.t}
          </button>
        ))}
      </div>

      <div id="sr-body" role="tabpanel" aria-labelledby={`sr-t-${tab}`} className="sr-body">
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
            <div className="sr-note"><StaffWindow k="held" /><p>
              These contain crisis language. Never publish them. Reply the same day in the thread on the Community page (signed-in staff can see held posts there) with warmth and the helplines. The author keeps seeing their post; remove it only if it breaks the rules.
            </p></div>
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
            <ul className="sr-list">
              {reports.map((r) => (
                <li key={r.id} className="sr-post">
                  <p className="sr-meta text-alert"><span>Reported</span> <span>{when(r.created_at)}</span></p>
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
    </Scene>
  )
}

function ItemBody({ it }: { it: Item }) {
  return (
    <>
      <p className="sr-meta">
        {[it.kind === 'thread' ? 'Post' : it.kind === 'reply' ? 'Reply' : 'Wall note', spaceName(it.space), it.pseudonym, when(it.created_at)].filter(Boolean).map((x, i) => <span key={i}>{i > 0 && ' · '}<span data-no-tr={x === it.pseudonym || undefined}>{x}</span></span>)}
      </p>
      {it.thread_title && <p className="mt-1 text-[0.85rem] text-muted">{`on “${it.thread_title}”`}</p>}
      {it.title && <p className="serif mt-2 text-[1.25rem] leading-snug">{it.title}</p>}
      <p className="mt-1.5 whitespace-pre-wrap text-[1rem] leading-relaxed" dir="auto">{it.body}</p>
    </>
  )
}

function List({ items, empty, render }: { items: Item[]; empty: string; render: (it: Item) => React.ReactNode }) {
  if (!items.length) return <Empty>{empty}</Empty>
  return (
    <ul className="sr-list">
      <AnimatePresence initial={false}>
        {items.map((it) => (
          <motion.li key={it.id} layout exit={{ opacity: 0, transform: 'translateX(24px)', transition: { duration: 0.25 } }}
            className="sr-post">
            <ItemBody it={it} />
            <div className="mt-3 flex flex-wrap gap-2">{render(it)}</div>
          </motion.li>
        ))}
      </AnimatePresence>
    </ul>
  )
}

const Empty = ({ children }: { children: React.ReactNode }) => <div className="sr-empty"><StaffWindow k="quiet" /><p>{children}</p></div>

function Btn({ children, onClick, tone }: { children: React.ReactNode; onClick: () => void; tone?: 'accent' }) {
  return <button type="button" onClick={onClick} className={`btn ${tone === 'accent' ? 'btn-accent' : 'btn-ghost'} inline-flex min-h-[2.75rem] items-center gap-2 px-4 text-[0.92rem]`}>{children}</button>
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
    <div className="grid gap-4">
      {iAmMain ? (
        <section className="sr-card">
          <h2 className="flex items-center gap-2"><Lock size={18} className="text-accent" aria-hidden /> Only me</h2>
          <p>When on, only you can change staff, settings, updates and helplines. Other owners can still moderate posts, like moderators do. Turn it off to share the owner tools again.</p>
          <div className="mt-4 flex items-center gap-3"><Toggle on={locked} onChange={() => void toggleLock()} label="Only me" /><span>{locked ? 'On' : 'Off'}</span></div>
        </section>
      ) : locked && (
        <p className="sr-note sr-soft">
          <Lock size={18} className="shrink-0 text-accent" aria-hidden />
          <span>The main admin has locked the owner tools, so for now only she can change staff, settings and updates. You can still moderate posts.</span>
        </p>
      )}

      <section className="sr-card">
        <h2>Review before posting</h2>
        <p>When on, new posts and replies wait here until a moderator publishes them. Crisis language is always held, either way.</p>
        <div className="mt-4 flex items-center gap-3"><Toggle on={!!premod} onChange={() => void togglePremod()} label="Review before posting" disabled={premod === null || !canRun} /><span>{premod === null ? '' : premod ? 'On' : 'Off'}</span></div>
      </section>

      <section className="sr-card">
        <h2>Staff</h2>
        <p>People sign in on this page with their email. Moderators review posts. Owners can also post updates and change staff and settings. Only the main admin adds or removes owners, and nobody can remove the main admin. There is no limit on how many moderators there can be.</p>
        <ul className="sr-people">
          {staff.map((s) => (
            <li key={s.email}>
              <span className="min-w-0 break-words [overflow-wrap:anywhere]">{s.email}</span>
              <span className="ms-auto flex min-h-11 shrink-0 items-center gap-2">
                <span className="sr-role" data-top={s.role === 'owner' || undefined}>{s.main ? 'Main admin' : s.role === 'owner' ? 'Owner' : 'Moderator'}</span>
                {canRemove(s) && <button type="button" onClick={() => remove(s.email)} aria-label={`Remove ${s.email}`} className="tap grid size-11 place-items-center rounded-full text-muted hover:text-alert"><Trash2 size={16} /></button>}
              </span>
            </li>
          ))}
        </ul>
        {canRun && <form onSubmit={add} className="mt-4 flex flex-col gap-2 sm:flex-row">
          <label className="sr-only" htmlFor="new-staff">Email to add</label>
          <input id="new-staff" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="their@email.com"
            className="sr-in sm:flex-1" dir="ltr" />
          <select value={role} onChange={(e) => setRole(e.target.value as 'moderator' | 'owner')} aria-label="Role" className="sr-in sm:w-auto">
            <option value="moderator">Moderator</option>
            {iAmMain && <option value="owner">Owner</option>}
          </select>
          <button type="submit" className="btn btn-accent">Add</button>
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
    <div className="grid gap-6">
      {!canRun ? (
        <p className="sr-note sr-soft">
          <Lock size={18} className="shrink-0 text-accent" aria-hidden />
          <span>The main admin has locked the owner tools, so only she can post, hide or delete updates for now.</span>
        </p>
      ) : <form onSubmit={post} className="sr-card">
        <h2 className="flex items-center gap-2"><Megaphone size={20} className="text-accent" aria-hidden /> Post an update</h2>
        <p>Visitors see the newest update as a small note on the site until they close it. Keep it short and kind.</p>
        <label className="sr-label mt-4" htmlFor="up-title">Title</label>
        <input id="up-title" required minLength={3} maxLength={90} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="New: a sleep course in six weeks"
          className="sr-in" />
        <label className="sr-label mt-4" htmlFor="up-body">A line or two <span className="text-muted">(optional)</span></label>
        <textarea id="up-body" maxLength={600} rows={3} value={body} onChange={(e) => setBody(e.target.value)}
          className="sr-in" />
        <label className="sr-label mt-4" htmlFor="up-link">Link to a page <span className="text-muted">(optional, like /lifestyle)</span></label>
        <input id="up-link" value={link} onChange={(e) => setLink(e.target.value)} placeholder="/lifestyle"
          className="sr-in" />
        {err && <p className="mt-2 text-[0.88rem] text-alert">{err}</p>}
        <button type="submit" disabled={busy} className="btn btn-accent mt-5">{busy ? 'Posting…' : 'Post update'}</button>
      </form>}

      <section>
        <h2 className="serif mb-3 text-[1.5rem]">Posted</h2>
        {list.length === 0 ? <Empty>No updates yet.</Empty> : (
          <ul className="sr-list">
            {list.map((u) => (
              <li key={u.id} className={`sr-post ${u.published ? '' : 'opacity-60'}`}>
                <p className="sr-meta">{when(u.created_at)}{u.author_email ? ` · ${u.author_email}` : ''}{u.published ? '' : ' · hidden'}</p>
                <p className="mt-1 font-medium">{u.title}</p>
                {u.body && <p>{u.body}</p>}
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
