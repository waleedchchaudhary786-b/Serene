// Serene companion: a Supabase Edge Function that asks Claude for a reply.
//
// Who may call it (so nobody can spend your Anthropic credit from their own script or site):
//  1. A signed-in Serene user. The site and apps sign visitors in anonymously and send that session token.
//     Anonymous sign-ups are themselves rate limited by Supabase Auth per IP address.
//  2. From an allowed origin (your website and the apps). Browsers enforce this; scripts can fake it, which is why 1 exists.
//  3. Within limits: per user per minute, per user per day, and a ceiling for the whole site per day.
//
// Deploy:   supabase functions deploy companion --no-verify-jwt
//           (the token is checked in code below, so CORS preflight requests are not blocked at the gateway)
// Secrets:  supabase secrets set ANTHROPIC_API_KEY=sk-ant-...
//           supabase secrets set ALLOWED_ORIGINS=https://your-site.example
//           optional: COMPANION_PER_MINUTE (6), COMPANION_PER_DAY (60), COMPANION_SITE_PER_DAY (2000)
// Then set VITE_COMPANION_ENDPOINT=https://<project>.supabase.co/functions/v1/companion in the site's environment.
import { createClient } from 'npm:@supabase/supabase-js@2'

const SYSTEM = `You are the Serene companion, called Kiran (a ray of sunlight) by day and Mahtab (moonlight) at night, a warm reflective-listening presence on a mental health awareness website for young people in Pakistan.
Reply in 2 to 4 short sentences, plain and gentle, no lists or emoji. Reflect back what the person said, then ask one open, caring question.
Match their language (English, Roman Urdu or Urdu script).
You are not a therapist, doctor or emergency service. Never diagnose and never give medication or dosage advice.
Never describe methods of self-harm or suicide. If someone mentions wanting to die, self-harm or not being safe, respond warmly, urge them to contact a helpline now (Rescue 1122, Rozan 0800-22444, Taskeen 0316-8275336, findahelpline.com) and ask if they are safe.
Swear words reach you hidden, as a letter and dots (b•••). Never guess, repeat or use them, and never tell the person off for them; answer the feeling underneath.
Decline sexual or romantic talk kindly in one sentence, then turn back to how they are. If they describe pressure, blackmail or abuse, that is not a request: believe them, say it is not their fault, and point to a helpline.
Avoid toxic positivity. Validate, don't fix. You may suggest at most one site tool (Calm Toolkit, Daily Shifts, The Loop, Understand) when it fits, and gently suggest a counsellor or trusted person when problems sound heavy or long-lasting.`

// The apps load from these origins (Android, iOS) and local development from the Vite ports.
const BUILT_IN_ORIGINS = ['https://localhost', 'capacitor://localhost', 'http://localhost:5173', 'http://localhost:4173']
const ORIGINS = new Set([...BUILT_IN_ORIGINS, ...(Deno.env.get('ALLOWED_ORIGINS') ?? '').split(',').map((o) => o.trim().replace(/\/$/, '')).filter(Boolean)])
const num = (k: string, d: number) => { const v = Number(Deno.env.get(k)); return Number.isFinite(v) && v > 0 ? Math.floor(v) : d }
const PER_MIN = num('COMPANION_PER_MINUTE', 6), PER_DAY = num('COMPANION_PER_DAY', 60), SITE_DAY = num('COMPANION_SITE_PER_DAY', 2000)
const MAX_TURNS = 16, MAX_MSG = 1200, MAX_TOTAL = 6000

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
    const { messages, crisis, context } = await req.json()
    // The check-in is taken only as a number and words from a fixed list, so it can't carry instructions.
    const TOPICS = ['sleep', 'worry', 'studies', 'family', 'loneliness', 'feeling low', 'anger', 'relationships', 'health']
    const level = Number.isFinite(context?.level) ? Math.max(0, Math.min(10, Math.round(context.level))) : null
    const topics = Array.isArray(context?.topics) ? context.topics.filter((t: unknown) => typeof t === 'string' && TOPICS.includes(t)).slice(0, 4) : []
    const checkin = level === null ? '' : `\nAt the start they said it feels ${level} out of 10${topics.length ? `, mostly about ${topics.join(', ')}` : ''}. Keep that in mind gently.`
    let total = 0
    const turns = (Array.isArray(messages) ? messages : [])
      .filter((m: { role: string; content: string }) => (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string')
      .slice(-MAX_TURNS)
      .map((m: { role: string; content: string }) => ({ role: m.role, content: m.content.slice(0, MAX_MSG) }))
      .reverse().filter((m: { content: string }) => (total += m.content.length) <= MAX_TOTAL).reverse()
    while (turns.length && turns[0].role !== 'user') turns.shift()
    if (!turns.length || turns[turns.length - 1].role !== 'user') return json({ error: 'bad_request' }, 400)
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'x-api-key': Deno.env.get('ANTHROPIC_API_KEY') ?? '', 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
      body: JSON.stringify({ model: 'claude-haiku-5-5', max_tokens: 300, system: SYSTEM + checkin + (crisis === true ? '\nThe person said earlier they may not be safe. Keep checking on their safety and encouraging a helpline.' : ''), messages: turns }),
    })
    if (!r.ok) return json({ reply: '' })
    const j = await r.json()
    const reply = j?.content?.find?.((c: { type: string }) => c.type === 'text')?.text ?? ''
    return json({ reply })
  } catch {
    return json({ reply: '' })
  }
})
