import { inUrdu, moveTo } from './address'
import { sweep } from './sweep'
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'

/* English or Urdu. The choice is kept on this device, set before first paint (index.html),
   and turns the whole page right-to-left with Nastaliq type when Urdu is on. */
export type Lang = 'en' | 'ur'
const KEY = 'sukoon-lang'
const read = (): Lang => { if (inUrdu()) return 'ur'; try { return localStorage.getItem(KEY) === 'ur' ? 'ur' : 'en' } catch { return 'en' } }

type Ctx = { lang: Lang; ready: boolean; setLang: (l: Lang) => void; toggle: () => void; t: (s: string) => string }
const LangCtx = createContext<Ctx>({ lang: 'en', ready: true, setLang: () => {}, toggle: () => {}, t: (s) => s })

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(read)
  const [ready, setReady] = useState(lang === 'en')
  const [, bump] = useState(0)
  const first = useRef(true), now = useRef(lang), settled = useRef<() => void>(() => {})
  useEffect(() => {
    // after a switch (not on start-up), notifications the person turned on follow the new language
    if (first.current) first.current = false
    else import('../services/notify').then((m) => m.resyncLanguage()).catch(() => {})
    const root = document.documentElement
    root.lang = lang === 'ur' ? 'ur' : 'en'
    root.dir = lang === 'ur' ? 'rtl' : 'ltr'
    root.classList.toggle('urdu', lang === 'ur')
    moveTo(lang)
    try { localStorage.setItem(KEY, lang) } catch { /* private mode */ }
    let live = true
    // the Urdu words are only downloaded by people who choose Urdu
    import('./translate').then((m) => {
      if (!live) return
      if (lang === 'ur') m.start().then(() => { if (live) { setReady(true); bump((x) => x + 1); settled.current() } })
      else { m.stop(); setReady(true); settled.current() }
    }).catch(() => settled.current())
    return () => { live = false }
  }, [lang])
  const setLang = useCallback((l: Lang) => {
    if (l === now.current) return
    now.current = l
    // the page changes under the wave; it lifts once every word is in the new language
    sweep(l, () => new Promise<void>((done) => { settled.current = done; setReady(l === 'en'); setLangState(l) }))
  }, [])
  const toggle = useCallback(() => setLang(now.current === 'ur' ? 'en' : 'ur'), [setLang])
  const t = useCallback((s: string) => (lang === 'ur' ? (window as unknown as { __serenT?: (s: string) => string }).__serenT?.(s) ?? s : s), [lang])
  return <LangCtx.Provider value={{ lang, ready, setLang, toggle, t }}>{children}</LangCtx.Provider>
}

export const useLang = () => useContext(LangCtx)
