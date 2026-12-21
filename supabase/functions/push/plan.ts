// What each push says, and what to do with each push service's answer. Pure, so it can be tested without Deno.
// Lock screens are seen by other people, so the words never say what anyone wrote, only that something happened.

export type Kind = 'checkin' | 'reply' | 'helped'
export type Due = { endpoint: string; p256dh: string; auth: string; kind: Kind; lang: 'en' | 'ur' }
export type Message = { endpoint: string; keys: { p256dh: string; auth: string }; payload: string; ttl: number }

const WORDS: Record<'en' | 'ur', Record<Kind, string>> = {
  en: {
    checkin: 'A quiet minute for yourself?',
    reply: 'Someone replied to you',
    helped: 'Something you shared helped someone',
  },
  ur: {
    checkin: 'اپنے لیے ایک پُرسکون لمحہ؟',
    reply: 'کسی نے آپ کو جواب دیا',
    helped: 'آپ کی کہی بات سے کسی کو مدد ملی',
  },
}
// paths are relative to the site's own address, so a site served from a sub-folder still opens the right page
const PATHS: Record<Kind, string> = { checkin: 'progress', reply: 'community', helped: 'community' }
// a check-in is only worth showing for a few hours; community alerts can wait a day for a phone that is off
const TTL: Record<Kind, number> = { checkin: 4 * 3600, reply: 24 * 3600, helped: 24 * 3600 }

export function words(kind: Kind, lang: string = 'en'): string {
  return WORDS[lang === 'ur' ? 'ur' : 'en'][kind]
}

/** One message per row. The same browser can get a check-in and a community alert in the same run: the tag keeps them apart. */
export function plan(rows: Due[]): Message[] {
  const seen = new Set<string>()
  const out: Message[] = []
  for (const r of rows) {
    if (!r?.endpoint || !r.p256dh || !r.auth || !(r.kind in PATHS)) continue
    const k = `${r.endpoint}|${r.kind}`
    if (seen.has(k)) continue
    seen.add(k)
    out.push({
      endpoint: r.endpoint,
      keys: { p256dh: r.p256dh, auth: r.auth },
      payload: JSON.stringify({ title: 'Serene', body: words(r.kind, r.lang), kind: r.kind, url: PATHS[r.kind] }),
      ttl: TTL[r.kind],
    })
  }
  return out
}

/** 404 and 410 mean the browser threw the subscription away (app removed, permission revoked): forget it.
    Anything else (rate limits, a push service having a bad minute) is left alone. */
export function isGone(status: number | undefined): boolean {
  return status === 404 || status === 410
}
