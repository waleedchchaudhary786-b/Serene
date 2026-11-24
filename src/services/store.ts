/* Data access with a local fallback, so the site works before Supabase is set up,
   and help never fails to load because a database is down. */
import { supabase } from './supabase'
import { HELPLINES, type Helpline } from '../data/helplines'

export async function getHelplines(): Promise<Helpline[]> {
  if (!supabase) return HELPLINES
  try {
    const { data, error } = await supabase.from('helplines').select('*').eq('active', true).order('sort')
    if (error || !data?.length) return HELPLINES
    return data as Helpline[]
  } catch {
    return HELPLINES
  }
}

/** Small local-storage wrapper. Throws never. */
export const local = {
  get<T>(k: string, fallback: T): T {
    try { const v = localStorage.getItem(`sukoon:${k}`); return v ? (JSON.parse(v) as T) : fallback } catch { return fallback }
  },
  set(k: string, v: unknown) {
    try { localStorage.setItem(`sukoon:${k}`, JSON.stringify(v)) } catch { /* ignore */ }
  },
}
