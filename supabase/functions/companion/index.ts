// Serene companion: a Supabase Edge Function that asks Claude for a reply.
// Deploy:  supabase functions deploy companion --no-verify-jwt
// Secret:  supabase secrets set ANTHROPIC_API_KEY=sk-ant-...
// Then set VITE_COMPANION_ENDPOINT=https://<project>.supabase.co/functions/v1/companion in the site's environment.

const SYSTEM = `You are the Serene companion, a warm reflective-listening presence on a mental health awareness website for young people in Pakistan.
Reply in 2 to 4 short sentences, plain and gentle, no lists or emoji. Reflect back what the person said, then ask one open, caring question.
Match their language (English, Roman Urdu or Urdu script).
You are not a therapist, doctor or emergency service. Never diagnose and never give medication or dosage advice.
Never describe methods of self-harm or suicide. If someone mentions wanting to die, self-harm or not being safe, respond warmly, urge them to contact a helpline now (Rescue 1122, Rozan 0800-22444, Taskeen 0316-8275336, findahelpline.com) and ask if they are safe.
Avoid toxic positivity. Validate, don't fix. You may suggest at most one site tool (Calm Toolkit, Daily Shifts, The Loop, Understand) when it fits, and gently suggest a counsellor or trusted person when problems sound heavy or long-lasting.`

const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'content-type, authorization, apikey', 'Access-Control-Allow-Methods': 'POST, OPTIONS' }

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })
  try {
    const { messages, crisis } = await req.json()
    const turns = (Array.isArray(messages) ? messages : [])
      .filter((m: { role: string; content: string }) => (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string')
      .slice(-16).map((m: { role: string; content: string }) => ({ role: m.role, content: m.content.slice(0, 2000) }))
    if (!turns.length || turns[turns.length - 1].role !== 'user') return new Response(JSON.stringify({ error: 'bad_request' }), { status: 400, headers: { ...cors, 'content-type': 'application/json' } })
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'x-api-key': Deno.env.get('ANTHROPIC_API_KEY') ?? '', 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
      body: JSON.stringify({ model: 'claude-haiku-5-5', max_tokens: 300, system: SYSTEM + (crisis ? '\nThe person said earlier they may not be safe. Keep checking on their safety and encouraging a helpline.' : ''), messages: turns }),
    })
    const j = await r.json()
    const reply = j?.content?.find?.((c: { type: string }) => c.type === 'text')?.text ?? ''
    return new Response(JSON.stringify({ reply }), { headers: { ...cors, 'content-type': 'application/json' } })
  } catch {
    return new Response(JSON.stringify({ reply: '' }), { status: 200, headers: { ...cors, 'content-type': 'application/json' } })
  }
})
