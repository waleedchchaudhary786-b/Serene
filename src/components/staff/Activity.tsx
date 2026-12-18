/* What staff did, newest first. Only the main admin can read this; the database writes it and nobody can edit it. */
import { useEffect, useMemo, useState } from 'react'
import { RefreshCw } from 'lucide-react'
import { supabase } from '../../services/supabase'

type Row = { id: number; at: string; actor: string; action: string; detail: string }

const day = (iso: string) => new Date(iso).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })
const time = (iso: string) => new Date(iso).toLocaleTimeString('en-GB', { hour: 'numeric', minute: '2-digit' })

export function Activity({ me }: { me: string }) {
  const [rows, setRows] = useState<Row[] | null>(null)
  const [who, setWho] = useState('all')
  const [busy, setBusy] = useState(false)

  const load = async () => {
    if (!supabase) return
    setBusy(true)
    const { data } = await supabase.from('staff_log').select('*').order('at', { ascending: false }).limit(300)
    setRows((data as Row[]) ?? []); setBusy(false)
  }
  useEffect(() => { void load() }, [])

  const people = useMemo(() => [...new Set((rows ?? []).map((r) => r.actor))].sort(), [rows])
  const shown = (rows ?? []).filter((r) => who === 'all' || r.actor === who)
  const groups = shown.reduce<{ d: string; rows: Row[] }[]>((acc, r) => {
    const d = day(r.at)
    if (acc.at(-1)?.d === d) acc.at(-1)!.rows.push(r); else acc.push({ d, rows: [r] })
    return acc
  }, [])

  return (
    <div className="space-y-5" data-no-tr>
      <p className="text-[0.92rem] text-muted">Everything staff do here is written down by the database. Only you can see it, and nobody can change or delete it. Kept for six months.</p>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <select value={who} onChange={(e) => setWho(e.target.value)} aria-label="Whose actions" className="h-10 rounded-full border border-line bg-surface px-4 text-[0.88rem]">
          <option value="all">Everyone</option>
          {people.map((p) => <option key={p} value={p}>{p === me.toLowerCase() ? `${p} (you)` : p}</option>)}
        </select>
        <button type="button" onClick={() => void load()} className="btn btn-ghost inline-flex h-9 min-h-0 items-center gap-2 px-3.5 text-[0.85rem]">
          <RefreshCw size={14} className={busy ? 'animate-spin' : ''} aria-hidden /> Update
        </button>
      </div>
      {rows === null ? <p className="text-muted">Loading…</p> : !groups.length ? (
        <p className="rounded-2xl border border-dashed border-line p-6 text-center text-muted">Nothing yet. Staff actions show up here as they happen.</p>
      ) : groups.map((g) => (
        <section key={g.d}>
          <h3 className="label">{g.d}</h3>
          <ul className="mt-2 divide-y divide-line rounded-2xl border border-line bg-surface">
            {g.rows.map((r) => (
              <li key={r.id} className="flex gap-4 px-4 py-3">
                <span className="w-16 shrink-0 pt-0.5 font-mono text-[0.75rem] text-muted tabular-nums">{time(r.at)}</span>
                <span className="min-w-0 text-[0.92rem]">
                  <b className="font-medium break-all">{r.actor === me.toLowerCase() ? 'You' : r.actor}</b> {r.action}
                  {r.detail && <span className="block truncate text-muted">“{r.detail}”</span>}
                </span>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}
