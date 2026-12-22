import { flashFace } from './buddyMood'
import { practise, type Kind } from './practice'
/* Small shared pieces of care, all kept on this device: trusted people, days you showed up,
   and the scheduling of gentle reminders in the app. */
import { useSyncExternalStore } from 'react'
import { local } from './store'
import { isNative, platform } from '../native'

/* ── my people ─────────────────────────────────────────── */
export type Person = { id: string; name: string; phone: string }
const subs = new Set<() => void>()
let people: Person[] = local.get<Person[]>('people', [])
export function usePeople() {
  return useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f) }, () => people, () => people)
}
export function savePeople(n: Person[]) { people = n; local.set('people', n); subs.forEach((f) => f()) }

/** Digits for wa.me and tel: links. Pakistani numbers written 03xx become 923xx. */
export function digits(phone: string) {
  let d = phone.replace(/[^\d+]/g, '')
  if (d.startsWith('+')) d = d.slice(1)
  else if (d.startsWith('00')) d = d.slice(2)
  else if (d.startsWith('0')) d = '92' + d.slice(1)
  return d
}
export const telHref = (phone: string) => `tel:${phone.replace(/[^\d+]/g, '')}`
export const waHref = (text: string, phone?: string) => `https://wa.me/${phone ? digits(phone) : ''}?text=${encodeURIComponent(text)}`
/** iOS and Android disagree on how to attach a body to an sms: link. */
export const smsHref = (text: string, phone = '') => {
  const ios = platform === 'ios' || /iPhone|iPad|iPod/.test(navigator.userAgent)
  return `sms:${phone.replace(/[^\d+]/g, '')}${ios ? '&' : '?'}body=${encodeURIComponent(text)}`
}

/* ── days you showed up (never resets, never a streak) ─── */
const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
/** A day you showed up. With a kind of exercise, it also counts as practice (points and the streak).
    The crisis page calls it without one: being there is never scored. */
export function markShowedUp(kind?: Kind) {
  flashFace('joy', 2200)
  if (kind) practise(kind)
  const s = new Set(local.get<string[]>('showed-up', []))
  if (s.has(dayKey())) return
  s.add(dayKey()); local.set('showed-up', [...s])
}
export const showedUpDays = () => local.get<string[]>('showed-up', []).length

/* ── reminders in the app ──────────────────────────────── */
export async function scheduleDaily(id: number, time: string | null, body: string): Promise<'ok' | 'denied' | 'unavailable'> {
  if (!isNative) return 'unavailable'
  try {
    const { LocalNotifications } = await import('@capacitor/local-notifications')
    await LocalNotifications.cancel({ notifications: [{ id }] }).catch(() => {})
    if (!time) return 'ok'
    let p = await LocalNotifications.checkPermissions()
    if (p.display !== 'granted') p = await LocalNotifications.requestPermissions()
    if (p.display !== 'granted') return 'denied'
    const [hour, minute] = time.split(':').map(Number)
    // Neutral words on purpose: other people can see lock screens.
    await LocalNotifications.schedule({ notifications: [{ id, title: 'Serene', body, schedule: { on: { hour, minute }, allowWhileIdle: true } }] })
    return 'ok'
  } catch { return 'unavailable' }
}
export const REMINDER = { checkin: 1001, worry: 1002, winddown: 1003 } as const

/* ── "open now", in Pakistan time whatever the phone's time zone ── */
type Window = { days: number[]; from: string; to: string }
export const HOURS: Record<string, Window> = {
  'pk-rozan': { days: [1, 2, 3, 4, 5], from: '09:30', to: '17:00' },
  'pk-drf': { days: [1, 2, 3, 4, 5], from: '09:00', to: '17:00' },
  'pk-taskeen': { days: [1, 2, 3, 4, 5, 6], from: '11:00', to: '23:00' },
}
const DAY = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
function pkNow() {
  const n = new Date(Date.now() + (new Date().getTimezoneOffset() + 300) * 60000) // UTC+5
  return { day: n.getDay(), mins: n.getHours() * 60 + n.getMinutes() }
}
const toMin = (t: string) => { const [h, m] = t.split(':').map(Number); return h * 60 + m }
const fmt = (t: string) => { const [h, m] = t.split(':').map(Number); return `${((h + 11) % 12) + 1}${m ? ':' + String(m).padStart(2, '0') : ''} ${h < 12 ? 'am' : 'pm'}` }
/** Lines that say, on their own site, that they never close. */
const ALWAYS = ['pk-1122', 'pk-115', 'pk-15', 'pk-1123']
export function openStatus(id: string, always = false): { open: boolean; text: string } | null {
  if (always || ALWAYS.includes(id)) return { open: true, text: 'Open now · round the clock' }
  const w = HOURS[id]
  if (!w) return null
  const { day, mins } = pkNow()
  if (w.days.includes(day) && mins >= toMin(w.from) && mins < toMin(w.to)) return { open: true, text: `Open now · until ${fmt(w.to)}` }
  for (let i = 0; i < 8; i++) {
    const d = (day + i) % 7
    if (w.days.includes(d) && (i > 0 || mins < toMin(w.from))) return { open: false, text: `Closed · opens ${i === 0 ? 'today' : i === 1 ? 'tomorrow' : DAY[d]} ${fmt(w.from)}` }
  }
  return null
}

/* ── things to say when it is hard to find words ───────── */
export const SCRIPTS = [
  { k: 'call', t: 'Ask them to call', text: 'Hey, I’m not doing okay right now. Could you call me when you can?' },
  { k: 'come', t: 'Ask them to come', text: 'I’m really struggling and I don’t want to be alone. Can you come over or stay with me for a bit?' },
  { k: 'unsafe', t: 'Say you’re not safe', text: 'I’m having thoughts of hurting myself and I’m scared. Please call me or come now.' },
  { k: 'talk', t: 'Ask for a talk later', text: 'Things have been heavy lately. Could we talk properly sometime this week? It would really help.' },
  { k: 'parent', t: 'Tell a parent', text: 'I’ve been finding things really hard and I need you to listen without being upset with me. Can we talk tonight?' },
] as const
