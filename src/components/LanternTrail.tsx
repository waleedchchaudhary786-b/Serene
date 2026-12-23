import { useEffect, useRef } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { PLACES, justLit, useSeen } from '../data/places'
import { useLive } from '../utils/motion'
import { buzz } from '../native'

/* The lantern trail, at the foot of every page: one paper lantern for each place on Serene. Opening a place lights its
   lantern, so anyone can see at a glance what they have not found yet, and go there with one tap. */
const TINT = ['#e8955a', '#d49a4a', '#c4603f', '#ebb78c']

export function LanternTrail() {
  const seen = useSeen(), { pathname } = useLocation()
  const [box, live] = useLive<HTMLDivElement>('40px')
  const here = '/' + (pathname.split('/')[1] ?? ''), n = PLACES.filter((p) => seen.includes(p.to)).length, all = n === PLACES.length
  // a small thud when the page you opened has just lit a lantern and you scroll down to it
  const told = useRef('')
  useEffect(() => { const j = justLit(); if (live && j && told.current !== j) { told.current = j; buzz('latch') } }, [live, n])
  return (
    <nav ref={box} aria-labelledby="trail-h" className={`trail mx-auto max-w-[84rem] px-5 pt-14 ${live ? '' : 'is-asleep'}`}>
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
        <h2 id="trail-h" className="text-[1.7rem] leading-tight sm:text-[2.2rem]">{all ? <>Every lantern is <span className="ital text-accent">lit.</span></> : <>What you haven’t <span className="ital text-accent">found yet</span></>}</h2>
        <p className="text-[0.95rem] text-muted">{all ? 'You have seen all of Serene. Come back to any of it.' : `${n} of ${PLACES.length} lanterns lit. No rush. Tap one to go there.`}</p>
      </div>
      <ul className="trail-row mt-5">
        {PLACES.map((p, i) => {
          const lit = seen.includes(p.to), at = p.to === here
          return (
            <li key={p.to} style={{ '--i': i, '--tint': TINT[i % TINT.length] } as React.CSSProperties}>
              <Link to={p.to} aria-current={at ? 'page' : undefined} aria-label={`${p.t}${lit ? '' : ', not opened yet'}`} title={p.s} className={`trail-link no-underline ${lit ? 'is-lit' : ''} ${justLit() === p.to ? 'is-new' : ''} ${at ? 'is-here' : ''}`}>
                <svg viewBox="0 0 40 58" aria-hidden="true">
                  <path d="M20 0 V12" stroke="var(--cord)" strokeWidth="1.2" />
                  <circle className="tr-glow" cx="20" cy="33" r="20" />
                  <path className="tr-paper" d="M20 12 C38 16 38 48 20 52 C2 48 2 16 20 12Z" />
                  <path className="tr-fold" d="M20 12 C28 20 28 44 20 52 C12 44 12 20 20 12Z" />
                  <path d="M15 12h10M15 52h10" stroke="var(--cord)" strokeWidth="2" strokeLinecap="round" />
                </svg>
                <span>{p.short ?? p.t}</span>
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
