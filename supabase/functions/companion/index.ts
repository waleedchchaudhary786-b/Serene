// Serene companion: a Supabase Edge Function that asks an open AI model on Cloudflare Workers AI for a reply.
//
// What happens to a message:
//  1. On the person's device: crisis, blackmail and sexual messages are answered there and never sent. Swear words and private
//     details are taken out of the rest.
//  2. Here: the caller is checked and counted, private details are taken out again, and guard.ts writes the instructions.
//  3. The reply is tidied and checked. If anything is wrong with it, an empty reply goes back and the site uses its own words.
// Nothing a person writes is saved or logged here.
//
// Who may call it (so nobody can use up the free allowance from their own script or site):
//  1. A signed-in Serene user. The site and apps sign visitors in anonymously and send that session token.
//     Anonymous sign-ups are themselves rate limited by Supabase Auth per IP address.
//  2. From an allowed origin (your website and the apps). Browsers enforce this; scripts can fake it, which is why 1 exists.
//  3. Within limits: per user per minute, per user per day, and a ceiling for the whole site per day.
//
// Setup is in SETUP.md, "Turn on the AI companion". Secrets: CLOUDFLARE_ACCOUNT_ID, CLOUDFLARE_AI_TOKEN, ALLOWED_ORIGINS.
// Optional: COMPANION_MODEL, COMPANION_PER_MINUTE (6), COMPANION_PER_DAY (40), COMPANION_SITE_PER_DAY (500).
import { createClient } from 'npm:@supabase/supabase-js@2'
import { build, langOf, problem, tidy, type Turn } from './guard.ts'

const MODEL = Deno.env.get('COMPANION_MODEL') || '@cf/google/gemma-4-26b-a4b-it'

// The apps load from these origins (Android, iOS) and local development from the Vite ports.
const BUILT_IN_ORIGINS = ['https://localhost', 'capacitor://localhost', 'http://localhost:5173', 'http://localhost:4173']
const ORIGINS = new Set([...BUILT_IN_ORIGINS, ...(Deno.env.get('ALLOWED_ORIGINS') ?? '').split(',').map((o) => o.trim().replace(/\/$/, '')).filter(Boolean)])
const num = (k: string, d: number) => { const v = Number(Deno.env.get(k)); return Number.isFinite(v) && v > 0 ? Math.floor(v) : d }
const PER_MIN = num('COMPANION_PER_MINUTE', 6), PER_DAY = num('COMPANION_PER_DAY', 40), SITE_DAY = num('COMPANION_SITE_PER_DAY', 500)
const MAX_TURNS = 10, MAX_MSG = 1000, MAX_TOTAL = 3500

const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } })

function corsFor(origin: string | null) {
  const h: Record<string, string> = { 'Access-Control-Allow-Headers': 'content-type, authorization, apikey, x-client-info', 'Access-Control-Allow-Methods': 'POST, OPTIONS', Vary: 'Origin' }
  if (origin && ORIGINS.has(origin)) h['Access-Control-Allow-Origin'] = origin
  return h
}

Deno.serve(async (req) => {
  const origin = req.headers.get('origin')
  const cors = corsFor(origin)
  const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...cors, 'content-type': 'application/json' } })

  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })
  if (req.method !== 'POST') return json({ error: 'method' }, 405)
  // A browser on some other website: refuse before doing any work.
  if (origin && !ORIGINS.has(origin)) return json({ error: 'origin' }, 403)

  // 1. Must be a real (anonymous is fine) Serene session.
  const token = (req.headers.get('authorization') ?? '').replace(/^Bearer\s+/i, '')
  if (!token) return json({ error: 'auth' }, 401)
  const { data: who, error: authErr } = await admin.auth.getUser(token)
  if (authErr || !who?.user) return json({ error: 'auth' }, 401)

  // 2. Check and count usage in one atomic database call.
  const { data: verdict, error: limitErr } = await admin.rpc('companion_allow', { uid: who.user.id, per_min: PER_MIN, per_day: PER_DAY, site_day: SITE_DAY })
  if (limitErr) return json({ error: 'unavailable' }, 503)
  if (verdict !== 'ok') return json({ error: verdict }, 429)

  try {
    const { messages, crisis, context, lang: hint } = await req.json()
    // The check-in is taken only as a number and words from a fixed list, so it can't carry instructions.
    const TOPICS = ['sleep', 'worry', 'studies', 'family', 'loneliness', 'feeling low', 'anger', 'relationships', 'health']
    const level = Number.isFinite(context?.level) ? Math.max(0, Math.min(10, Math.round(context.level))) : null
    const topics = Array.isArray(context?.topics) ? context.topics.filter((t: unknown) => typeof t === 'string' && TOPICS.includes(t)).slice(0, 4) : []
    const checkin = level === null ? '' : `At the start they said it feels ${level} out of 10${topics.length ? `, mostly about ${topics.join(', ')}` : ''}. Keep that in mind gently.`
    let total = 0
    const turns = (Array.isArray(messages) ? messages : [])
      .filter((m: { role: string; content: string }) => (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string')
      .slice(-MAX_TURNS)
      .map((m: { role: string; content: string }) => ({ role: m.role, content: m.content.slice(0, MAX_MSG) }))
      .reverse().filter((m: { content: string }) => (total += m.content.length) <= MAX_TOTAL).reverse()
    while (turns.length && turns[0].role !== 'user') turns.shift()
    if (!turns.length || turns[turns.length - 1].role !== 'user') return json({ error: 'bad_request' }, 400)
    const lang = langOf(turns[turns.length - 1].content, hint)
    const account = Deno.env.get('CLOUDFLARE_ACCOUNT_ID'), key = Deno.env.get('CLOUDFLARE_AI_TOKEN')
    if (!account || !key) return json({ reply: '', why: 'not set up' })
    const r = await fetch(`https://api.cloudflare.com/client/v4/accounts/${account}/ai/run/${MODEL}`, {
      method: 'POST',
      headers: { authorization: `Bearer ${key}`, 'content-type': 'application/json' },
      body: JSON.stringify({ messages: build(turns as Turn[], lang, { crisis: crisis === true, checkin }), max_tokens: 700, temperature: 0.6, chat_template_kwargs: { enable_thinking: false } }),
      signal: AbortSignal.timeout(20_000),
    })
    // the free allowance for today is used up, or Cloudflare is busy: the site's own replies take over
    if (!r.ok) { console.error('workers-ai', r.status); return json({ reply: '', why: 'unavailable' }) }
    const j = await r.json()
    const reply = tidy(String(j?.result?.response ?? j?.result?.choices?.[0]?.message?.content ?? ''))
    const why = problem(reply, lang)
    if (why) { console.warn('reply not used:', why); return json({ reply: '', why }) } // the reason only, never the words
    return json({ reply })
  } catch {
    return json({ reply: '' })
  }
})
