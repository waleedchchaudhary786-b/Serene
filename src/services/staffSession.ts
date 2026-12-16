/* Who is signed in as staff on this device. An email sign-in counts; the anonymous visitor session every reader
   gets for the forum does not. The role comes from the database, so this only decides what to show. */
import { useEffect, useState } from 'react'
import { supabase } from './supabase'

export type StaffRole = 'moderator' | 'owner' | null

export function useStaffRole(): StaffRole {
  const [role, setRole] = useState<StaffRole>(null)
  useEffect(() => {
    if (!supabase) return
    let live = true
    const check = (uid: string | undefined, email: string | undefined, anon: boolean | undefined) => {
      if (!uid || !email || anon) { setRole(null); return }
      supabase!.from('profiles').select('role').eq('id', uid).maybeSingle().then(({ data }) => {
        if (live) setRole(data?.role === 'owner' || data?.role === 'moderator' ? data.role : null)
      }, () => {})
    }
    supabase.auth.getSession().then(({ data }) => { const u = data.session?.user; check(u?.id, u?.email, u?.is_anonymous) })
    const { data } = supabase.auth.onAuthStateChange((_e, s) => check(s?.user.id, s?.user.email, s?.user.is_anonymous))
    return () => { live = false; data.subscription.unsubscribe() }
  }, [])
  return role
}
