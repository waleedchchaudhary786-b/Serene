/* Native glue for the iOS and Android apps (Capacitor). Does nothing on the website.
   The app runs the very same React code as the site, so every page, tool and animation is identical.
   This file only adds what a phone app needs and a browser tab does not. */
import { Capacitor } from '@capacitor/core'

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
  if (d) { d.close(); return true }
  if (!openDialog()) return false
  const ev = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })
  ;(ev as unknown as Record<string, boolean>)[SYNTHETIC] = true
  ;(document.activeElement ?? document).dispatchEvent(ev)
  return true
}

export function initNative(navigateBack: () => void) {
  if (!isNative) return
  document.documentElement.classList.add('native', `native-${platform}`)

  // Both platforms draw edge to edge; the layout pads itself with env(safe-area-inset-*).
  syncStatusBar(document.documentElement.dataset.theme === 'night' ? 'night' : 'day')

  // Hide the splash once the first frame has painted.
  requestAnimationFrame(() => requestAnimationFrame(() => { lazy.splash().then((m) => m.SplashScreen.hide({ fadeOutDuration: 450 })).catch(() => {}) }))

  // Android back button: close whatever is open first, then go back, then leave the app.
  lazy.app().then(({ App }) => {
    App.addListener('backButton', ({ canGoBack }) => {
      if (closeTopLayer()) return
      if (location.pathname !== '/' && (canGoBack || history.length > 1)) navigateBack()
      else App.minimizeApp()
    }).catch(() => {})
  }).catch(() => {})

  // A gentle tap under the finger on buttons, tabs and cards, like native controls.
  lazy.haptics().then(({ Haptics, ImpactStyle }) => {
    document.addEventListener('click', (e) => {
      const t = (e.target as Element | null)?.closest('button, [role="tab"], a.btn')
      if (t) Haptics.impact({ style: ImpactStyle.Light }).catch(() => {})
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
