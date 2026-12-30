import { useLayoutEffect, useState, type ReactNode } from 'react'
import { Router, UNSAFE_createBrowserHistory as createBrowserHistory } from 'react-router-dom'
import { Capacitor } from '@capacitor/core'

/* Urdu has an address of its own: /ur, then the same path as in English. It lets people share an Urdu page as an Urdu page,
   and lets search engines find it. Inside the app every path is still written without /ur; the router adds it. */
export const URDU = /^\/ur(?=\/|$)/
/** Only on the real website. The installed app and previews keep one address. */
export const HAS_ADDRESS = import.meta.env.VITE_ROUTER !== 'memory' && import.meta.env.BASE_URL === '/' && !Capacitor.isNativePlatform()
export const inUrdu = () => HAS_ADDRESS && URDU.test(location.pathname)

type History = ReturnType<typeof createBrowserHistory>
let history: History | null = null

/** Puts the page being read at its address in this language, without leaving it. */
export function moveTo(lang: 'en' | 'ur') {
  if (!HAS_ADDRESS || !history) return
  const { pathname, search, hash, state } = history.location, bare = pathname.replace(URDU, '') || '/'
  // the staff room has one address, because sign-in links come back to it
  const to = lang === 'ur' && bare !== '/staff' ? (bare === '/' ? '/ur' : `/ur${bare}`) : bare
  if (to !== pathname) history.replace({ pathname: to, search, hash }, state)
}

export function SiteRouter({ children }: { children: ReactNode }) {
  const [h] = useState(() => (history ??= createBrowserHistory({ window, v5Compat: true })))
  const [at, setAt] = useState({ action: h.action, location: h.location })
  useLayoutEffect(() => h.listen(({ action, location }) => setAt({ action, location })), [h])
  const base = HAS_ADDRESS && URDU.test(at.location.pathname) ? '/ur' : import.meta.env.BASE_URL
  return <Router basename={base} location={at.location} navigationType={at.action} navigator={h}>{children}</Router>
}
