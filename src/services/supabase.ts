import { createClient, type SupabaseClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

/** null when keys are absent: the app then runs entirely on local fallback data. */
export const supabase: SupabaseClient | null = url && key ? createClient(url, key) : null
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
