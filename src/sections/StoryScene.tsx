import type { StoryId } from '../data/stories'

/* The three places the bedtime stories happen in, cut from flat dark paper. */
const wave = (y: number, a: number, b: number, k = 0) => { let d = 'M0 320'; for (let x = 0; x <= 1600; x += 20) d += ` L${x} ${(y + Math.sin((x / 800) * Math.PI * 4 + k) * a + Math.sin((x / 800) * Math.PI * 10 + k * 2) * b).toFixed(1)}`; return `${d} V320Z` }
/** A strip twice as wide as the picture that slides by exactly half of itself, so it never shows a seam. */
const Pan = ({ t, children, show: n = true }: { t: number; children: React.ReactNode; show?: boolean }) => (
    <svg
      viewBox="0 0 1600 300"
      preserveAspectRatio="none"
      className="st-pan absolute inset-y-0 left-0 h-full w-[400%] sm:w-[260%]"
      style={{ '--t': `${t}s`, opacity: +!!n, transition: 'opacity 6s ease' } as React.CSSProperties}
    >
      {children}
    </svg>
  )
const twice = (f: (dx: number) => React.ReactNode) => <>{f(0)}{f(800)}</>

const stMoon = (e: any) => ({ transform: `translate(${(e ?? 0) * 0.5}vw,${(e ?? 0) * 0.9}vh)` })

const stRain = [0.2, 0.25, 0.45, 0.8, 1, 1, 1, 1, 0.9, 0.7, 0.4, 0.12, 0.08]

const stWave = (e: any) => `M-40 ${e}` + 'q10 -2 20 0t20 0'.repeat(13)

function StClouds({ fill: e, o: t }: any) {
  return (
    <Pan t={150}>
      {twice((n) => (
        <g fill={e} opacity={t}>
          <ellipse cx={n + 150} cy={64} rx={90} ry={5} />
          <ellipse cx={n + 190} cy={57} rx={52} ry={5} />
          <ellipse cx={n + 520} cy={96} rx={110} ry={5} />
          <ellipse cx={n + 480} cy={90} rx={48} ry={4} />
        </g>
      ))}
    </Pan>
  )
}

function StFields({ show: e }: any) {
  return (
    <Pan t={26} show={e}>
      <path
        d={[0, 1, 2, 3, 4, 5, 6, 7].map((e) => `M${e * 200} 96q100 22 200 0M${e * 200 + 20} 270V88M${e * 200 + 8} 96h24`).join('')}
        fill="none"
        stroke="#0d1526"
        strokeWidth="2.4"
      />
      {twice((e) => (
        <g>
          <path d={`M${e + 296} 272v-32l26-9 26 9v32ZM${e + 540} 272v-18h30v18Z`} fill="#0d1526" />
          <ellipse cx={e + 322} cy={246} rx={18} ry={15} fill="#f0c36d" opacity=".16" />
          <ellipse cx={e + 322} cy={246} rx={2.6} ry={2.6} fill="#f0c36d" />
        </g>
      ))}
      <path d={wave(266, 5, 2, 1)} fill="#131c31" />
    </Pan>
  )
}

/** `at` is the line of the story being read: the moon sinks, the rain passes and the roof lamps go out as it goes on. */
export function StoryScene({ id, live = true, at: stp }: { id: StoryId; live?: boolean; at?: any }) {
  let bridge = stp == null || (stp > 5 && stp < 9)
  return (
    <div
      aria-hidden="true"
      dir="ltr"
      className={`absolute inset-0 overflow-hidden ${stp == null ? '' : 'st-cam'} ${live ? '' : 'st-off'}`}
      style={{
        background:
          id === 'rain'
            ? 'linear-gradient(#141d2b, #25303b 60%, #3a3f41)'
            : id === 'boat'
              ? 'linear-gradient(#0c1424, #1c2c44 58%, #2c4358)'
              : 'linear-gradient(#10182b, #22304e 55%, #45506a)',
      }}
    >
      {id !== 'rain' &&
        Array.from({ length: 26 }, (_, k) => (
          <i
            key={k}
            className="st-star absolute rounded-full bg-[#f3efe2]"
            style={{
              animationDuration: `${5 + (k % 5)}s`,
              animationDelay: `${-k * 1.7}s`,
              left: `${(k * 61.8) % 100}%`,
              top: `${(k * 37.3) % 46}%`,
              width: k % 5 ? 2 : 3,
              height: k % 5 ? 2 : 3,
              opacity: 0.25 + ((k * 13) % 10) / 18,
            }}
          />
        ))}
      {id !== 'rain' && <i className="st-shoot" />}
      {id === 'train' && (
        <>
          <i
            style={stMoon(stp)}
            className="st-ease absolute top-[13%] left-[68%] size-14 rounded-full bg-[#efe6cc] shadow-[0_0_70px_18px_rgba(239,230,204,0.25)] sm:size-20"
          />
          <StClouds fill="#c9d3ea" o={0.12} />
          <Pan t={120}>
            <path d={wave(190, 16, 5)} fill="#2a3856" />
          </Pan>
          <Pan t={52}>
            <path d={wave(222, 9, 3, 2)} fill="#1d2943" />
            {twice((dx) =>
              [60, 180, 230, 420, 610, 700].map((x, i) => (
                <g key={x + dx} fill="#1d2943">
                  <path d={`M${x + dx} 226 V206`} stroke="#1d2943" strokeWidth="3" />
                  <ellipse cx={x + dx} cy={200} rx={i % 2 ? 9 : 13} ry={i % 2 ? 17 : 12} />
                  {i % 3 == 0 && <path d={`M${x + dx + 30} 226 v-15 h22 v15Z`} />}
                  {i % 3 == 0 && <rect x={x + dx + 38} y="215" width="5" height="6" fill="#f0c36d" />}
                </g>
              )),
            )}
          </Pan>
          <StFields show={!bridge} />
          <div className="absolute inset-x-0 bottom-0 h-[23%] bg-[#17223a]" style={{ opacity: +bridge, transition: 'opacity 6s ease' }}>
            <svg viewBox="0 0 400 70" preserveAspectRatio="none" className="st-svg">
              {[
                [262, 12, 40],
                [270, 24, 26],
                [258, 37, 34],
                [268, 52, 18],
              ].map(([x, y, w]) => (
                <rect key={y} className="st-glint" x={x} y={y} width={w} height="2.4" rx="1.2" fill="#efe6cc" opacity=".65" />
              ))}
            </svg>
          </div>
          <Pan t={9} show={bridge}>
            {twice((dx) =>
              [0, 200, 400, 600].map((x) => (
                <g key={x + dx} stroke="#0b1120" strokeWidth="7" fill="none">
                  <path d={`M${x + dx} 0 V300 M${x + dx} 262 L${x + dx + 100} 60 L${x + dx + 200} 262`} />
                </g>
              )),
            )}
            <path d="M0 262H1600M0 60H1600" stroke="#0b1120" strokeWidth="9" />
          </Pan>
        </>
      )}
      {id === 'rain' && (
        <>
          <span style={{ opacity: +(stp == null || stp < 3 || stp === 10), transition: 'opacity 5s ease' }}>
            <i className="st-thunder" />
          </span>
          <StClouds fill="#5b6a78" o={0.3} />
          <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMax slice" className="st-svg">
            <path d="M0 210h36v-24h42v18h30v-40h12c0-20 24-20 24 0h12v30h44v-20h34v16h30v-46h8l8-16 8 16h8v38h40v-14h36v36h28V300H0Z" fill="#26313b" />
            <path d="M0 240h70v-16h60v28h96v-34h64v20h54v-14h56V300H0Z" fill="#1a232b" />
            {[
              [44, 200],
              [120, 190],
              [206, 198],
              [306, 206],
              [356, 212],
            ].map(([x, y], n) => (
              <rect
                key={x}
                x={x}
                y={y}
                width="5"
                height="8"
                rx="1"
                fill="#e8b766"
                style={{ opacity: stp >= 5 + n * 0.5 ? 0.08 : 0.75, transition: 'opacity 5s ease' }}
              />
            ))}
            <path d="M0 268H400V300H0Z" fill="#10171d" />
            <path d="M224 268v-62h150v62" fill="none" stroke="#10171d" strokeWidth="7" />
            <path d="M214 208 L300 192 L388 208Z" fill="#10171d" />
            <path d="M256 250h70M260 250v18M322 250v18" stroke="#6b4a34" strokeWidth="4" strokeLinecap="round" />
            <path className="st-breath" d="M258 248c4-10 18-9 22-3 14-4 34-4 44 3Z" fill="#7d6da3" />
            {[218, 238, 292, 338, 384].map((e, t) => (
              <g key={`d${e}`} fill="none">
                <circle className="st-drop" style={{ animationDelay: `${-t * 1.31}s` }} cx={e} cy={209} r={1} fill="#c8dce6" />
                <ellipse className="st-ring" style={{ animationDelay: `${-t * 1.31}s` }} cx={e} cy={269} rx={6} ry={1.5} stroke="#c8dce6" strokeWidth=".7" />
              </g>
            ))}
            <g className="st-swing">
              <path d="M352 208v12" stroke="#c9b48c" strokeWidth="1.5" />
              <path d="M352 220c10 3 10 18 0 21c-10-3-10-18 0-21Z" fill="#f0c36d" />
              <circle cx="352" cy="230" r="26" fill="#f0c36d" opacity=".16" />
            </g>
          </svg>
          <span style={{ opacity: stp == null ? 1 : (stRain[stp] ?? 0.08), transition: 'opacity 7s ease' }}>
            <i className="st-rain" />
            <i className="st-rain" />
          </span>
        </>
      )}
      {id === 'boat' && (
        <>
          <StClouds fill="#c9d3ea" o={0.1} />
          <i
            style={stMoon(stp)}
            className="st-ease absolute top-[12%] left-[20%] size-14 rounded-full bg-[#efe6cc] shadow-[0_0_70px_18px_rgba(239,230,204,0.25)] sm:size-20"
          />
          <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMax slice" className="st-svg">
            <path d="M0 182 C60 172 110 178 170 174 S300 170 400 178 V196H0Z" fill="#16243a" />
            <circle cx="318" cy="172" r="2.2" className="st-fire" fill="#f0a052" />
            <circle cx="318" cy="172" r="9" className="st-fire" fill="#f0a052" opacity=".22" />
            <path d="M0 186H400V300H0Z" fill="#1b2d43" />
            {[194, 206, 220, 244, 268].map((e, t) => (
              <path
                key={`w${e}`}
                className="st-lake"
                style={{ animationDuration: `${22 - t * 2.5}s` }}
                d={stWave(e)}
                fill="none"
                stroke="#9db4cf"
                strokeOpacity={0.12 + t * 0.02}
                strokeWidth={0.8 + t * 0.15}
              />
            ))}
            {[
              [92, 200, 46],
              [100, 211, 30],
              [88, 223, 40],
              [98, 237, 20],
              [230, 214, 34],
              [300, 250, 44],
              [40, 266, 38],
            ].map(([x, y, w], k) => (
              <rect
                key={y}
                className="st-glint"
                style={{ animationDelay: `${-k}s` }}
                x={x}
                y={y}
                width={w}
                height="2.2"
                rx="1.1"
                fill="#efe6cc"
                opacity={k < 4 ? 0.6 : 0.16}
              />
            ))}
            <g className="st-ease" style={{ transform: `translateX(${stp == null ? -16 : 4 - stp * 3.5}px)` }}>
              <g className="st-bob">
                <g style={{ opacity: +!(stp > 8), transition: 'opacity 3s ease' }}>
                  <path className="st-pole" d="M262 172 L232 262" stroke="#6b4a34" strokeWidth="2.6" strokeLinecap="round" />
                </g>
                <path
                  d="M204 217 L298 206"
                  stroke="#6b4a34"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                  style={{ opacity: +(stp > 8), transition: 'opacity 3s ease' }}
                />
                <path d="M250 206c-2-12 4-17 8-17s10 5 8 17l3 22h-22Z" fill="#c98b6b" />
                <circle cx="258" cy="182" r="6.5" fill="#5b3b2a" />
                <path d="M251 180c2-7 12-7 14 0Z" fill="#f3ecdf" />
                <path d="M150 224 C180 236 240 236 282 216 C276 244 256 250 214 250 C176 250 158 244 150 224Z" fill="#4a2f22" />
                <path d="M150 224 C180 236 240 236 282 216 C262 228 180 232 150 224Z" fill="#8d5a3c" />
                <path d="M176 229c4-8 14-8 18 1ZM196 231c4-9 15-9 19 0Z" fill="#b04a2e" />
              </g>
              <path d="M158 252h110" stroke="#efe6cc" strokeOpacity=".25" strokeWidth="2" strokeLinecap="round" />
            </g>
            {[8, 22, 34, 356, 372, 388].map((x, k) => (
              <path
                key={x}
                className="st-reed"
                style={{ animationDelay: `${-k * 1.3}s` }}
                d={`M${x} 300 Q${x + (k % 2 ? 5 : -4)} ${262 - k * 2} ${x + (k % 2 ? 9 : -6)} ${238 - (k % 3) * 9}`}
                stroke="#0d1626"
                strokeWidth="4"
                strokeLinecap="round"
                fill="none"
              />
            ))}
          </svg>
        </>
      )}
    </div>
  )
}
