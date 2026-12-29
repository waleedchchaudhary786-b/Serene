import { useEffect, useSyncExternalStore } from 'react'
import { useLang } from '../i18n/lang'
import { toUrdu, type Msg } from '../utils/companion'

/* A reply in easy Urdu. Words the site already knows come from its own dictionary, at once and without the internet.
   Words the AI has just written are put into Urdu by the AI: together with the reply when the site is in Urdu, or on a tap. */
type S = { ur?: string; show?: boolean; busy?: boolean; failed?: boolean }
const store = new Map<string, S>(), subs = new Set<() => void>(), NONE: S = {}
const set = (id: string, s: S) => { store.set(id, { ...store.get(id), ...s }); subs.forEach((f) => f()) }
const sub = (f: () => void) => { subs.add(f); return () => { subs.delete(f) } }
const URDU = /[\u0600-\u06ff]/

async function fetchUrdu(m: Msg) {
  const s = store.get(m.id) ?? NONE
  if (s.ur || s.busy) return
  set(m.id, { busy: true, failed: false })
  const ur = m.ur || await import('../i18n/translate').then((x) => x.lookup(m.text)).catch(() => null) || (m.ai ? await toUrdu(m.text) : '')
  set(m.id, ur ? { ur, busy: false } : { busy: false, failed: true, show: undefined })
}

/** Which words of a reply to show, and the button that changes them. `auto`: when the site is in Urdu, get the Urdu without a tap. */
export function useEasyUrdu(m: Msg, auto = false) {
  const { lang } = useLang(), s = useSyncExternalStore(sub, () => store.get(m.id) ?? NONE), ur = s.ur ?? m.ur
  const mine = m.from === 'bot' && !URDU.test(m.text), show = mine && (s.show ?? lang === 'ur') && !!ur && (lang === 'en' || !!m.ai)
  useEffect(() => { if (auto && mine && m.easy && lang === 'ur' && !ur && !s.busy && !s.failed) fetchUrdu(m) }, [auto, mine, m, lang, ur, s.busy, s.failed])
  return {
    text: show ? ur! : m.text, show, busy: !!s.busy, failed: !!s.failed,
    // on the Urdu site the ready-made words are already in Urdu, so only the AI's own words need the button
    can: mine && (m.ai ? !!m.easy : lang === 'en'),
    toggle: () => { set(m.id, { show: !show }); if (!ur) fetchUrdu(m) },
  }
}
