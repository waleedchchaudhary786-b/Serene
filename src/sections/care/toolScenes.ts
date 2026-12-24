/* What each of the six tools does, as a small scene: a breath that widens, a tree that takes root, a scribble that becomes a tick,
   a worry dropped in a jar, shoulders coming down, sound over a quiet night. The tile you choose opens and moves. */
export const TOOL_SCENES: Record<string, { __html: string }> = {
  breathe: { __html: `<rect width="210" height="120" fill="#2f5d50"/>
    <path d="M10 40h20q7 0 7-6t-6-6M4 52h32M174 34h26M168 46h22q7 0 7 6t-6 6" class="tt-wind" fill="none" stroke="#f3ecdf" stroke-opacity=".5" stroke-width="2" stroke-linecap="round"/>
    <g fill="#f3ecdf">
    <circle class="tt-breath" style="--d:.4s" cx="105" cy="62" r="46" opacity=".1"/>
    <circle class="tt-breath" style="--d:.2s" cx="105" cy="62" r="34" opacity=".14"/>
    <circle class="tt-breath" style="--d:.1s" cx="105" cy="62" r="23" opacity=".22"/>
    </g>
    <circle class="tt-breath" cx="105" cy="62" r="13" fill="#f7c27a"/>
    <path d="M0 100Q26 93 52 100T105 100T158 100T210 100V120H0Z" fill="#23493f"/>
    <path d="M88 108h34M95 114h20" stroke="#f7c27a" stroke-opacity=".55" stroke-width="2" stroke-linecap="round"/>` },
  ground: { __html: `<rect width="210" height="120" fill="#e9b48c"/>
    <circle cx="168" cy="34" r="15" fill="#fbe3bd"/>
    <path d="M0 66Q40 52 86 66T210 60V90H0Z" fill="#d99a70"/>
    <path d="M0 80Q55 73 105 79T210 78V120H0Z" fill="#7d4a30"/>
    <g class="tt-sway">
    <path d="M105 82C103 68 106 58 105 40M105 62L92 50M105 58L119 47" fill="none" stroke="#4a2f20" stroke-width="4" stroke-linecap="round"/>
    <g fill="#2f5d50">
    <circle cx="105" cy="34" r="19"/>
    <circle cx="87" cy="45" r="13"/>
    <circle cx="123" cy="44" r="14"/>
    </g>
    <circle cx="111" cy="29" r="9" fill="#4e7a66"/>
    <circle cx="88" cy="42" r="5" fill="#4e7a66"/>
    </g>
    <g fill="none" stroke="#f3d9b8" stroke-width="2.2" stroke-linecap="round">
    <path class="tt-root" pathLength="1" d="M105 82C104 93 96 96 80 109"/>
    <path class="tt-root" pathLength="1" d="M105 82C107 94 104 102 106 116"/>
    <path class="tt-root" pathLength="1" d="M105 82C108 93 118 96 133 107"/>
    </g>
    <g fill="#4e7a66">
    <ellipse class="tt-leaf" cx="78" cy="52" rx="4" ry="2.2"/>
    <ellipse class="tt-leaf" style="--d:2.4s" cx="134" cy="50" rx="4" ry="2.2"/>
    </g>` },
  thought: { __html: `<rect width="210" height="120" fill="#6f8fae"/>
    <g fill="#f3ecdf" opacity=".28">
    <ellipse cx="18" cy="34" rx="24" ry="8"/>
    <ellipse cx="194" cy="86" rx="28" ry="9"/>
    </g>
    <circle class="tt-sun" cx="146" cy="36" r="17" fill="#f7c27a"/>
    <g fill="#f3ecdf">
    <path d="M66 84A17 17 0 0 1 69 50.3A25 25 0 0 1 116 42A19 19 0 0 1 146 60A13 13 0 0 1 144 84Z"/>
    <circle cx="76" cy="96" r="5"/>
    <circle cx="66" cy="107" r="3"/>
    </g>
    <path class="tt-scrib" pathLength="1" d="M78 68C84 52 94 54 90 66S102 82 104 64S116 54 114 68S126 78 131 64" fill="none" stroke="#5c4a42" stroke-width="3" stroke-linecap="round"/>
    <path class="tt-tick" pathLength="1" d="M90 63L101 74L122 51" fill="none" stroke="#2f5d50" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>` },
  worry: { __html: `<rect width="210" height="120" fill="#d49a4a"/>
    <circle cx="105" cy="66" r="48" fill="#e2b169"/>
    <rect y="104" width="210" height="16" fill="#8a5a2b"/>
    <rect x="12" y="66" width="10" height="38" rx="1.5" fill="#2f5d50"/>
    <rect x="23" y="58" width="9" height="46" rx="1.5" fill="#b04a2e"/>
    <rect x="33" y="70" width="11" height="34" rx="1.5" fill="#f3ecdf"/>
    <path d="M170 88h24l-3 16h-18z" fill="#b04a2e"/>
    <path d="M182 88C181 74 172 70 166 70C167 80 174 86 182 88C183 72 190 64 198 64C198 76 191 85 182 88Z" fill="#2f5d50"/>
    <path d="M88 35h34v5c9 4 13 10 13 19v35a10 10 0 0 1-10 10H85a10 10 0 0 1-10-10V59c0-9 4-15 13-19z" fill="#fff6e4" fill-opacity=".5" stroke="#fff6e4" stroke-width="2"/>
    <rect class="tt-note" x="96" y="66" width="18" height="11" rx="2" fill="#fffaf0"/>
    <g>
    <rect x="80" y="90" width="20" height="11" rx="2" fill="#f3e2c4" transform="rotate(-6 90 95)"/>
    <rect x="107" y="90" width="20" height="11" rx="2" fill="#d6e6dc" transform="rotate(7 117 95)"/>
    <rect x="92" y="80" width="20" height="11" rx="2" fill="#f1b79c" transform="rotate(12 102 85)"/>
    </g>
    <path d="M81 60V82" stroke="#fff" stroke-opacity=".7" stroke-width="3" stroke-linecap="round"/>
    <rect class="tt-lid" x="84" y="25" width="42" height="10" rx="3" fill="#7a4a24"/>` },
  unclench: { __html: `<rect width="210" height="120" fill="#b04a2e"/>
    <circle cx="105" cy="62" r="47" fill="#c9694a"/>
    <g fill="none" stroke="#f3d9b8" stroke-width="2.4" stroke-linecap="round">
    <path class="tt-let" d="M52 78C46 86 43 95 43 106M158 78C164 86 167 95 167 106"/>
    <path class="tt-let" style="--d:.7s" d="M38 72C31 82 27 93 27 106M172 72C179 82 183 93 183 106"/>
    </g>
    <rect x="98" y="54" width="14" height="26" rx="6" fill="#dcae84"/>
    <path class="tt-ease" d="M60 134C60 92 78 77 97 74Q105 81 113 74C132 77 150 92 150 134Z" fill="#f3ecdf"/>
    <circle cx="105" cy="45" r="15" fill="#efcaa2"/>
    <path d="M89 46A16 16 0 0 1 121 46C114 44 110 40 107 36C103 42 96 45 89 46Z" fill="#3a2a22"/>
    <path d="M96 48q3 2.6 6 0M108 48q3 2.6 6 0M102 54q3 2.4 6 0" fill="none" stroke="#3a2a22" stroke-width="1.5" stroke-linecap="round"/>` },
  sound: { __html: `<rect width="210" height="120" fill="#1d2b45"/>
    <g fill="#f3ecdf">
    <circle class="tt-star" style="--d:0s" cx="22" cy="24" r="1.8"/>
    <circle class="tt-star" style="--d:-0.7s" cx="48" cy="44" r="1.2"/>
    <circle class="tt-star" style="--d:-1.4s" cx="72" cy="26" r="1.8"/>
    <circle class="tt-star" style="--d:-2.0999999999999996s" cx="88" cy="46" r="1.2"/>
    <circle class="tt-star" style="--d:-2.8s" cx="154" cy="28" r="1.8"/>
    <circle class="tt-star" style="--d:-3.5s" cx="176" cy="50" r="1.2"/>
    <circle class="tt-star" style="--d:-4.199999999999999s" cx="192" cy="22" r="1.8"/>
    </g>
    <path d="M118 17A17 17 0 1 0 132 43A17 17 0 0 1 118 17Z" fill="#f3dfae"/>
    <rect class="tt-bar" style="--d:0s" x="18" y="96" width="6" height="14" rx="3" fill="#8fa6c9"/>
    <rect class="tt-bar" style="--d:-0.23s" x="30" y="88" width="6" height="22" rx="3" fill="#f7c27a"/>
    <rect class="tt-bar" style="--d:-0.46s" x="42" y="80" width="6" height="30" rx="3" fill="#8fa6c9"/>
    <rect class="tt-bar" style="--d:-0.6900000000000001s" x="54" y="90" width="6" height="20" rx="3" fill="#8fa6c9"/>
    <rect class="tt-bar" style="--d:-0.92s" x="66" y="78" width="6" height="32" rx="3" fill="#f7c27a"/>
    <rect class="tt-bar" style="--d:-1.1500000000000001s" x="78" y="70" width="6" height="40" rx="3" fill="#8fa6c9"/>
    <rect class="tt-bar" style="--d:-1.3800000000000001s" x="90" y="82" width="6" height="28" rx="3" fill="#8fa6c9"/>
    <rect class="tt-bar" style="--d:-1.61s" x="102" y="66" width="6" height="44" rx="3" fill="#f7c27a"/>
    <rect class="tt-bar" style="--d:-1.84s" x="114" y="76" width="6" height="34" rx="3" fill="#8fa6c9"/>
    <rect class="tt-bar" style="--d:-2.0700000000000003s" x="126" y="68" width="6" height="42" rx="3" fill="#8fa6c9"/>
    <rect class="tt-bar" style="--d:-2.3000000000000003s" x="138" y="84" width="6" height="26" rx="3" fill="#f7c27a"/>
    <rect class="tt-bar" style="--d:-2.5300000000000002s" x="150" y="76" width="6" height="34" rx="3" fill="#8fa6c9"/>
    <rect class="tt-bar" style="--d:-2.7600000000000002s" x="162" y="90" width="6" height="20" rx="3" fill="#8fa6c9"/>
    <rect class="tt-bar" style="--d:-2.99s" x="174" y="82" width="6" height="28" rx="3" fill="#f7c27a"/>
    <rect class="tt-bar" style="--d:-3.22s" x="186" y="96" width="6" height="14" rx="3" fill="#8fa6c9"/>` },
}
