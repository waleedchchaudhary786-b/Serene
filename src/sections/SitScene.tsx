/** One sitting: a clay lamp, an open book and a short list on a windowsill at dusk. The same window is on its card and at the top of its page. */
export function SitScene() {
  return (
    <svg viewBox="30 8 340 292" aria-hidden="true" className="os-scene">
      <defs>
        <clipPath id="os-arch">
          <path d="M100 272V130A100 100 0 0 1 300 130V272Z" />
        </clipPath>
        <linearGradient id="os-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={{ stopColor: 'var(--sky-1)' }} />
          <stop offset=".85" style={{ stopColor: 'var(--sky-3)' }} />
        </linearGradient>
        <radialGradient id="os-glow">
          <stop offset="0" stopColor="#ffd696" stopOpacity=".75" />
          <stop offset="1" stopColor="#ffd696" stopOpacity="0" />
        </radialGradient>
      </defs>
      <path className="os-frame" d="M88 272V130A112 112 0 0 1 312 130V272Z" />
      <g clipPath="url(#os-arch)">
        <rect x="100" y="28" width="200" height="246" fill="url(#os-sky)" />
        {[
          [142, 92, 1.5],
          [176, 58, 1.2],
          [214, 80, 1.6],
          [262, 86, 1.2],
          [158, 132, 1.2],
        ].map(([t, n, r], i) => (
          <circle key={i} cx={t} cy={n} r={r} className="os-star" style={{ animationDelay: `${i * -0.9}s` }} />
        ))}
        <g className="os-sun">
          <circle cx="242" cy="160" r="50" className="os-halo" opacity=".18" />
          <circle cx="242" cy="160" r="38" className="os-halo" opacity=".32" />
          <circle cx="242" cy="160" r="26" className="os-disc" />
        </g>
        <path className="os-far" d="M90 196C122 172 156 176 190 190S262 168 310 182V274H90Z" />
        <path className="os-near" d="M90 224C130 208 168 226 208 220S276 204 310 214V274H90Z" />
      </g>
      <rect className="os-sill" x="-1600" y="268" width="3600" height="40" />
      <rect className="os-lip" x="-1600" y="268" width="3600" height="5" />
      <g className="os-things">
        <path d="M45 269L52 246C68 240 86 242 97 250C108 242 126 240 142 246L149 269Z" fill="#4e7565" />
        <path d="M54 264L59 241C72 235 88 237 97 245C106 237 122 235 135 241L140 264C124 258 107 260 97 267C87 260 70 258 54 264Z" fill="#fbf5e8" />
        <path
          d="M97 246V266M66 247C74 244 82 245 89 249M64 254C73 251 82 252 89 256M105 249C112 245 120 244 128 247M105 256C112 252 121 251 130 254"
          fill="none"
          stroke="#1d2320"
          strokeOpacity=".3"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <g transform="rotate(6 305 266)">
          <rect x="276" y="192" width="60" height="74" rx="5" fill="#fbf5e8" />
          <path d="M298 209H325M298 229H320M298 249H323" stroke="#1d2320" strokeOpacity=".3" strokeWidth="2" strokeLinecap="round" />
          <circle cx="287" cy="209" r="4" fill="none" stroke="#1d2320" strokeOpacity=".35" strokeWidth="1.4" />
          <circle cx="287" cy="249" r="4" fill="none" stroke="#1d2320" strokeOpacity=".35" strokeWidth="1.4" />
          <circle cx="287" cy="229" r="6.5" fill="#2f5d50" />
          <path d="M284 229L286.4 231.4L290.4 226.6" fill="none" stroke="#fff" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </g>
      <circle cx="200" cy="228" r="64" fill="url(#os-glow)" />
      <path d="M164 247H236C234 263 220 270 200 270S166 263 164 247Z" fill="#b04a2e" />
      <ellipse cx="200" cy="247" rx="36" ry="6" fill="#8d3a23" />
      <path d="M178 258H178.1M189 261H189.1M200 262H200.1M211 261H211.1M222 258H222.1" stroke="#f0a860" strokeWidth="3.4" strokeLinecap="round" />
      <g className="os-flame">
        <path d="M200 202C213 220 215 231 210 240C206 247 194 247 190 240C185 231 187 220 200 202Z" fill="#e8955a" />
        <path d="M200 217C207 228 208 234 205 240C203 244 197 244 195 240C192 234 193 228 200 217Z" fill="#fff0c9" />
      </g>
    </svg>
  )
}
