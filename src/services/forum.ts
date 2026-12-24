/* Serene forum. Shared and live through Supabase (anonymous sign-in, so only an author can edit or delete
   their own posts, enforced by row-level security). Without Supabase it runs on this device with example threads. */
import type { IcoName } from '../components/Ico'
import { supabase } from './supabase'
import { local } from './store'

export type Space = 'helped' | 'checkin' | 'sleep' | 'pressure' | 'home' | 'vent'
export type ReactKind = 'heart' | 'alone' | 'calm'
export const SPACES: { key: Space; t: string; g: IcoName; d: string; c: string }[] = [
  { key: 'helped', t: 'What helped today', g: 'idea', d: 'Small things that made a hard day lighter.', c: '#d49a4a' },
  { key: 'checkin', t: 'Weekly check-in', g: 'weekly', d: 'A new gentle question every Monday.', c: '#2f5d50' },
  { key: 'sleep', t: 'Sleepless nights', g: 'asleep', d: 'For 3 AM thoughts and tired mornings.', c: '#1d2b45' },
  { key: 'pressure', t: 'Exams & pressure', g: 'study', d: 'Deadlines, results and expectations.', c: '#b04a2e' },
  { key: 'home', t: 'Family & home', g: 'family', d: 'When home is where it’s hardest.', c: '#87a08a' },
  { key: 'vent', t: 'Just need to vent', g: 'vent', d: 'No advice unless asked. Just listening.', c: '#c98b6b' },
]
export const REACTIONS: { k: ReactKind; g: IcoName; t: string }[] = [
  { k: 'heart', g: 'heart', t: 'This helped' },
  { k: 'alone', g: 'people', t: 'You’re not alone' },
  { k: 'calm', g: 'lotus', t: 'Sending calm' },
]

export type Counts = Record<ReactKind, number>
export type Status = 'pending' | 'published' | 'held' | 'removed'
export type Thread = { status?: Status; cw?: boolean; id: string; space: Space; title: string; body: string; pseudonym: string; author: string; created_at: string; edited_at?: string | null; counts: Counts; reply_count: number; pinned?: boolean; example?: boolean }
export type Reply = { status?: Status; cw?: boolean; id: string; thread_id: string; parent_id: string | null; body: string; pseudonym: string; author: string; created_at: string; edited_at?: string | null; hearts: number; helpful?: boolean; example?: boolean }

const zero = (): Counts => ({ heart: 0, alone: 0, calm: 0 })
const ago = (h: number) => new Date(Date.now() - h * 36e5).toISOString()

/* ── identity ─────────────────────────────────────────── */
let uid: string | null = null
export async function me(): Promise<string> {
  if (uid) return uid
  if (supabase) {
    const { data } = await supabase.auth.getSession()
    if (data.session) return (uid = data.session.user.id)
    const r = await supabase.auth.signInAnonymously()
    if (r.data.user) return (uid = r.data.user.id)
  }
  let k = local.get<string>('me', '')
  if (!k) { k = crypto.randomUUID(); local.set('me', k) }
  return (uid = k)
}

/* ── examples (shown until there is real activity) ────── */
const EX_T: Thread[] = [
  { id: 'x1', space: 'pressure', title: 'Mocks start Monday and I can’t focus at all', body: 'Every time I open my notes my brain just goes blank and then I panic about how much is left. Does anyone else get this?', pseudonym: 'Slow River', author: 'example', created_at: ago(5), counts: { heart: 6, alone: 14, calm: 9 }, reply_count: 3, example: true },
  { id: 'x2', space: 'sleep', title: 'Awake at 3 AM again', body: 'Third night this week. Lying here replaying every awkward thing I said today.', pseudonym: 'Quiet Heron', author: 'example', created_at: ago(9), counts: { heart: 3, alone: 11, calm: 12 }, reply_count: 2, example: true },
  { id: 'x3', space: 'helped', title: 'Ten minutes outside before class', body: 'I went outside instead of scrolling. Felt less foggy all morning. Small, but I’ll take it.', pseudonym: 'Steady Fern', author: 'example', created_at: ago(20), counts: { heart: 18, alone: 2, calm: 4 }, reply_count: 1, example: true },
  { id: 'x4', space: 'home', title: 'How do you tell your parents you’re not okay?', body: 'They think stress is just laziness. I want to tell my mum but I don’t know how to start.', pseudonym: 'Warm Lantern', author: 'example', created_at: ago(30), counts: { heart: 4, alone: 16, calm: 6 }, reply_count: 2, example: true },
  { id: 'x5', space: 'vent', title: 'Just a long, heavy day', body: 'Nothing specific. Everything just felt like too much. Not looking for advice, just needed to say it somewhere.', pseudonym: 'Soft Tide', author: 'example', created_at: ago(40), counts: { heart: 5, alone: 9, calm: 15 }, reply_count: 1, example: true },
]
const EX_R: Reply[] = [
  { id: 'xr1', thread_id: 'x1', parent_id: null, body: 'Yes, all the time. What helped me was picking just one topic per sitting and hiding the rest of the list.', pseudonym: 'Patient Cedar', author: 'example', created_at: ago(4), hearts: 7, helpful: true, example: true },
  { id: 'xr2', thread_id: 'x1', parent_id: 'xr1', body: 'This. Also a 25 minute timer so it feels finite.', pseudonym: 'Brave Pebble', author: 'example', created_at: ago(3), hearts: 3, example: true },
  { id: 'xr3', thread_id: 'x1', parent_id: null, body: 'You’re not behind, you’re tired. Be kind to yourself this weekend.', pseudonym: 'Kind Willow', author: 'example', created_at: ago(2), hearts: 5, example: true },
  { id: 'xr4', thread_id: 'x2', parent_id: null, body: 'Getting up and reading something boring in dim light for a bit really helps me. Lying there fighting it never works.', pseudonym: 'Calm Moon', author: 'example', created_at: ago(8), hearts: 6, example: true },
  { id: 'xr5', thread_id: 'x2', parent_id: null, body: 'Sending calm. The awkward moments matter way less to everyone else than they do to us.', pseudonym: 'Gentle Sparrow', author: 'example', created_at: ago(7), hearts: 4, example: true },
  { id: 'xr6', thread_id: 'x3', parent_id: null, body: 'Stealing this for tomorrow.', pseudonym: 'Brave Fern', author: 'example', created_at: ago(18), hearts: 2, example: true },
  { id: 'xr7', thread_id: 'x4', parent_id: null, body: 'I wrote my mum a short letter first because saying it out loud felt impossible. She was quiet, then she hugged me.', pseudonym: 'Warm River', author: 'example', created_at: ago(26), hearts: 9, helpful: true, example: true },
  { id: 'xr8', thread_id: 'x4', parent_id: null, body: 'You could start with “I’ve been finding things really hard lately and I need you to listen.” Nothing more needed.', pseudonym: 'Steady Tide', author: 'example', created_at: ago(25), hearts: 6, example: true },
  { id: 'xr9', thread_id: 'x5', parent_id: null, body: 'Heard. Rest if you can.', pseudonym: 'Quiet Moon', author: 'example', created_at: ago(38), hearts: 3, example: true },
]

/* ── local backend ────────────────────────────────────── */
type DB = { threads: Thread[]; replies: Reply[]; reacted: string[] }
const load = (): DB => local.get<DB>('forum-v1', { threads: [], replies: [], reacted: [] })
const save = (d: DB) => local.set('forum-v1', d)
const allLocal = () => { const d = load(); return { ...d, threads: [...d.threads, ...EX_T.filter((e) => !d.threads.some((t) => t.id === e.id))], replies: [...d.replies, ...EX_R.filter((e) => !d.replies.some((r) => r.id === e.id))] } }
const countReplies = (threads: Thread[], replies: Reply[]) => threads.map((t) => ({ ...t, reply_count: replies.filter((r) => r.thread_id === t.id).length }))

export const isLive = () => !!supabase

export async function listThreads(): Promise<Thread[]> {
  if (supabase) {
    try {
      // Row-level security returns published posts plus your own (waiting or held), so you can see where yours stands.
      const mine = await me()
      const { data, error } = await supabase.from('forum_threads').select('*').neq('status', 'removed').order('created_at', { ascending: false }).limit(200)
      if (!error && data) return data.filter((t) => t.status === 'published' || t.author === mine).map((t) => ({ ...t, counts: { heart: t.hearts, alone: t.alones, calm: t.calms } })) as Thread[]
    } catch { /* fall through */ }
  }
  const d = allLocal()
  return countReplies(d.threads, d.replies).sort((a, b) => +new Date(b.created_at) - +new Date(a.created_at))
}

export async function listReplies(threadId: string): Promise<Reply[]> {
  if (supabase && !threadId.startsWith('x')) {
    const mine = await me()
    const { data } = await supabase.from('forum_replies').select('*').eq('thread_id', threadId).neq('status', 'removed').order('created_at')
    return ((data ?? []) as Reply[]).filter((r) => r.status === 'published' || r.author === mine)
  }
  return allLocal().replies.filter((r) => r.thread_id === threadId).sort((a, b) => +new Date(a.created_at) - +new Date(b.created_at))
}

export async function createThread(t: { space: Space; title: string; body: string; pseudonym: string; cw?: boolean }, held = false): Promise<Thread> {
  const author = await me()
  if (supabase) {
    const { data, error } = await supabase.from('forum_threads').insert({ ...t, author }).select().single()
    if (error) throw error
    return { ...data, counts: zero(), reply_count: 0 } as Thread
  }
  const th: Thread = { ...t, status: held ? 'held' : 'published', id: crypto.randomUUID(), author, created_at: new Date().toISOString(), counts: zero(), reply_count: 0 }
  const d = load(); d.threads.unshift(th); save(d); return th
}

export async function editThread(id: string, patch: { title: string; body: string }) {
  const edited_at = new Date().toISOString()
  if (supabase) { const { error } = await supabase.from('forum_threads').update({ ...patch, edited_at }).eq('id', id); if (error) throw error; return }
  const d = load(); d.threads = d.threads.map((t) => (t.id === id ? { ...t, ...patch, edited_at } : t)); save(d)
}

export async function deleteThread(id: string) {
  if (supabase) { const { error } = await supabase.from('forum_threads').delete().eq('id', id); if (error) throw error; return }
  const d = load(); d.threads = d.threads.filter((t) => t.id !== id); d.replies = d.replies.filter((r) => r.thread_id !== id); save(d)
}

export async function createReply(r: { thread_id: string; parent_id: string | null; body: string; pseudonym: string; cw?: boolean }, held = false): Promise<Reply> {
  const author = await me()
  if (supabase && !r.thread_id.startsWith('x')) {
    const { data, error } = await supabase.from('forum_replies').insert({ ...r, author }).select().single()
    if (error) throw error
    return data as Reply
  }
  const rep: Reply = { ...r, status: held ? 'held' : 'published', id: crypto.randomUUID(), author, created_at: new Date().toISOString(), hearts: 0 }
  const d = load(); d.replies.push(rep); save(d); return rep
}

export async function editReply(id: string, body: string) {
  const edited_at = new Date().toISOString()
  if (supabase && !id.startsWith('x')) { const { error } = await supabase.from('forum_replies').update({ body, edited_at }).eq('id', id); if (error) throw error; return }
  const d = load(); d.replies = d.replies.map((r) => (r.id === id ? { ...r, body, edited_at } : r)); save(d)
}

export async function deleteReply(id: string) {
  if (supabase && !id.startsWith('x')) { const { error } = await supabase.from('forum_replies').delete().eq('id', id); if (error) throw error; return }
  const d = load(); const gone = new Set([id, ...d.replies.filter((r) => r.parent_id === id).map((r) => r.id)])
  d.replies = d.replies.filter((r) => !gone.has(r.id)); save(d)
}

export async function markHelpful(replyId: string, value: boolean) {
  if (supabase && !replyId.startsWith('x')) { await supabase.rpc('mark_helpful', { reply_id: replyId, value }); return }
  const d = load(); d.replies = d.replies.map((r) => (r.id === replyId ? { ...r, helpful: value } : r)); save(d)
}

/** One reaction of each kind per person per post. Returns false if already given. */
export async function react(targetId: string, kind: ReactKind | 'reply-heart'): Promise<boolean> {
  const key = `${targetId}:${kind}`
  const d = load()
  if (d.reacted.includes(key)) return false
  d.reacted.push(key); save(d)
  if (supabase && !targetId.startsWith('x')) { try { await supabase.rpc('forum_react', { target: targetId, kind }) } catch { /* ignore */ } }
  return true
}
export const hasReacted = (targetId: string, kind: string) => load().reacted.includes(`${targetId}:${kind}`)

export async function report(targetId: string) {
  if (supabase && !targetId.startsWith('x')) { try { await supabase.from('forum_reports').insert({ target_id: targetId }) } catch { /* ignore */ } }
  local.set('forum-reported', [...local.get<string[]>('forum-reported', []), targetId])
}
export const reported = () => new Set(local.get<string[]>('forum-reported', []))

/** Live: new threads and replies from other visitors arrive without refreshing. */
export function subscribe(on: () => void) {
  if (!supabase) return () => {}
  const ch = supabase.channel('forum').on('postgres_changes', { event: '*', schema: 'public', table: 'forum_threads' }, on)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'forum_replies' }, on).subscribe()
  return () => { supabase?.removeChannel(ch) }
}

/* ── reader comfort ───────────────────────────────────── */
/** Words that get an automatic content warning, so readers can choose whether to open the post. */
const SENSITIVE = ['abuse', 'abused', 'assault', 'died', 'death', 'funeral', 'grief', 'hospital', 'panic attack', 'harass', 'bully', 'bullied', 'beat me', 'hit me', 'eating', 'starv', 'purg', 'binge', 'blood', 'relapse', 'divorce', 'cheated']
export const needsCW = (text: string) => { const t = text.toLowerCase(); return SENSITIVE.some((w) => t.includes(w)) }
const HKEY = 'forum-hidden'
export const hiddenSpaces = () => new Set(local.get<Space[]>(HKEY, []))
export const setHiddenSpaces = (s: Set<Space>) => local.set(HKEY, [...s])
