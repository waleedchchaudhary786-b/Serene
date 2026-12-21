/* Where someone is in each program, kept on this device. One new step opens on each day they come back:
   finishing a step today means the next one waits until tomorrow, and a missed day never locks anything. */
import { useSyncExternalStore } from 'react'
import { local } from './store'
import { practise } from './practice'
import { programById, type ProgramId } from '../data/programs'

export type Progress = { start: string; done: string[] } // done[k] is the day step k was finished
type All = Partial<Record<ProgramId, Progress>>
const pad = (n: number) => String(n).padStart(2, '0')
export const today = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`

let all: All = local.get<All>('programs', {})
const subs = new Set<() => void>()
const save = (n: All) => { all = n; local.set('programs', n); subs.forEach((f) => f()) }
addEventListener('storage', (e) => { if (e.key === 'sukoon:programs') { all = local.get<All>('programs', {}); subs.forEach((f) => f()) } })
export const usePrograms = () => useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f) }, () => all, () => all)

export type State = { started: boolean; done: number; total: number; next: number | null; openToday: boolean; finished: boolean; doneToday: boolean }
export function stateOf(id: ProgramId, a: All = all): State {
  const p = a[id], total = programById(id)!.steps.length
  if (!p) return { started: false, done: 0, total, next: 0, openToday: true, finished: false, doneToday: false }
  const done = p.done.length, doneToday = p.done[done - 1] === today()
  return { started: true, done, total, next: done < total ? done : null, openToday: done < total && !doneToday, finished: done >= total, doneToday }
}

export function start(id: ProgramId) { save({ ...all, [id]: { start: today(), done: [] } }) }
export function finishStep(id: ProgramId) {
  const p = all[id]; if (!p) return
  const s = stateOf(id); if (!s.openToday) return
  save({ ...all, [id]: { ...p, done: [...p.done, today()] } })
  practise('program')
}
export function leave(id: ProgramId) { const n = { ...all }; delete n[id]; save(n) }
/** Programs someone has started and not finished, for "continue where you left off". */
export const active = (a: All = all) => (Object.keys(a) as ProgramId[]).filter((id) => !stateOf(id, a).finished)
