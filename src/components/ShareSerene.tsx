import { useState } from 'react'
import { Check, Share2 } from 'lucide-react'

/** Pass Serene on: the phone's own share sheet where there is one, otherwise the link is copied. */
export function ShareSerene({ className = 'btn btn-ghost' }: { className?: string }) {
  const [done, setDone] = useState(false)
  const url = `${location.origin}${import.meta.env.BASE_URL}`
  const share = async () => {
    const text = 'Serene: free, private support for hard days, in English and Urdu.'
    try {
      if (typeof navigator.share === 'function' && url.startsWith('http')) { await navigator.share({ title: 'Serene', text, url }); return }
      await navigator.clipboard.writeText(url)
      setDone(true); setTimeout(() => setDone(false), 1800)
    } catch { /* closed the share sheet, or the clipboard is blocked */ }
  }
  return (
    <button type="button" onClick={share} className={className} aria-live="polite">
      {done ? <><Check size={16} className="pop-in" aria-hidden />Link copied</> : <><Share2 size={16} aria-hidden />Share Serene</>}
    </button>
  )
}
