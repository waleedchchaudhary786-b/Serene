import { useLang } from '../i18n/lang'

/** "Text accent", with the accent word styled. In Urdu the whole phrase is looked up as "Text ‹accent›" and the marked words
    keep the style, because Urdu puts words in a different order. Used where a bare accent word ("calm", "care") would be
    too short to translate on its own without changing the same word elsewhere. */
export function Accented({ text, accent, className = 'ital text-accent' }: { text: string; accent: string; className?: string }) {
  const { lang, ready, t } = useLang()
  if (lang === 'ur' && ready) {
    const k = `${text} ‹${accent}›`, ur = t(k)
    if (ur !== k) return (
      <span data-no-tr>{ur.split(/(‹[^›]*›)/).filter(Boolean).map((part, i) => part.startsWith('‹') ? <span key={i} className={className}>{part.slice(1, -1)}</span> : <span key={i}>{part}</span>)}</span>
    )
  }
  return <>{text} <span className={className}>{accent}</span></>
}
