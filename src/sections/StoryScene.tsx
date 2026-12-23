import type { StoryId } from '../data/stories'

/* The three places the bedtime stories happen in, cut from flat dark paper. */
const wave = (y: number, a: number, b: number, k = 0) => { let d = 'M0 320'; for (let x = 0; x <= 1600; x += 20) d += ` L${x} ${(y + Math.sin((x / 800) * Math.PI * 4 + k) * a + Math.sin((x / 800) * Math.PI * 10 + k * 2) * b).toFixed(1)}`; return `${d} V320Z` }
/** A strip twice as wide as the picture that slides by exactly half of itself, so it never shows a seam. */
const Pan = ({ t, children }: { t: number; children: React.ReactNode }) => <svg viewBox="0 0 1600 300" preserveAspectRatio="none" className="st-pan absolute inset-y-0 left-0 h-full w-[400%] sm:w-[260%]" style={{ '--t': `${t}s` } as React.CSSProperties}>{children}</svg>
const twice = (f: (dx: number) => React.ReactNode) => <>{f(0)}{f(800)}</>

export function StoryScene({ id, live = true }: { id: StoryId; live?: boolean }) {
  return (
    <div aria-hidden="true" dir="ltr" className={`absolute inset-0 overflow-hidden ${live ? '' : 'st-off'}`} style={{ background: id === 'rain' ? 'linear-gradient(#141d2b, #25303b 60%, #3a3f41)' : id === 'boat' ? 'linear-gradient(#0c1424, #1c2c44 58%, #2c4358)' : 'linear-gradient(#10182b, #22304e 55%, #45506a)' }}>
      {id !== 'rain' && Array.from({ length: 26 }, (_, k) => <i key={k} className="absolute rounded-full bg-[#f3efe2]" style={{ left: `${(k * 61.8) % 100}%`, top: `${(k * 37.3) % 46}%`, width: k % 5 ? 2 : 3, height: k % 5 ? 2 : 3, opacity: 0.25 + ((k * 13) % 10) / 18 }} />)}
      {id === 'train' && (<>
        <i className="absolute top-[13%] left-[68%] size-14 rounded-full bg-[#efe6cc] shadow-[0_0_70px_18px_rgba(239,230,204,0.25)] sm:size-20" />
        <Pan t={120}><path d={wave(190, 16, 5)} fill="#2a3856" /></Pan>
        <Pan t={52}><path d={wave(222, 9, 3, 2)} fill="#1d2943" />{twice((dx) => [60, 180, 230, 420, 610, 700].map((x, i) => <g key={x + dx} fill="#1d2943"><path d={`M${x + dx} 226 V206`} stroke="#1d2943" strokeWidth="3" /><ellipse cx={x + dx} cy={200} rx={i % 2 ? 9 : 13} ry={i % 2 ? 17 : 12} />{i % 3 === 0 && <path d={`M${x + dx + 30} 226 v-15 h22 v15Z`} />}{i % 3 === 0 && <rect x={x + dx + 38} y="215" width="5" height="6" fill="#f0c36d" />}</g>))}</Pan>
        {/* the river, and the moon on it */}
        <div className="absolute inset-x-0 bottom-0 h-[23%] bg-[#17223a]"><svg viewBox="0 0 400 70" preserveAspectRatio="none" className="st-svg">{[[262, 12, 40], [270, 24, 26], [258, 37, 34], [268, 52, 18]].map(([x, y, w]) => <rect key={y} className="st-glint" x={x} y={y} width={w} height="2.4" rx="1.2" fill="#efe6cc" opacity=".65" />)}</svg></div>
        {/* the bridge going by, close to the window */}
        <Pan t={9}>{twice((dx) => [0, 200, 400, 600].map((x) => <g key={x + dx} stroke="#0b1120" strokeWidth="7" fill="none"><path d={`M${x + dx} 0 V300 M${x + dx} 262 L${x + dx + 100} 60 L${x + dx + 200} 262`} /></g>))}<path d="M0 262H1600M0 60H1600" stroke="#0b1120" strokeWidth="9" /></Pan>
      </>)}
      {id === 'rain' && (<>
        <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMax slice" className="st-svg">
          <path d="M0 210h36v-24h42v18h30v-40h12c0-20 24-20 24 0h12v30h44v-20h34v16h30v-46h8l8-16 8 16h8v38h40v-14h36v36h28V300H0Z" fill="#26313b" />
          <path d="M0 240h70v-16h60v28h96v-34h64v20h54v-14h56V300H0Z" fill="#1a232b" />
          {[[44, 200], [120, 190], [206, 198], [306, 206], [356, 212]].map(([x, y]) => <rect key={x} x={x} y={y} width="5" height="8" rx="1" fill="#e8b766" opacity=".75" />)}
          {/* the covered side of the roof: a charpai, and a lantern by the stairs */}
          <path d="M0 268H400V300H0Z" fill="#10171d" /><path d="M224 268v-62h150v62" fill="none" stroke="#10171d" strokeWidth="7" /><path d="M214 208 L300 192 L388 208Z" fill="#10171d" />
          <path d="M256 250h70M260 250v18M322 250v18" stroke="#6b4a34" strokeWidth="4" strokeLinecap="round" /><path d="M258 248c4-10 18-9 22-3 14-4 34-4 44 3Z" fill="#7d6da3" />
          <g className="st-swing"><path d="M352 208v12" stroke="#c9b48c" strokeWidth="1.5" /><path d="M352 220c10 3 10 18 0 21c-10-3-10-18 0-21Z" fill="#f0c36d" /><circle cx="352" cy="230" r="26" fill="#f0c36d" opacity=".16" /></g>
        </svg>
        <i className="st-rain" /><i className="st-rain" />
      </>)}
      {id === 'boat' && (<>
        <i className="absolute top-[12%] left-[20%] size-14 rounded-full bg-[#efe6cc] shadow-[0_0_70px_18px_rgba(239,230,204,0.25)] sm:size-20" />
        <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMax slice" className="st-svg">
          <path d="M0 182 C60 172 110 178 170 174 S300 170 400 178 V196H0Z" fill="#16243a" /><circle cx="318" cy="172" r="2.2" fill="#f0a052" /><circle cx="318" cy="172" r="9" fill="#f0a052" opacity=".22" />
          <path d="M0 186H400V300H0Z" fill="#1b2d43" />
          {[[92, 200, 46], [100, 211, 30], [88, 223, 40], [98, 237, 20], [230, 214, 34], [300, 250, 44], [40, 266, 38]].map(([x, y, w], k) => <rect key={y} className="st-glint" style={{ animationDelay: `${-k}s` }} x={x} y={y} width={w} height="2.2" rx="1.1" fill="#efe6cc" opacity={k < 4 ? 0.6 : 0.16} />)}
          <g transform="translate(-16 0)"><g className="st-bob"><path d="M262 172 L232 262" stroke="#6b4a34" strokeWidth="2.6" strokeLinecap="round" /><path d="M250 206c-2-12 4-17 8-17s10 5 8 17l3 22h-22Z" fill="#c98b6b" /><circle cx="258" cy="182" r="6.5" fill="#5b3b2a" /><path d="M251 180c2-7 12-7 14 0Z" fill="#f3ecdf" />
            <path d="M150 224 C180 236 240 236 282 216 C276 244 256 250 214 250 C176 250 158 244 150 224Z" fill="#4a2f22" /><path d="M150 224 C180 236 240 236 282 216 C262 228 180 232 150 224Z" fill="#8d5a3c" /><path d="M176 229c4-8 14-8 18 1ZM196 231c4-9 15-9 19 0Z" fill="#b04a2e" /></g>
          <path d="M158 252h110" stroke="#efe6cc" strokeOpacity=".25" strokeWidth="2" strokeLinecap="round" /></g>
          {[8, 22, 34, 356, 372, 388].map((x, k) => <path key={x} d={`M${x} 300 Q${x + (k % 2 ? 5 : -4)} ${262 - k * 2} ${x + (k % 2 ? 9 : -6)} ${238 - (k % 3) * 9}`} stroke="#0d1626" strokeWidth="4" strokeLinecap="round" fill="none" />)}
        </svg>
      </>)}
    </div>
  )
}
