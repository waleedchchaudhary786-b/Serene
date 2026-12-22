import type { SupabaseClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

/* The database library is about 200 KB, and nothing on the first screen needs it. So `supabase` here is a stand-in that is
   used exactly like the real client: the first call fetches the library, and every call is passed on in order. */
type Box = { v: unknown }
const RAW = Symbol('raw')
let client: Promise<Box> | null = null
const real = () => (client ??= import('@supabase/supabase-js').then((m) => ({ v: m.createClient(url!, key!) })).catch((e) => { client = null; throw e }))
const isStandIn = (x: unknown): x is { [RAW]: () => Promise<Box> } => typeof x === 'function' && RAW in x

/** `get` gives the value once the library is here. Values travel in a box, so a query does not run until someone awaits it. */
function standIn(get: () => Promise<Box>, self?: () => Promise<Box>): unknown {
  return new Proxy(function () {}, {
    has: (_t, k) => k === RAW,
    get(_t, k) {
      if (k === RAW) return get
      if (k === 'then') return (ok?: (v: unknown) => unknown, no?: (e: unknown) => unknown) => get().then((b) => b.v).then(ok, no)
      if (k === 'catch') return (no: (e: unknown) => unknown) => get().then((b) => b.v).catch(no)
      if (k === 'finally') return (f: () => void) => get().then((b) => b.v).finally(f)
      return standIn(() => get().then((b) => ({ v: (b.v as Record<PropertyKey, unknown>)[k] })), get)
    },
    apply(_t, _this, args: unknown[]) {
      // called once, straight away, so the order of calls is kept
      const run = Promise.all([get(), self?.(), ...args.map((a) => (isStandIn(a) ? a[RAW]() : { v: a }))])
        .then(([f, s, ...a]) => ({ v: (f!.v as (...x: unknown[]) => unknown).apply(s?.v, a.map((b) => (b as Box).v)) }))
      run.catch(() => {}) // whoever awaits the result still hears about it
      return standIn(() => run)
    },
  })
}

/** null when keys are absent: the app then runs entirely on local fallback data. */
export const supabase = (url && key ? standIn(real) : null) as SupabaseClient | null
export const isConnected = !!supabase

/** A session token for calling Serene's own server functions. Signs the visitor in anonymously when needed. */
export async function accessToken(): Promise<string | null> {
  if (!supabase) return null
  try {
    const { data } = await supabase.auth.getSession()
    if (data.session) return data.session.access_token
    const r = await supabase.auth.signInAnonymously()
    return r.data.session?.access_token ?? null
  } catch { return null }
}
export const anonKey = key
