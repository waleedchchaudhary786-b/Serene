import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { PLACES, justLit, useSeen } from '../data/places'
import { useLive } from '../utils/motion'
import { whenStill } from '../utils/scroll'
import { buzz } from '../native'

/* The lantern trail, at the foot of every page: one paper lantern for each place on Serene. Opening a place lights its
   lantern, so anyone can see at a glance what they have not found yet, and go there with one tap. */
const TINT = ['#e8955a', '#d49a4a', '#c4603f', '#ebb78c']

/** How far lantern i leans at the moment its swing begins, so it hangs exactly there until then. */
const SWING = [4.7, 5.4, 6.3], lean = (i: number, ahead = 0) => { const t = i % 3 === 0 ? SWING[0] : i % 3 === 2 ? SWING[2] : SWING[1]; return -Math.cos((2 * Math.PI * (i * 0.83 - ahead)) / t) }

export function LanternTrail() {
  const seen = useSeen(), { pathname } = useLocation()
  const [box, live] = useLive<HTMLDivElement>('40px')
  // the lanterns hang still while the page is moving and begin to sway once it rests: sixteen of them, with their
  // tassels and flames, were the largest cost of scrolling to the end of a page
  const [sway, setSway] = useState(false)
  useEffect(() => { if (!live) { setSway(false); return } return whenStill(() => setSway(true)) }, [live])
  const here = '/' + (pathname.split('/')[1] ?? ''), n = PLACES.filter((p) => seen.includes(p.to)).length, all = n === PLACES.length
  // a small thud when the page you opened has just lit a lantern and you scroll down to it
  const told = useRef('')
  useEffect(() => { const j = justLit(); if (live && j && told.current !== j) { told.current = j; buzz('latch') } }, [live, n])
  return (
    <nav ref={box} aria-labelledby="trail-h" className={`trail mx-auto max-w-[84rem] px-5 pt-14 ${live ? '' : 'is-asleep'} ${sway ? 'is-swaying' : ''}`}>
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
        <h2 id="trail-h" className="text-[1.7rem] leading-tight sm:text-[2.2rem]">{all ? <>Every lantern is <span className="ital text-accent">lit.</span></> : <>What you haven’t <span className="ital text-accent">found yet</span></>}</h2>
        <p className="text-[0.95rem] text-muted">{all ? 'You have seen all of Serene. Come back to any of it.' : `${n} of ${PLACES.length} lanterns lit. No rush. Tap one to go there.`}</p>
      </div>
      <ul className="trail-row mt-5">
        {PLACES.map((p, i) => {
          const lit = seen.includes(p.to), at = p.to === here
          return (
            <li key={p.to} style={{ '--i': i, '--tint': TINT[i % TINT.length], '--lean': `${(lean(i) * 2.6).toFixed(2)}deg`, '--lean2': `${(lean(i, 0.5) * 6).toFixed(2)}deg` } as React.CSSProperties}>
              <Link to={p.to} aria-current={at ? 'page' : undefined} aria-label={`${p.t}${lit ? '' : ', not opened yet'}`} title={p.s} className={`trail-link no-underline ${lit ? 'is-lit' : ''} ${justLit() === p.to ? 'is-new' : ''} ${at ? 'is-here' : ''}`}>
                <svg viewBox="0 0 40 70" aria-hidden="true">
                  <defs>
                    <radialGradient id={`ln-h${i}`}><stop offset="0" stopColor="var(--tint)" stopOpacity=".75" /><stop offset=".5" stopColor="var(--tint)" stopOpacity=".28" /><stop offset="1" stopColor="var(--tint)" stopOpacity="0" /></radialGradient>
                    <radialGradient id={`ln-b${i}`} gradientUnits="userSpaceOnUse" cx="20" cy="33" r="21"><stop offset="0" stopColor="#fff3da" /><stop offset=".42" style={{ stopColor: 'color-mix(in oklab, var(--tint) 55%, #ffe2a8)' }} /><stop offset="1" stopColor="var(--tint)" /></radialGradient>
                  </defs>
                  <g className="ln-body">
                    <path d="M20 0 V10" stroke="var(--cord)" strokeWidth="1.2" />
                    <path className="ln-paper" d="M13 13 C3 17 3 43 13 47 H27 C37 43 37 17 27 13Z" />
                    <g className="ln-light">
                      <circle className="ln-halo" cx="20" cy="31" r="31" fill={`url(#ln-h${i})`} />
                      <path d="M13 13 C3 17 3 43 13 47 H27 C37 43 37 17 27 13Z" fill={`url(#ln-b${i})`} />
                      <path className="ln-flame" d="M20 25 C24.6 31 24.4 37 20 38.5 C15.6 37 15.4 31 20 25Z" />
                    </g>
                    <path className="ln-rib" d="M8.2 17.7 Q20 20.7 31.8 17.7 M6.2 23.4 Q20 27 33.8 23.4 M5.5 30 Q20 34 34.5 30 M6.2 36.6 Q20 40.4 33.8 36.6 M8.2 42.3 Q20 45.5 31.8 42.3" />
                    <path className="ln-cap" d="M15 9.5 H25 L27.4 13.4 H12.6 Z M12.6 46.6 H27.4 L25 50.5 H15 Z" />
                    <g className="ln-tassel"><path d="M20 50.5 V55 M18.8 57.5 L17.2 66 M20 57.5 V67.5 M21.2 57.5 L22.8 66" /><circle cx="20" cy="56.4" r="1.9" /></g>
                    {justLit() === p.to && [[13, -5, 0], [18, 3, 0.18], [23, -2, 0.34], [27, 6, 0.1]].map(([x, dx, d]) => <circle key={x} className="ln-ember" cx={x} cy="16" r="1.1" style={{ '--x': `${dx}px`, animationDelay: `${0.7 + d}s` } as React.CSSProperties} />)}
                  </g>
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
