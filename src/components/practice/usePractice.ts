import { useEffect, useState } from 'react'
import { onPracticeChange, summary, type Summary } from '../../services/practice'

/** The current practice summary, kept fresh when something is practised, on another tab, and at midnight. */
export function usePractice(): Summary {
  const [s, setS] = useState(summary)
  useEffect(() => {
    const refresh = () => setS(summary())
    const off = onPracticeChange(refresh)
    addEventListener('storage', refresh); addEventListener('focus', refresh)
    const now = new Date(), midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 5)
    const t = setTimeout(refresh, midnight.getTime() - now.getTime())
    return () => { off(); removeEventListener('storage', refresh); removeEventListener('focus', refresh); clearTimeout(t) }
  }, [])
  return s
}
