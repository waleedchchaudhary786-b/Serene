// node --experimental-strip-types --test supabase/functions/push/plan.test.ts
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { isGone, plan, words, type Due } from './plan.ts'

const row = (o: Partial<Due> = {}): Due => ({ endpoint: 'https://push.example/1', p256dh: 'pk', auth: 'au', kind: 'checkin', lang: 'en', ...o })

test('check-in words are neutral and open Progress', () => {
  const [m] = plan([row()])
  const p = JSON.parse(m.payload)
  assert.equal(p.title, 'Serene')
  assert.equal(p.body, 'A quiet minute for yourself?')
  assert.equal(p.url, 'progress')
  assert.equal(p.kind, 'checkin')
  assert.deepEqual(m.keys, { p256dh: 'pk', auth: 'au' })
  assert.equal(m.ttl, 4 * 3600)
})

test('community alerts open the community and never carry post text', () => {
  const [r, h] = plan([row({ kind: 'reply' }), row({ kind: 'helped' })])
  assert.equal(JSON.parse(r.payload).body, 'Someone replied to you')
  assert.equal(JSON.parse(h.payload).body, 'Something you shared helped someone')
  for (const m of [r, h]) {
    const p = JSON.parse(m.payload)
    assert.equal(p.url, 'community')
    assert.deepEqual(Object.keys(p).sort(), ['body', 'kind', 'title', 'url'])
  }
})

test('Urdu subscribers get Urdu, anything unknown falls back to English', () => {
  assert.equal(JSON.parse(plan([row({ lang: 'ur' })])[0].payload).body, words('checkin', 'ur'))
  assert.match(words('reply', 'ur'), /[؀-ۿ]/)
  assert.equal(words('reply', 'fr'), 'Someone replied to you')
})

test('duplicates are dropped, a check-in and an alert to one browser both go', () => {
  const out = plan([row(), row(), row({ kind: 'reply' })])
  assert.equal(out.length, 2)
})

test('broken rows are skipped', () => {
  // @ts-expect-error testing bad input
  assert.equal(plan([row({ endpoint: '' }), row({ kind: 'spam' }), null]).length, 0)
})

test('only 404 and 410 forget a subscription', () => {
  assert.equal(isGone(404), true)
  assert.equal(isGone(410), true)
  for (const s of [undefined, 400, 413, 429, 500, 503]) assert.equal(isGone(s), false)
})
