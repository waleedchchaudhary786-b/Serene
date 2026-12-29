/* Installing Serene from the browser, as an app on the home screen.
   Android and desktop Chrome hand us an install prompt we can show from our own button.
   iPhones and iPads never do: there, people add it through Safari's Share menu, so we show them how. */
import { useSyncExternalStore } from 'react'
import { isNative } from '../native'

type PromptEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }> }

let deferred: PromptEvent | null = null
let installed = false
const subs = new Set<() => void>()
const emit = () => subs.forEach((f) => f())

const standalone = () =>
  typeof window !== 'undefined' &&
  (matchMedia('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true)

export const isIOS = typeof navigator !== 'undefined' &&
  (/iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1))

export const isAndroid = typeof navigator !== 'undefined' && /Android/.test(navigator.userAgent)

/** Start listening, and register the offline copy. Called once at start-up. */
export function initInstall() {
  if (typeof window === 'undefined' || isNative) return
  addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferred = e as PromptEvent; emit() })
  addEventListener('appinstalled', () => { installed = true; deferred = null; emit() })

  // The offline copy: only on the real site (not inside the app-store builds, the dev server or the preview frame)
  if ('serviceWorker' in navigator && import.meta.env.PROD && import.meta.env.VITE_ROUTER !== 'memory') {
    addEventListener('load', () => {
      navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`, { scope: import.meta.env.BASE_URL }).catch(() => { /* the site still works online */ })
    })
  }
}

export type InstallState = {
  /** Already running as an installed app, or inside the store app. Nothing to offer. */
  done: boolean
  /** The browser offered an install prompt we can trigger from a button. */
  canPrompt: boolean
  /** An iPhone or iPad in the browser: show the Add to Home Screen steps instead. */
  ios: boolean
  /** An Android browser. Pages opened from Gmail and other apps never offer the prompt, so there we show the steps. */
  android: boolean
}

let snap: InstallState = { done: false, canPrompt: false, ios: false, android: false }
const read = (): InstallState => {
  const next = { done: isNative || installed || standalone(), canPrompt: !!deferred, ios: isIOS && !isNative, android: isAndroid && !isNative }
  if (next.done !== snap.done || next.canPrompt !== snap.canPrompt || next.ios !== snap.ios || next.android !== snap.android) snap = next
  return snap
}

export function useInstall(): InstallState {
  return useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f) }, read, read)
}

/** Shows the browser's own install prompt. Returns true when the person said yes. */
export async function promptInstall(): Promise<boolean> {
  if (!deferred) return false
  const d = deferred
  deferred = null; emit()
  await d.prompt()
  const { outcome } = await d.userChoice
  if (outcome === 'accepted') { installed = true; emit() }
  return outcome === 'accepted'
}
