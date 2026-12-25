/* The landscapes behind the cards and pages (drawn by RoomScene.tsx). Each one says what its place is for:
   understand  a tangled line that comes undone and runs on, level, as the sun rises
   loop        a ring of worry, stress and bad nights, with a gap in it, and someone stepping out through the gap
   toolkit     a water lily that opens and breathes
   lifestyle   three sprouts, for no energy, a little and more, under a sun that is still low
   community   windows lighting one by one, and lanterns going up from them
   and four more for the answers on the home page: a night, one seedling, two lanterns side by side, two people under one umbrella.
   A scene is [top of the sky, foot of the sky, what is far away, what is near]. var(--rm) is the colour of the card or page it
   stands in, so the ground runs into it without an edge. */
export type SceneKind = 'understandNight' | 'lifestyleNight' | 'understand' | 'loop' | 'toolkit' | 'lifestyle' | 'community' | 'night' | 'seed' | 'near' | 'friend' | 'chai'

/** A group that slides a little with the pointer: the larger z, the nearer it is. */
export const layer = (z: number, s: string) => `<g class="rm-l" style="--z:${z}">${s}</g>`
const hill = (fill: string, d: string) => `<path d="${d} V360 H-40Z" fill="${fill}"/>`
const ground = layer(34, hill('var(--rm)', 'M-40 274 C50 254 130 282 210 270 S350 252 440 270'))
/** A sprout h tall with n pairs of leaves, growing after d seconds. */
export const sprout = (x: number, y: number, h: number, n: number, d: number, flower = false) => {
  let leaves = ''
  for (let i = 0; i < n; i++) {
    const t = y - (h * (i + 1)) / (n + 0.35), s = 1 - i * 0.14
    leaves += `<path d="M${x} ${t} q${-15 * s} -1 ${-19 * s} ${-13 * s} q${16 * s} -2 ${19 * s} ${13 * s}Z M${x} ${t} q${15 * s} -1 ${19 * s} ${-13 * s} q${-16 * s} -2 ${-19 * s} ${13 * s}Z" fill="#2f5d50"/>`
  }
  return `<g class="rm-grow" style="--d:${d}s;transform-origin:${x}px ${y}px"><path d="M${x} ${y + 6} V${y - h}" stroke="#2f5d50" stroke-width="3" stroke-linecap="round"/>${leaves}${flower ? `<circle cx="${x}" cy="${y - h - 4}" r="9" fill="#d9743f"/><circle cx="${x}" cy="${y - h - 4}" r="3.5" fill="#ffe3b8"/>` : ''}</g>`
}
const lantern = (x: number, y: number, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><circle r="34" fill="#f0a868" opacity=".2"/><rect x="-13" y="-17" width="26" height="34" rx="9" fill="#e8955a"/><ellipse cy="3" rx="7.500" ry="10" fill="#ffe7b8"/><path d="M-7 -19 h14 M0 17 v10 M0 -19 v-9" stroke="#ffd9a0" stroke-width="2" stroke-linecap="round"/></g>`

export const SCENES: Record<SceneKind, [string, string, string, string]> = {
  understand: ['#234a40','#7fa58f',
    layer(6,`<defs><radialGradient id="rm-dawn"><stop offset="0" stop-color="#ffd9a0" stop-opacity=".75"/><stop offset="1" stop-color="#ffd9a0" stop-opacity="0"/></radialGradient><radialGradient id="rm-mist"><stop offset="0" stop-color="#f3ecdf" stop-opacity=".5"/><stop offset="1" stop-color="#f3ecdf" stop-opacity="0"/></radialGradient></defs><ellipse class="rm-dawn" cx="200" cy="190" rx="230" ry="120" fill="url(#rm-dawn)"/><g class="rm-sun"><circle class="rm-halo" style="--d:.5s" cx="200" cy="214" r="66" fill="#ffd9a0" opacity=".14"/><circle class="rm-halo" cx="200" cy="214" r="45" fill="#ffd9a0" opacity=".26"/><circle cx="200" cy="214" r="27" fill="#f0a868"/></g>${[[64, 138, 3, 1], [40, 152, 4.2, 0.75], [86, 156, 5, 0.6]].map(([x, y, d, s]) => `<g transform="translate(${x} ${y}) scale(${s})"><g class="rm-bird" style="--d:${d}s"><path class="rm-wing" d="M-10 -3 Q-5 -8 0 0 Q5 -8 10 -3"/></g></g>`).join('')}`),
    layer(12,hill('#55836f',`M-40 228 C40 194 110 210 180 218 S320 188 440 212`))
    + layer(20,`<ellipse class="rm-mist" cx="120" cy="222" rx="150" ry="20" fill="url(#rm-mist)"/><path class="rm-thread rm-thread-glow"/><path class="rm-thread"/>${[0, 1].map(() => `<g class="rm-bead" opacity="0"><circle r="9" fill="#ffe3b8" opacity=".28"/><circle r="3.4" fill="#ffe3b8"/></g>`).join('')}<ellipse class="rm-mist rm-mist2" cx="300" cy="236" rx="140" ry="18" fill="url(#rm-mist)"/>`)
    + layer(26,hill('#3f7060',`M-40 250 C60 220 140 254 230 244 S360 220 440 240`))+ground],
  // the same two places after dark, for the night theme
  understandNight: [
    '#0d1d22',
    '#3f6f6c',
    layer(
    6,
    `<defs><radialGradient id="rm-moonlight"><stop offset="0" stop-color="#f4e3b4" stop-opacity=".42"/><stop offset="1" stop-color="#f4e3b4" stop-opacity="0"/></radialGradient><radialGradient id="rm-nightmist"><stop offset="0" stop-color="#cfe0dc" stop-opacity=".3"/><stop offset="1" stop-color="#cfe0dc" stop-opacity="0"/></radialGradient></defs>${[
    [52, 132],
    [88, 96],
    [124, 150],
    [150, 84],
    [246, 92],
    [284, 138],
    [322, 104],
    [356, 150],
    ]
    .map(([e, t], n) => `<circle class="rm-star" style="--d:${n * -0.7}s" cx="${e}" cy="${t}" r="${n % 3 ? 1.5 : 2.1}" fill="#f4e3b4"/>`)
    .join(
    ''
    )}<ellipse class="rm-dawn" cx="200" cy="180" rx="210" ry="115" fill="url(#rm-moonlight)"/><g class="rm-sun"><circle class="rm-halo" style="--d:.5s" cx="200" cy="214" r="62" fill="#f4e3b4" opacity=".08"/><circle class="rm-halo" cx="200" cy="214" r="43" fill="#f4e3b4" opacity=".14"/><circle cx="200" cy="214" r="27" fill="#f4e3b4"/><g fill="#cdb983" opacity=".55"><circle cx="191" cy="206" r="5.5"/><circle cx="208" cy="218" r="4"/><circle cx="196" cy="226" r="3"/><circle cx="210" cy="202" r="2.4"/></g></g>`
    ),
    layer(12, hill('#2f5a57', 'M-40 228 C40 194 110 210 180 218 S320 188 440 212')) +
    layer(
    20,
    `<ellipse class="rm-mist" cx="120" cy="222" rx="150" ry="20" fill="url(#rm-nightmist)"/><path class="rm-thread rm-thread-glow"/><path class="rm-thread"/>${[0, 1]
    .map(() => '<g class="rm-bead" opacity="0"><circle r="9" fill="#ffe3b8" opacity=".28"/><circle r="3.4" fill="#ffe3b8"/></g>')
    .join('')}<ellipse class="rm-mist rm-mist2" cx="300" cy="236" rx="140" ry="18" fill="url(#rm-nightmist)"/>`
    ) +
    layer(
    26,
    hill('#27504b', 'M-40 250 C60 220 140 254 230 244 S360 220 440 240') +
    [
    [74, 0],
    [138, 2.4],
    [262, 1.2],
    [330, 3.7],
    ]
    .map(([e, t]) => `<circle class="rm-mote" style="--d:${t}s" cx="${e}" cy="248" r="2.4" fill="#ffe3b8"/>`)
    .join('')
    ) +
    ground,
    ],
  lifestyleNight: [
    '#17211f',
    '#5a7263',
    layer(
    6,
    `${[
    [62, 150],
    [98, 112],
    [140, 92],
    [176, 140],
    [232, 104],
    [272, 146],
    [312, 98],
    [344, 134],
    ]
    .map(([e, t], n) => `<circle class="rm-star" style="--d:${n * -0.8}s" cx="${e}" cy="${t}" r="${n % 3 ? 1.5 : 2.1}" fill="#f4e3b4"/>`)
    .join(
    ''
    )}<path d="M82 262 A118 118 0 0 1 318 262" fill="none" stroke="#eef0e4" stroke-opacity=".32" stroke-width="1.5" stroke-dasharray="2 7" stroke-linecap="round"/><g class="rm-day"><circle cx="200" cy="144" r="31" fill="#f4e3b4" opacity=".14"/><path d="M204 126 a18 18 0 1 0 14 22 a14 14 0 0 1 -14 -22Z" fill="#f4e3b4"/></g>`
    ),
    layer(12, hill('#4e6455', 'M-40 236 C50 206 120 230 200 226 S350 204 440 226')) +
    layer(
    24,
    (sprout(134, 252, 24, 1, 0.5) + sprout(196, 250, 50, 2, 0.8) + sprout(258, 248, 80, 3, 1.1, true)).replaceAll('#2f5d50', '#a3c0a4') +
    hill('#44574a', 'M-40 258 C60 236 150 254 230 248 S360 242 440 254') +
    [
    [112, 0],
    [168, 2.3],
    [226, 1.1],
    [284, 3.6],
    ]
    .map(([e, t]) => `<circle class="rm-mote" style="--d:${t}s" cx="${e}" cy="238" r="2.6" fill="#ffe3b8"/>`)
    .join('')
    ) +
    ground,
    ],
  loop: ['#8a351e','#e08a5c',
    layer(6,`<circle cx="200" cy="168" r="92" fill="#ffd0a0" opacity=".2"/>`),
    layer(12,hill('#a5442a',`M-40 242 C60 212 150 236 240 228 S380 206 440 228`))
    + layer(20,`<circle class="rm-ring" cx="200" cy="166" r="58" pathLength="100" transform="rotate(64 200 166)"/><path class="rm-out" pathLength="1" d="M247 199 C270 222 310 220 336 204 S390 186 440 196"/><circle class="rm-walk" r="6" fill="#ffe3b8" stroke="#ffe3b8" stroke-opacity=".35" stroke-width="9"/><g class="rm-orbit">${[[200,108,`M204 99 a10 10 0 1 0 6 14 a8 8 0 0 1 -6 -14Z`],[250,195,`M242 201 a5 5 0 0 1 1 -10 a7 7 0 0 1 13 -1 a5.5 5.5 0 0 1 2 11Z`],[150,195,`M152 184 l-7 12 h5 l-2 10 l8 -13 h-5Z`]].map(([e,t,n])=>`<g class="rm-keep" style="transform-origin:${e}px ${t}px"><circle cx="${e}" cy="${t}" r="17" fill="#8a351e" stroke="#fff6ec" stroke-opacity=".6"/><path d="${n}" fill="#fff6ec"/></g>`).join(``)}</g>`)+ground],
  toolkit: ['#f1c9a4','#fbead3',
    layer(6,`<circle cx="200" cy="186" r="80" fill="#fff6e6" opacity=".75"/>`),
    layer(12,hill('#dba27a',`M-40 226 C50 204 110 222 200 224 S350 200 440 220`))
    + layer(16,hill('var(--rm)',`M-40 238 H440`))
    + layer(22,[0,1,2].map(e=>`<ellipse class="rm-rip" style="--d:${e*2.6}s" cx="200" cy="252" rx="150" ry="22"/>`).join(``)+`<ellipse cx="200" cy="251" rx="72" ry="9" fill="#5d8271"/><g class="rm-breathe">${[[-3,'#b9603a'],[3,'#b9603a'],[-2,'#cd7a4c'],[2,'#cd7a4c'],[-1,'#e09c6e'],[1,'#e09c6e'],[0,'#f8dfc2']].map(([e,t])=>`<path class="rm-petal" style="--k:${e}" d="M200 248 C172 216 176 174 200 148 C224 174 228 216 200 248Z" fill="${t}"/>`).join(``)}</g>`+[[172,0],[228,1.7],[190,3.2],[214,4.6]].map(([e,t])=>`<circle class="rm-mote" style="--d:${t}s" cx="${e}" cy="196" r="2.6" fill="#b04a2e"/>`).join(``))],
  lifestyle: ['#dde5da','#f8e2c4',
    layer(6,`<path d="M82 262 A118 118 0 0 1 318 262" fill="none" stroke="#1d2320" stroke-opacity=".3" stroke-width="1.5" stroke-dasharray="2 7" stroke-linecap="round"/><g class="rm-day"><circle cx="200" cy="144" r="30" fill="#f0a868" opacity=".28"/><circle cx="200" cy="144" r="18" fill="#e8955a"/></g>`),
    layer(12,hill('#afc0ae',`M-40 236 C50 206 120 230 200 226 S350 204 440 226`))
    + layer(24,sprout(134,252,24,1,.5)+sprout(196,250,50,2,.8)+sprout(258,248,80,3,1.1,true)+hill('#87a08a',`M-40 258 C60 236 150 254 230 248 S360 242 440 254`)+[[112, 0], [168, 2.3], [226, 1.1], [284, 3.6]].map(([x, d]) => `<circle class="rm-mote" style="--d:${d}s" cx="${x}" cy="238" r="2.6" fill="#d9743f"/>`).join(''))+ground],
  community: ['#0f211e','#37665a',
    layer(4,[[70,150],[112,118],[158,134],[206,108],[246,140],[300,120],[338,152],[180,164]].map(([e,t],n)=>`<circle class="rm-star" style="--d:${n*-.7}s" cx="${e}" cy="${t}" r="1.6" fill="#f3efe2"/>`).join(``))
    + layer(10,[[122,0,9],[238,1.4,10.5],[176,3,9.5],[286,4.6,11],[84,6,10]].map(([e,t,n])=>`<g class="rm-rise" style="--d:${t}s;--t:${n}s"><circle cx="${e}" cy="252" r="20" fill="#f0a868" opacity=".2"/><rect x="${e-8}" y="241" width="16" height="21" rx="6" fill="#e8955a"/><ellipse cx="${e}" cy="254" rx="4.5" ry="6" fill="#ffe7b8"/><path d="M${e-4} 240 h8 M${e} 262 v6" stroke="#ffd9a0" stroke-width="1.5" stroke-linecap="round"/></g>`).join(``)),
    layer(20,`<path d="M-40 360 V220 H20 V200 H62 V214 H96 V186 H140 V210 H170 V196 a22 22 0 0 1 44 0 V216 H250 V182 H292 V204 H330 V192 H372 V216 H440 V360Z" fill="#142a26"/>`+[[112,196],[182,200],[270,192],[30,212],[346,204],[124,216],[196,200],[258,210],[46,212],[106,216],[276,212],[358,204]].map(([e,t],n)=>`<rect class="rm-win" style="--d:${.5+n*.22}s" x="${e}" y="${t}" width="7" height="11" rx="3.5" fill="#ffc97e"/>`).join(``))+ground],
  // a clear night: the moon comes up, rain goes by, and the last window is still warm
  night: ['#141d30', '#2f4468', layer(6, `<g class="rm-sun"><circle cx="262" cy="186" r="44" fill="#f4e3b4" opacity=".14"/><path d="M270 150 a34 34 0 1 0 20 52 a28 28 0 0 1 -20 -52Z" fill="#f4e3b4"/></g>`
    + [[90, 120], [140, 150], [180, 112], [220, 138], [320, 128], [116, 176]].map(([x, y], k) => `<circle class="rm-star" style="--d:${-k * 0.8}s" cx="${x}" cy="${y}" r="1.8" fill="#f4e3b4"/>`).join('')),
    layer(12, hill('#26385a', 'M-40 232 C50 204 130 226 210 220 S350 200 440 222'))
    + layer(16, [[110, 0], [150, 0.7], [196, 1.3], [238, 0.4], [284, 1], [318, 1.6], [84, 1.2]].map(([x, d]) => `<path class="rm-drop" style="--d:${d}s" d="M${x} 96 l-4 13" stroke="#b9c9ea" stroke-width="2" stroke-linecap="round"/>`).join(''))
    + layer(24, `<path d="M146 270 V214 L186 184 L226 214 V270Z" fill="#182440"/><path d="M212 200 v-22 h11 v30Z" fill="#182440"/><rect class="rm-lamp" x="174" y="222" width="24" height="26" rx="4" fill="#ffc97e"/><path d="M186 222 v26 M174 235 h24" stroke="#182440" stroke-width="2.5"/>`) + ground],
  // a cup of chai on the sill at dusk, still too hot to drink
  chai: ['#6d2c1b', '#e39a6b', layer(6, `<g class="rm-sun"><circle cx="200" cy="196" r="62" fill="#ffd9a0" opacity=".25"/><circle cx="200" cy="196" r="38" fill="#f7cf95"/></g>`),
    layer(12, hill('#a5472d', 'M-40 238 C60 212 140 234 220 228 S350 208 440 230')) + ground
    + layer(26, `<ellipse cx="196" cy="274" rx="66" ry="10" fill="#f3d6b4"/><path d="M158 206h76l-9 58q-2 8-10 8h-38q-8 0-10-8z" fill="#fff8ea"/><path d="M231 218q27 0 23 20q-4 17-30 14" fill="none" stroke="#fff8ea" stroke-width="8"/><path d="M163 215h66l-2 9h-62z" fill="#c08552"/>${[178, 196, 214].map((x, k) => `<path class="rm-mote" style="--d:${k * 0.9}s" d="M${x} 200q-8-10 0-20t0-20" fill="none" stroke="#fff3e6" stroke-width="4" stroke-linecap="round"/>`).join('')}`)],
  // one seedling in a small pot: small is enough
  seed: ['#5f8776', '#cfd9b8', layer(6, `<g class="rm-sun"><circle cx="200" cy="206" r="58" fill="#ffe3b0" opacity=".3"/><circle cx="200" cy="206" r="36" fill="#f6c98d"/></g>`),
    layer(12, hill('#7c9d86', 'M-40 236 C60 210 140 232 220 226 S350 206 440 228')) + ground
    + layer(26, `${sprout(200, 232, 54, 1, 0.8)}<path d="M168 228 h64 l-8 42 h-48Z" fill="#c4603f"/><path d="M164 220 h72 v12 h-72Z" fill="#d9774f"/>`)],
  // two lanterns that draw close: nobody has to hold this alone
  near: ['#7d2f1b', '#e08a5c', layer(6, `<circle cx="200" cy="196" r="96" fill="#ffd9a0" opacity=".22"/>`),
    layer(12, hill('#a5442a', 'M-40 246 C60 220 150 242 240 234 S380 214 440 236'))
    + layer(22, `<g class="rm-meet" style="--from:-34px">${lantern(172, 196, 1.5)}</g><g class="rm-meet" style="--from:34px">${lantern(236, 206, 1.25)}</g>`) + ground],
  // two people under one umbrella, the same two who wait on "Worried about someone?"
  friend: ['#234a40', '#7fa58f', layer(6, [[92, 0], [132, 0.6], [168, 1.2], [208, 0.3], [246, 0.9], [284, 1.5], [316, 0.5]].map(([x, d]) => `<path class="rm-drop" style="--d:${d}s" d="M${x} 90 l-4 13" stroke="#f3ecdf" stroke-width="2" stroke-linecap="round"/>`).join('')),
    layer(12, hill('#55836f', 'M-40 236 C60 208 150 232 240 224 S380 204 440 226')) + ground
    + layer(26, `<g class="rm-meet" style="--from:-22px"><circle cx="178" cy="206" r="13" fill="#e9b48c"/><path d="M157 270 q0 -46 21 -46 t21 46Z" fill="#d49a4a"/></g><g class="rm-meet" style="--from:22px"><circle cx="226" cy="202" r="13" fill="#f3d3b4"/><path d="M204 270 q0 -50 22 -50 t22 50Z" fill="#1f3a33"/></g><path d="M201 146 V244" stroke="#1d2320" stroke-width="3.5" stroke-linecap="round"/><path d="M132 176 a69 52 0 0 1 138 0 q-11 -10 -23 0 q-11 -10 -23 0 q-11 -10 -23 0 q-11 -10 -23 0 q-11 -10 -23 0 q-12 -10 -23 0Z" fill="#e8955a"/><path d="M201 124 q-26 18 -23 52 q11 -10 23 0 q12 -10 23 0 q3 -34 -23 -52Z" fill="#f0b07c"/>`)],
}
