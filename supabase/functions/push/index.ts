// Serene notifications: a Supabase Edge Function that sends what is due, run every five minutes by pg_cron.
//
// It asks the database (due_pushes, service role only) what is due right now: daily check-ins at the time each person chose,
// and community alerts ("Someone replied to you", "Something you shared helped someone") outside quiet hours.
// The database marks them sent as it hands them over, so overlapping runs never double up, and calling this
// function more often than needed sends nothing extra. Subscriptions the push service says are gone are deleted.
//
// Deploy:   supabase functions deploy push --no-verify-jwt
// Secrets:  supabase secrets set VAPID_PUBLIC_KEY=... VAPID_PRIVATE_KEY=... VAPID_SUBJECT=mailto:hello@serenepk.com
// Schedule: see SETUP.md, Notifications (pg_cron + pg_net, every 5 minutes).
import webpush from 'npm:web-push@3.6.7'
import { createClient } from 'npm:@supabase/supabase-js@2'
import { isGone, plan, type Due } from './plan.ts'

const PUBLIC = Deno.env.get('VAPID_PUBLIC_KEY') ?? ''
const PRIVATE = Deno.env.get('VAPID_PRIVATE_KEY') ?? ''
const SUBJECT = Deno.env.get('VAPID_SUBJECT') ?? 'mailto:hello@serenepk.com'

Deno.serve(async () => {
  if (!PUBLIC || !PRIVATE) return Response.json({ error: 'VAPID keys are not set' }, { status: 500 })
  webpush.setVapidDetails(SUBJECT, PUBLIC, PRIVATE)
  const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } })

  const { data, error } = await db.rpc('due_pushes')
  if (error) return Response.json({ error: error.message }, { status: 500 })
  const messages = plan((data ?? []) as Due[])

  let sent = 0, gone = 0, failed = 0
  const dead: string[] = []
  // a few at a time, so one slow push service does not hold up the rest
  for (let i = 0; i < messages.length; i += 20) {
    await Promise.all(messages.slice(i, i + 20).map(async (m) => {
      try {
        await webpush.sendNotification({ endpoint: m.endpoint, keys: m.keys }, m.payload, { TTL: m.ttl, urgency: 'normal' })
        sent++
      } catch (e) {
        const status = (e as { statusCode?: number }).statusCode
        if (isGone(status)) { dead.push(m.endpoint); gone++ } else failed++
      }
    }))
  }
  if (dead.length) await db.from('push_subscriptions').delete().in('endpoint', dead)
  return Response.json({ due: messages.length, sent, gone, failed })
})
