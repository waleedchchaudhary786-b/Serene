import { useEffect, useState } from 'react'

const WORDS = ['Listening…', 'Taking in what you said…', 'Finding the right words…']

/** While a reply is on its way: a small window where the sun (or the moon) keeps rising over the hills, and the words beside it
    change if it takes a little longer. */
export function Waiting() {
  const [n, setN] = useState(0)
  useEffect(() => { const t = [setTimeout(() => setN(1), 2000), setTimeout(() => setN(2), 6000)]; return () => t.forEach(clearTimeout) }, [])
  return (
    <div className="cb-it cb-wait" role="status">
      <span className="cb-say">
        <svg viewBox="0 0 80 92" aria-hidden="true" className="cb-pane">
          <path d="M0 92V40a40 40 0 0 1 80 0V92Z" className="cw-sky" />
          <g className="cw-orb"><circle cx="40" cy="44" r="25" className="cw-ring" /><circle cx="40" cy="44" r="13" className="cw-sun" /></g>
          <path d="M0 62C16 50 34 56 48 60S70 58 80 52V92H0Z" className="cw-far" /><path d="M0 78C20 66 44 72 80 68V92H0Z" className="cw-near" />
          <g className="cw-home"><path d="M50 74l7-6 7 6v9H50Z" fill="#1f3a33" /><rect x="55" y="76" width="4.500" height="4.500" fill="#f7c873" /></g>
        </svg>
        <span key={n} className="cb-w">{WORDS[n]}</span>
      </span>
    </div>
  )
}
