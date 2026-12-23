/* Native glue for the iOS and Android apps (Capacitor). Does nothing on the website.
   The app runs the very same React code as the site, so every page, tool and animation is identical.
   This file only adds what a phone app needs and a browser tab does not. */
import { Capacitor } from '@capacitor/core'
import { getPrefs } from './services/prefs'

export const isNative = Capacitor.isNativePlatform()
export const platform = Capacitor.getPlatform() // 'ios' | 'android' | 'web'

/** Marks keyboard events we synthesise, so the Esc×2 quick-exit shortcut ignores them. */
export const SYNTHETIC = '__serene_synthetic'

// Plugins are Proxies: never resolve a promise with one (the runtime would look up .then on it),
// so these resolve to the module and each caller reads the plugin off it.
const lazy = {
  app: () => import('@capacitor/app'),
  bar: () => import('@capacitor/status-bar'),
  splash: () => import('@capacitor/splash-screen'),
  haptics: () => import('@capacitor/haptics'),
  clip: () => import('@capacitor/clipboard'),
  browser: () => import('@capacitor/browser'),
}

/** Match the status bar to the day or night theme. */
export async function syncStatusBar(theme: 'day' | 'night') {
  if (!isNative) return
  try {
    const { StatusBar, Style } = await lazy.bar()
    await StatusBar.setStyle({ style: theme === 'night' ? Style.Dark : Style.Light })
  } catch { /* plugin missing */ }
}

/** Leave immediately. Android closes the app. iOS cannot close an app, so a neutral page covers it. */
export async function nativeQuickExit() {
  try { sessionStorage.clear() } catch { /* ignore */ }
  document.body.style.visibility = 'hidden'
  history.replaceState(null, '', '/')
  try {
    if (platform === 'android') { await (await lazy.app()).App.exitApp(); return }
    await (await lazy.browser()).Browser.open({ url: 'https://www.google.com', presentationStyle: 'fullscreen' })
  } catch { /* ignore */ }
  setTimeout(() => { location.replace('/') }, 400)
}

function openDialog() {
  return document.querySelector('[role="dialog"], #menu')
}

/** Close the top-most open layer. Returns false when nothing was open. */
function closeTopLayer() {
  const d = document.querySelector('dialog[open]') as HTMLDialogElement | null
  // a cancel event lets the popup play its closing animation; close outright only if nothing handles it
  if (d) { if (d.dispatchEvent(new Event('cancel', { cancelable: true }))) d.close(); return true }
  if (!openDialog()) return false
  const ev = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })
  ;(ev as unknown as Record<string, boolean>)[SYNTHETIC] = true
  ;(document.activeElement ?? document).dispatchEvent(ev)
  return true
}

let started = false
export function initNative(navigateBack: () => void) {
  if (!isNative || started) return
  started = true
  document.documentElement.classList.add('native', `native-${platform}`)

  // Both platforms draw edge to edge; the layout pads itself with env(safe-area-inset-*).
  syncStatusBar(document.documentElement.dataset.serene === 'night' ? 'night' : 'day')

  // Hide the splash once the first frame has painted.
  requestAnimationFrame(() => requestAnimationFrame(() => { lazy.splash().then((m) => m.SplashScreen.hide({ fadeOutDuration: 450 })).catch(() => {}) }))

  // Android back button: close whatever is open first, then go back, then leave the app.
  // One handler only: clear anything a previous page load left registered on the native side,
  // and treat a second back event within 350 ms as the same press (otherwise one press could close a sheet AND leave the app).
  let lastBack = 0
  lazy.app().then(async ({ App }) => {
    await App.removeAllListeners().catch(() => {})
    await App.addListener('backButton', ({ canGoBack }) => {
      const now = Date.now()
      if (now - lastBack < 350) return
      lastBack = now
      if (closeTopLayer()) return
      if (location.pathname !== '/' && (canGoBack || history.length > 1)) navigateBack()
      else App.minimizeApp()
    })
  }).catch(() => {})

  // A gentle tap under the finger on buttons, tabs and cards, like native controls.
  lazy.haptics().then(({ Haptics, ImpactStyle }) => {
    document.addEventListener('click', (e) => {
      const t = (e.target as Element | null)?.closest('button, [role="tab"], a.btn')
      if (t && getPrefs().haptics) Haptics.impact({ style: ImpactStyle.Light }).catch(() => {})
    }, { capture: true, passive: true })
  }).catch(() => {})

  // Copy buttons use the system clipboard.
  lazy.clip().then(({ Clipboard }) => {
    try {
      Object.defineProperty(navigator, 'clipboard', {
        configurable: true,
        value: { ...(navigator.clipboard ?? {}), writeText: (text: string) => Clipboard.write({ string: text }) },
      })
    } catch { /* read-only in this WebView */ }
  }).catch(() => {})

  // Websites open in an in-app browser sheet; tel: and mailto: go to the phone and mail apps.
  document.addEventListener('click', (e) => {
    const a = (e.target as Element | null)?.closest('a[href]') as HTMLAnchorElement | null
    if (!a) return
    const href = a.getAttribute('href') || ''
    if (/^https?:\/\//.test(href) && new URL(href).host !== location.host) {
      e.preventDefault()
      lazy.browser().then((m) => m.Browser.open({ url: href })).catch(() => { window.open(href, '_system') })
    }
  }, true)
}

/** A gentle physical cue, for breathing phases and confirmations. Phones only; respects the haptics setting. */
/* iPhone Safari has no vibration API, but since iOS 18 toggling its built-in switch control gives a soft system tap.
   A hidden switch is toggled for each tap. It only works inside a tap or click, which is when we call it. */
const IOS_WEB = !isNative && typeof navigator !== 'undefined' &&
  (/iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1))
function iosTap() {
  // made for the moment and removed straight after, so no stray checkbox is ever left on the page
  const input = document.createElement('input')
  input.type = 'checkbox'; input.setAttribute('switch', ''); input.id = 'serene-haptic'; input.tabIndex = -1
  input.setAttribute('aria-hidden', 'true'); input.dataset.noHaptic = ''
  input.style.cssText = 'position:fixed;width:1px;height:1px;opacity:0;pointer-events:none;left:-9999px'
  const label = document.createElement('label')
  label.htmlFor = input.id; label.setAttribute('aria-hidden', 'true'); label.dataset.noHaptic = ''
  label.style.cssText = input.style.cssText
  document.body.append(input, label)
  try { label.click() } finally { input.remove(); label.remove() }
}

let lastBuzz = 0, doneAt = -1000
let breathTimers: number[] = []
/** A breath you can follow with your eyes closed: soft taps that grow stronger and closer as you breathe in, then weaker
    and further apart as you breathe out, for exactly as long as that part of the breath lasts. A hold is one still tap. */
export function buzzBreath(phase: 'in' | 'hold' | 'out' | 'rest', seconds: number) {
  if (performance.now() - doneAt < 500) return // let the "well done" pattern finish
  stopBuzz()
  if (!getPrefs().haptics) return
  if (phase === 'hold' || phase === 'rest' || seconds < 2) { buzz(phase === 'in' ? 'in' : 'hold'); return }
  // where each tap falls (0 to 1 through the breath) and how strong it is
  const n = Math.max(4, Math.round(seconds * 1.7)), beats = Array.from({ length: n }, (_, k) => { const u = k / n; return phase === 'in' ? { at: 1 - (1 - u) ** 1.5, s: u } : { at: u ** 1.5, s: 1 - u } })
  // iPhone browsers only allow a tap during a touch, so they get the single cue
  if (IOS_WEB) { buzz(phase); return }
  if (isNative) {
    lazy.haptics().then(({ Haptics, ImpactStyle }) => {
      breathTimers = beats.map((b) => window.setTimeout(() => { Haptics.impact({ style: b.s > 0.66 ? ImpactStyle.Heavy : b.s > 0.33 ? ImpactStyle.Medium : ImpactStyle.Light }).catch(() => {}) }, b.at * seconds * 1000))
    }).catch(() => {})
    return
  }
  const ua = (navigator as Navigator & { userActivation?: { hasBeenActive: boolean } }).userActivation
  if (ua && !ua.hasBeenActive) return
  const pattern: number[] = []
  beats.forEach((b, k) => {
    const on = Math.round(16 + b.s * 26), next = k + 1 < n ? beats[k + 1].at : 1
    pattern.push(on, Math.max(30, Math.round((next - b.at) * seconds * 1000) - on))
  })
  try { navigator.vibrate?.(pattern.slice(0, -1)) } catch { /* unsupported */ }
}
/** Stops a breath halfway, when someone pauses or leaves. */
export function stopBuzz() {
  if (performance.now() - doneAt < 500) return
  if (!breathTimers.length && isNative) return
  breathTimers.forEach(clearTimeout); breathTimers = []
  const ua = typeof navigator !== 'undefined' ? (navigator as Navigator & { userActivation?: { hasBeenActive: boolean } }).userActivation : undefined
  if (!isNative && !IOS_WEB && (!ua || ua.hasBeenActive)) try { navigator.vibrate?.(0) } catch { /* unsupported */ }
}
/** A gentle tap or pattern. 'tick' for taps, 'in'/'out'/'hold' for breathing, 'done' when something completes.
    Respects the "Gentle vibration" setting in Your space. */
export type Buzz = 'in' | 'out' | 'hold' | 'done' | 'tick' | 'snap' | 'latch' | 'heart' | 'nudge'
export function buzz(kind: Buzz = 'tick') {
  if (!getPrefs().haptics) return
  const now = performance.now()
  if (kind === 'tick' && now - lastBuzz < 80) return // one tap per touch, even when a button also buzzes itself
  lastBuzz = now
  if (kind === 'done') doneAt = now
  if (isNative) {
    lazy.haptics().then(({ Haptics, ImpactStyle, NotificationType }) => {
      // 'snap' is the small click of something falling into place; 'latch' a door coming to rest; 'heart' two soft beats; 'nudge' the end of a pull
      if (kind === 'snap') return Haptics.selectionStart().then(() => Haptics.selectionChanged()).then(() => Haptics.selectionEnd())
      if (kind === 'latch') return Haptics.impact({ style: ImpactStyle.Medium })
      if (kind === 'nudge') return Haptics.impact({ style: ImpactStyle.Heavy })
      if (kind === 'heart') return Haptics.impact({ style: ImpactStyle.Medium }).then(() => new Promise<void>((r) => setTimeout(r, 170))).then(() => Haptics.impact({ style: ImpactStyle.Light }))
      if (kind === 'done') return Haptics.notification({ type: NotificationType.Success })
      return Haptics.impact({ style: kind === 'in' ? ImpactStyle.Medium : ImpactStyle.Light })
    }).catch(() => {})
    return
  }
  // Browsers refuse vibration before the first tap, and log an error if asked, so wait for one.
  const ua = (navigator as Navigator & { userActivation?: { hasBeenActive: boolean; isActive?: boolean } }).userActivation
  if (ua && !ua.hasBeenActive) return
  if (IOS_WEB) {
    // the hidden switch would take focus from a text box and close the keyboard, so stay quiet while someone is typing
    const a = document.activeElement as HTMLElement | null
    if (a && (a.isContentEditable || /^(INPUT|TEXTAREA)$/.test(a.tagName)) && a.id !== 'serene-haptic') return
    // hand focus back to whatever had it, so the hidden switch never moves anyone's place on the page
    const tap = () => { const prev = document.activeElement as HTMLElement | null; iosTap(); if (prev && prev !== document.body) prev.focus({ preventScroll: true }); else (document.activeElement as HTMLElement | null)?.blur?.() }
    try { tap(); if (kind === 'done' || kind === 'in' || kind === 'latch' || kind === 'heart') setTimeout(tap, 110) } catch { /* older iOS: no haptics */ }
    return
  }
  try {
    const pattern = kind === 'in' ? [18, 60, 18] : kind === 'out' ? [40] : kind === 'done' ? [20, 80, 20, 80, 40] : kind === 'hold' ? [18] : kind === 'snap' ? [20] : kind === 'latch' ? [22, 50, 10] : kind === 'nudge' ? [28] : kind === 'heart' ? [26, 130, 14] : [16]
    navigator.vibrate?.(pattern)
  } catch { /* unsupported */ }
}

/** A light tap for every button, toggle, tab and chip across the site, so touches feel answered.
    Runs after the element's own click handler, so a button that already buzzes (with its own pattern) is not doubled. */
export function initHaptics() {
  if (typeof document === 'undefined') return
  const TAPPABLE = 'button, [role="button"], [role="switch"], [role="tab"], [role="option"], a.btn, a.card, summary, input[type="checkbox"], input[type="radio"], select'
  document.addEventListener('click', (e) => {
    const t = e.target as Element | null
    if (!t || !(e as PointerEvent).isTrusted) return
    const el = t.closest?.(TAPPABLE) as HTMLElement | null
    if (!el || el.closest('[data-no-haptic]') || (el as HTMLButtonElement).disabled || el.getAttribute('aria-disabled') === 'true') return
    buzz('tick')
  })
  // sliders tick as they snap from one step to the next
  document.addEventListener('input', (e) => { if ((e.target as HTMLInputElement)?.type === 'range') buzz('tick') })
}

/** Keep the screen awake during a guided exercise, so the phone does not dim mid-breath. */
let lock: { release: () => Promise<void> } | null = null
export async function holdAwake(on: boolean) {
  try {
    if (on && !lock) {
      const nav = navigator as Navigator & { wakeLock?: { request: (t: 'screen') => Promise<{ release: () => Promise<void> }> } }
      lock = (await nav.wakeLock?.request('screen')) ?? null
    } else if (!on && lock) { await lock.release(); lock = null }
  } catch { lock = null }
}

/** Share text through the phone's share sheet, or the browser's, or copy it. Returns how it went. */
export async function shareText(title: string, text: string): Promise<'shared' | 'copied' | 'failed'> {
  try {
    if (isNative) {
      const { Share } = await import('@capacitor/share')
      await Share.share({ title, text, dialogTitle: title })
      return 'shared'
    }
    if (navigator.share) { await navigator.share({ title, text }); return 'shared' }
  } catch (e) {
    if ((e as Error)?.name === 'AbortError') return 'failed'
  }
  try { await navigator.clipboard.writeText(text); return 'copied' } catch { return 'failed' }
}
