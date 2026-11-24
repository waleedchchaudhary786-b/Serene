/* Community data. Live and shared between visitors once Supabase is connected.
   Until then it runs on this device with clearly marked example posts. */
import { supabase } from './supabase'
import { local } from './store'

export type Layer = 'helped' | 'checkin'
export type Post = { id: string; layer: Layer; prompt_id?: number | null; pseudonym: string; body: string; hearts: number; created_at: string; example?: boolean; mine?: boolean }

export const PROMPTS = [
  'What is one small thing that took 5% of the pressure off this week?',
  'What is something you are quietly proud of lately?',
  'Where do you feel most at ease, even for a minute?',
  'What would you say to someone having the week you had?',
  'What helped you sleep a little better recently?',
  'Who made your week a bit lighter, and how?',
  'What is one thing you are letting go of this week?',
  'What sound, smell or place calms you down?',
]
export function weekPrompt() {
  const d = new Date(); const monday = new Date(d); monday.setDate(d.getDate() - ((d.getDay() + 6) % 7)); monday.setHours(0, 0, 0, 0)
  const week = Math.floor(monday.getTime() / (7 * 864e5))
  return { id: week % PROMPTS.length, text: PROMPTS[week % PROMPTS.length], since: monday }
}

const ADJ = ['Quiet', 'Gentle', 'Steady', 'Soft', 'Brave', 'Calm', 'Slow', 'Warm', 'Kind', 'Patient']
const NOUN = ['Heron', 'Willow', 'Lantern', 'River', 'Sparrow', 'Moon', 'Cedar', 'Pebble', 'Tide', 'Fern']
export const randomName = () => `${ADJ[Math.floor(Math.random() * ADJ.length)]} ${NOUN[Math.floor(Math.random() * NOUN.length)]}`

const ago = (h: number) => new Date(Date.now() - h * 36e5).toISOString()
const EXAMPLES: Post[] = [
  { id: 'e1', layer: 'helped', pseudonym: 'Quiet Heron', body: 'I went outside for ten minutes before class instead of scrolling. Felt less foggy all morning.', hearts: 12, created_at: ago(3), example: true },
  { id: 'e2', layer: 'helped', pseudonym: 'Steady Fern', body: 'Told my sister I was having a rough week. She didn’t fix anything, she just listened, and that was enough.', hearts: 21, created_at: ago(7), example: true },
  { id: 'e3', layer: 'helped', pseudonym: 'Warm Lantern', body: 'Wrote my worries down at 8pm and closed the notebook. Fell asleep faster than I have in weeks.', hearts: 9, created_at: ago(20), example: true },
  { id: 'e4', layer: 'helped', pseudonym: 'Soft Tide', body: 'Drank water and ate breakfast. Sounds tiny, but it’s the first time this week.', hearts: 15, created_at: ago(30), example: true },
  { id: 'e5', layer: 'checkin', pseudonym: 'Gentle Cedar', body: 'Saying no to one extra thing. My week had a little more room in it.', hearts: 7, created_at: ago(5), example: true },
  { id: 'e6', layer: 'checkin', pseudonym: 'Slow River', body: 'Doing one past paper a day instead of trying to do five and doing none.', hearts: 11, created_at: ago(26), example: true },
]

export async function listPosts(layer: Layer): Promise<{ posts: Post[]; live: boolean }> {
  const mine = local.get<Post[]>('my-posts', []).filter((p) => p.layer === layer)
  const hearted = local.get<string[]>('hearted', [])
  if (supabase) {
    try {
      const { data, error } = await supabase.from('community_posts').select('id,layer,prompt_id,pseudonym,body,hearts,created_at')
        .eq('layer', layer).eq('status', 'published').order('created_at', { ascending: false }).limit(60)
      if (!error && data) return { posts: data as Post[], live: true }
    } catch { /* fall through */ }
  }
  const ex = EXAMPLES.filter((p) => p.layer === layer).map((p) => ({ ...p, hearts: p.hearts + (hearted.includes(p.id) ? 1 : 0) }))
  return { posts: [...mine, ...ex], live: false }
}

export async function addPost(p: Omit<Post, 'id' | 'hearts' | 'created_at'>): Promise<Post> {
  if (supabase) {
    const { data, error } = await supabase.from('community_posts').insert({ layer: p.layer, prompt_id: p.prompt_id ?? null, pseudonym: p.pseudonym, body: p.body }).select().single()
    if (error) throw error
    return { ...(data as Post), mine: true }
  }
  const post: Post = { ...p, id: crypto.randomUUID(), hearts: 0, created_at: new Date().toISOString(), mine: true }
  local.set('my-posts', [post, ...local.get<Post[]>('my-posts', [])])
  return post
}

export async function heart(id: string) {
  const h = local.get<string[]>('hearted', [])
  if (h.includes(id)) return false
  local.set('hearted', [...h, id])
  if (supabase) { try { await supabase.rpc('heart_post', { post_id: id }) } catch { /* ignore */ } }
  return true
}

export async function report(id: string) {
  if (supabase) { try { await supabase.from('reports').insert({ post_id: id }) } catch { /* ignore */ } }
  local.set('reported', [...local.get<string[]>('reported', []), id])
}

/** New posts from other visitors arrive live. Returns an unsubscribe. */
export function subscribe(layer: Layer, on: (p: Post) => void) {
  if (!supabase) return () => {}
  const ch = supabase.channel(`posts-${layer}`).on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'community_posts', filter: `layer=eq.${layer}` },
    (e) => { const p = e.new as Post & { status?: string }; if (p.status === 'published') on(p) }).subscribe()
  return () => { supabase?.removeChannel(ch) }
}
