/* Anonymous visit counts, for the main admin's Traffic tab in the staff room.
   Only tallies are sent: which page was opened, and once per browsing session the kind of device, the language,
   roughly where the visit came from (search, social media, a link, or typed in) and whether it is the app.
   No ID, no cookie, nothing written by the visitor, and nothing that could single out one person.
   "First visit today" and "came back" are worked out here from one date kept on this device, and only the yes or
   no is sent. Browsers that ask not to be tracked send nothing at all, and the staff room is never counted. */
import { supabase } from './supabase'
import { isNative } from '../native'

type Kind = 'view' | 'visit' | 'visitor'

const SEARCH = /(^|\.)(google|bing|duckduckgo|yahoo|yandex|ecosia|baidu|brave|startpage|qwant)\./
const SOCIAL = /(^|\.)(instagram|facebook|fb|messenger|whatsapp|wa|t|x|twitter|tiktok|linkedin|lnkd|reddit|youtube|youtu|snapchat|pinterest|telegram|threads|discord)\./

function quiet(): boolean {
  try {
    const n = navigator as Navigator & { globalPrivacyControl?: boolean; msDoNotTrack?: string }
    return n.globalPrivacyControl === true || n.doNotTrack === '1' || n.msDoNotTrack === '1' || n.webdriver === true
  } catch { return true }
}

function device(): 'phone' | 'tablet' | 'computer' {
  const ua = navigator.userAgent
  if (/iPad|Tablet/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1) || (/Android/.test(ua) && !/Mobile/.test(ua))) return 'tablet'
  if (/Mobi|iPhone|Android/i.test(ua)) return 'phone'
  return 'computer'
}

function source(): 'direct' | 'search' | 'social' | 'link' {
  try {
    if (!document.referrer) return 'direct'
    const host = new URL(document.referrer).hostname.replace(/^www\./, '')
    if (host === location.hostname.replace(/^www\./, '')) return 'direct'
    if (SEARCH.test(host + '.')) return 'search'
    if (SOCIAL.test(host + '.') || host === 't.co') return 'social'
    return 'link'
  } catch { return 'direct' }
}

/** A page's path with any long identifiers folded, so /community/thread/abc123… counts as one page. */
export function cleanPath(p: string): string {
  const parts = p.toLowerCase().split('?')[0].split('#')[0].split('/').map((s) =>
    /^[0-9a-f-]{16,}$/.test(s) || /^\d+$/.test(s) || s.length > 24 ? ':id' : s.replace(/[^a-z0-9_-]/g, ''))
  const out = parts.join('/').replace(/\/+$/, '')
  return out === '' ? '/' : out
}

// Pakistan date, so "today" matches the server's day
const today = () => new Date(Date.now() + 5 * 36e5).toISOString().slice(0, 10)

function send(kind: Kind, args: Record<string, unknown>) {
  if (!supabase) return
  const go = () => { void supabase!.rpc('log_traffic', { p_kind: kind, ...args }).then(() => {}, () => {}) }
  const idle = (window as Window & { requestIdleCallback?: (f: () => void, o?: { timeout: number }) => number }).requestIdleCallback
  if (idle) idle(go, { timeout: 4000 }); else setTimeout(go, 1200)
}

let last = ''

/** Call on every route change. Counts a page view, and the visit itself the first time in a session. */
export function countView(pathname: string) {
  if (!supabase || import.meta.env.DEV || quiet()) return
  const path = cleanPath(pathname)
  if (path.startsWith('/staff') || path === last) return
  last = path

  try {
    if (!sessionStorage.getItem('sukoon:visit')) {
      sessionStorage.setItem('sukoon:visit', '1')
      const app = isNative || matchMedia('(display-mode: standalone)').matches
      const lang = (() => { try { return localStorage.getItem('sukoon-lang') === 'ur' ? 'ur' : 'en' } catch { return 'en' } })()
      send('visit', { p_device: device(), p_lang: lang, p_source: source(), p_app: app })

      const seen = localStorage.getItem('sukoon:last-day')
      const d = today()
      if (seen !== d) {
        localStorage.setItem('sukoon:last-day', d)
        send('visitor', { p_device: device(), p_who: seen ? 'back' : 'new' })
      }
    }
  } catch { /* private mode: page views still count */ }
  send('view', { p_path: path })
}
