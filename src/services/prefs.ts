/* Personal settings, kept on this device only. Read before the app renders so the first frame is already right. */
import { useSyncExternalStore } from 'react'
import { local } from './store'

export type Prefs = {
  text: 1 | 1.1 | 1.2
  calm: boolean // calmer motion: fewer moving parts, no parallax
  haptics: boolean // gentle vibration in breathing and on buttons (phones)
  reminder: { on: boolean; time: string } // daily check-in nudge, app only
}

const DEFAULT: Prefs = { text: 1, calm: false, haptics: true, reminder: { on: false, time: '20:30' } }

let state: Prefs = { ...DEFAULT, ...local.get<Partial<Prefs>>('prefs', {}) }
const subs = new Set<() => void>()

/** Low-power phones get a lighter page: no animated film grain, fewer blurs. Decided once per launch. */
export const lite = (() => {
  try {
    const n = navigator as Navigator & { deviceMemory?: number }
    const coarse = matchMedia('(pointer: coarse)').matches
    return coarse && ((n.deviceMemory ?? 8) <= 4 || (navigator.hardwareConcurrency ?? 8) <= 4)
  } catch { return false }
})()

export const touch = (() => { try { return matchMedia('(pointer: coarse)').matches } catch { return false } })()

function apply(p: Prefs) {
  const html = document.documentElement
  html.style.fontSize = p.text === 1 ? '' : `${p.text * 100}%`
  html.classList.toggle('calm', p.calm)
  html.classList.toggle('lite', lite)
  html.classList.toggle('touch', touch)
}

/** Make every "prefers reduced motion" check in the site (hooks and CSS-in-JS) follow the calmer-motion setting too. */
function patchReducedMotion() {
  try {
    const real = window.matchMedia.bind(window)
    window.matchMedia = (q: string) => {
      const m = real(q)
      if (!/prefers-reduced-motion:\s*reduce/.test(q) || !state.calm) return m
      // A MediaQueryList's properties are read-only and its methods need the real object as `this`, so wrap it.
      return new Proxy(m, {
        get(target, prop) {
          if (prop === 'matches') return true
          const v = Reflect.get(target, prop, target)
          return typeof v === 'function' ? v.bind(target) : v
        },
      })
    }
  } catch { /* ignore */ }
}

export function initPrefs() {
  apply(state)
  patchReducedMotion()
}

export function setPrefs(patch: Partial<Prefs>) {
  state = { ...state, ...patch }
  local.set('prefs', state)
  apply(state)
  subs.forEach((f) => f())
}

export function getPrefs() { return state }

export function usePrefs(): Prefs {
  return useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f) }, () => state, () => state)
}
