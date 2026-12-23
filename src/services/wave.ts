/* Riding the wave (urge surfing). The timer lives here, so someone can leave the tool to read or listen and still be riding.
   It counts from the clock, not from ticks, so a sleeping phone never makes it run long. */
import { useSyncExternalStore } from 'react'
import { buzz } from '../native'

export type Wave = { mins: 5 | 15; run: boolean; left: number; before: number }
let w: Wave = { mins: 5, run: false, left: 300, before: 7 }
let end = 0, id = 0
const subs = new Set<() => void>()
const set = (p: Partial<Wave>) => { w = { ...w, ...p }; subs.forEach((f) => f()) }
export const useWave = () => useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f) }, () => w, () => w)

const tick = () => {
  const left = Math.max(0, Math.round((end - Date.now()) / 1000))
  if (left === w.left) return
  if (left && left % 60 === 0) buzz('tick')
  if (!left) { clearInterval(id); buzz('done') }
  set({ left, run: left > 0 })
}
export function ride(on: boolean) {
  clearInterval(id)
  if (on && w.left > 0) { end = Date.now() + w.left * 1000; id = window.setInterval(tick, 500) }
  set({ run: on && w.left > 0 })
}
export function resetWave(mins: 5 | 15 = w.mins) { clearInterval(id); set({ mins, run: false, left: mins * 60 }) }
export const setBefore = (before: number) => set({ before })
export const jump = (q: number) => { const left = Math.round(w.mins * 60 * (1 - q)); end = Date.now() + left * 1000; set({ left }) }
