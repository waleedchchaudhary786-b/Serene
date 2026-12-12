/* Notifications the person chooses: a daily check-in at their time, and community alerts (a reply, or a post that helped).
   On the website and the home-screen app they are Web Push, sent by Serene's "push" server function.
   In the store app the check-in is a local reminder the phone schedules itself, and community alerts are not offered yet.
   What leaves the device: this browser's push address and keys, the chosen time, time zone, language and switches.
   Never anything anyone wrote. Lock-screen words are always neutral. */
import { useSyncExternalStore } from 'react'
import { local } from './store'
import { accessToken, supabase } from './supabase'
import { isIOS } from './install'
import { isNative } from '../native'
import { REMINDER, scheduleDaily } from './care'

export type NotifyPrefs = { checkin: boolean; time: string; replies: boolean; helped: boolean }
const KEY = 'notify'
const DEFAULT: NotifyPrefs = { checkin: false, time: '20:30', replies: false, helped: false }
export const CHECKIN_WORDS = 'A quiet minute for yourself?'

const VAPID = import.meta.env.VITE_VAPID_PUBLIC_KEY as string | undefined
const PREVIEW = !import.meta.env.PROD || import.meta.env.VITE_ROUTER === 'memory'

/** Why push is or is not possible here.
    native: the store app (check-in only, as a local reminder) · ios-install: an iPhone needs Serene on the Home Screen first
    preview / no-server: this copy of the site cannot send pushes · unsupported: the browser cannot · denied: the person blocked them */
export type Support = 'ok' | 'native' | 'ios-install' | 'preview' | 'no-server' | 'unsupported' | 'denied'

const standalone = () => {
  try { return matchMedia('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true } catch { return false }
}

export function support(): Support {
  if (isNative) return 'native'
  if (typeof window === 'undefined') return 'unsupported'
  const capable = 'Notification' in window && 'PushManager' in window && 'serviceWorker' in navigator
  if (!capable) return isIOS && !standalone() ? 'ios-install' : 'unsupported'
  if (PREVIEW) return 'preview'
  if (!supabase || !VAPID) return 'no-server'
  if (Notification.permission === 'denied') return 'denied'
  return 'ok'
}

/* ── settings, shared by every component that shows them ── */
// the store app's older daily reminder setting carries over the first time
const old = local.get<{ reminder?: { on: boolean; time: string } }>('prefs', {}).reminder
let state: NotifyPrefs = { ...DEFAULT, ...(old?.on ? { checkin: isNative, time: old.time } : {}), ...local.get<Partial<NotifyPrefs>>(KEY, {}) }
const subs = new Set<() => void>()
const emit = () => subs.forEach((f) => f())
export function useNotify(): NotifyPrefs {
  return useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f) }, () => state, () => state)
}
const store = (n: NotifyPrefs) => { state = n; local.set(KEY, n); emit() }

const tz = () => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Karachi' } catch { return 'Asia/Karachi' } }
const lang = () => { try { return localStorage.getItem('sukoon-lang') === 'ur' ? 'ur' : 'en' } catch { return 'en' } }

function keyBytes(b64: string) {
  const pad = '='.repeat((4 - (b64.length % 4)) % 4)
  const raw = atob((b64 + pad).replace(/-/g, '+').replace(/_/g, '/'))
  return Uint8Array.from(raw, (c) => c.charCodeAt(0))
}

async function registration(): Promise<ServiceWorkerRegistration | null> {
  try {
    const now = await navigator.serviceWorker.getRegistration()
    if (now) return now
    // the worker registers on page load; give it a moment if the settings were opened straight away
    return await Promise.race([navigator.serviceWorker.ready, new Promise<null>((r) => setTimeout(() => r(null), 4000))])
  } catch { return null }
}

export type Result = 'ok' | 'denied' | 'unavailable' | 'failed'

/** Save new settings and make the phone or browser match them. Call from a tap, so the permission prompt is allowed. */
export async function applyNotify(next: NotifyPrefs): Promise<Result> {
  const s = support()
  if (s === 'native') {
    store({ ...next, replies: false, helped: false })
    const r = await scheduleDaily(REMINDER.checkin, next.checkin ? next.time : null, CHECKIN_WORDS)
    if (r === 'denied') { store({ ...state, checkin: false }); return 'denied' }
    return r === 'ok' ? 'ok' : 'unavailable'
  }
  if (s !== 'ok') return s === 'denied' ? 'denied' : 'unavailable'

  const any = next.checkin || next.replies || next.helped
  if (!any) { store(next); await unsubscribe(); return 'ok' }

  if (Notification.permission !== 'granted') {
    const p = await Notification.requestPermission().catch(() => 'denied' as NotificationPermission)
    if (p !== 'granted') { store({ ...next, checkin: false, replies: false, helped: false }); return 'denied' }
  }
  try {
    const reg = await registration()
    if (!reg || !(await accessToken())) return 'unavailable'
    const sub = (await reg.pushManager.getSubscription()) ?? (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: keyBytes(VAPID!) }))
    const j = sub.toJSON() as { endpoint: string; keys: { p256dh: string; auth: string } }
    const { error } = await supabase!.rpc('save_push', {
      p_endpoint: j.endpoint, p_p256dh: j.keys.p256dh, p_auth: j.keys.auth,
      p_checkin: next.checkin ? next.time : null, p_tz: tz(), p_lang: lang(), p_replies: next.replies, p_helped: next.helped,
    })
    if (error) return 'failed'
    store(next)
    return 'ok'
  } catch { return 'failed' }
}

/** Turn everything off on this browser and forget it on the server. Used by the switches and by "Erase everything". */
export async function unsubscribe(): Promise<void> {
  try {
    if (isNative) { await scheduleDaily(REMINDER.checkin, null, ''); return }
    if (!('serviceWorker' in navigator)) return
    const reg = await navigator.serviceWorker.getRegistration()
    const sub = await reg?.pushManager?.getSubscription()
    if (!sub) return
    if (supabase) await supabase.rpc('drop_push', { p_endpoint: sub.endpoint })
    await sub.unsubscribe()
  } catch { /* nothing to undo */ }
}

/** If the person switches language, their next pushes follow. Quietly re-saves when something is on. */
export async function resyncLanguage() {
  if (support() !== 'ok' || !(state.checkin || state.replies || state.helped) || Notification.permission !== 'granted') return
  await applyNotify(state)
}
