import type { CSSProperties, ReactNode } from 'react'

/* The home page's landscape, back to front: five hills with folds, cypresses, a village on the fourth and grass on the last. */
const HILLS = [
    'M-100 520 C 120 430 300 410 520 450 S 900 380 1120 420 S 1500 470 1700 430 V900 H-100Z',
    'M-100 580 C 160 500 380 520 600 560 S 980 470 1220 520 S 1520 560 1700 520 V900 H-100Z',
    'M-100 640 C 200 580 420 610 680 640 S 1060 570 1300 610 S 1560 650 1700 620 V900 H-100Z',
    'M-100 710 C 240 660 520 700 760 720 S 1140 660 1400 690 S 1600 720 1700 700 V900 H-100Z',
    'M-100 790 C 300 750 600 790 900 800 S 1400 760 1700 780 V900 H-100Z',
  ],
  DEPTH = [6, 12, 20, 30, 44]
const heroK = () => Math.max(innerWidth / 1600, innerHeight / 900),
  heroSvg = (d: ReactNode, i?: CSSProperties) => (
    <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 h-full w-full overflow-visible" style={i}>
      {d}
    </svg>
  )
const heroN = (e: any) => Math.round(e * 10) / 10,
  heroY = (e: any, x: any) => {
    let n = HILLS[e].match(/-?\d+/g)!.slice(0, -2).map(Number),
      s = n.slice(0, 8)
    for (let k = 8; x > s[6] && k < n.length; k += 4) s = [s[6], s[7], 2 * s[6] - s[4], 2 * s[7] - s[5], ...n.slice(k, k + 4)]
    let at = (o: any, t: any) => {
        let u = 1 - t
        return u * u * u * s[o] + 3 * u * u * t * s[o + 2] + 3 * u * t * t * s[o + 4] + t * t * t * s[o + 6]
      },
      lo = 0,
      hi = 1
    for (let k = 0; k < 18; k++) {
      let m = (lo + hi) / 2
      at(0, m) < x ? (lo = m) : (hi = m)
    }
    return heroN(at(1, lo))
  },
  heroRect = (x: any, y: any, w: any, h: any) => `M${heroN(x)} ${heroN(y)}h${heroN(w)}v${heroN(h)}h${heroN(-w)}Z`,
  heroDot = (x: any, y: any, r: any) => `M${heroN(x - r)} ${heroN(y)}a${heroN(r)} ${heroN(r)} 0 1 1 ${heroN(2 * r)} 0a${heroN(r)} ${heroN(r)} 0 1 1 ${heroN(-2 * r)} 0Z`,
  heroFold = (i: any, x: any, w: any, h: any) => {
    let a = heroY(i, x),
      b = heroY(i, x + w) + h
    return `M${x} ${a}C${heroN(x + w * 0.15)} ${heroN(a + h * 0.5)} ${heroN(x + w * 0.55)} ${heroN(b - h * 0.1)} ${x + w} ${heroN(b)}C${heroN(x + w * 0.6)} ${heroN(
      b - h * 0.45
    )} ${heroN(x + w * 0.35)} ${heroN(a + h * 0.25)} ${x} ${a}Z`
  },
  heroCypress = (i: any, x: any, h: any) => {
    let y = heroY(i, x) + 2
    return `M${x} ${heroN(y - h)}C${heroN(x + h * 0.2)} ${heroN(y - h * 0.6)} ${heroN(x + h * 0.17)} ${heroN(y - h * 0.1)} ${x} ${heroN(y)}C${heroN(x - h * 0.17)} ${heroN(
      y - h * 0.1
    )} ${heroN(x - h * 0.2)} ${heroN(y - h * 0.6)} ${x} ${heroN(y - h)}Z`
  },
  heroCypressLit = (i: any, x: any, h: any) => {
    let y = heroY(i, x) + 2,
      s = x < 1100 ? h : -h
    return `M${x} ${heroN(y - h)}C${heroN(x + s * 0.2)} ${heroN(y - h * 0.6)} ${heroN(x + s * 0.17)} ${heroN(y - h * 0.1)} ${x} ${heroN(y)}Q${heroN(x + s * 0.07)} ${heroN(
      y - h * 0.5
    )} ${x} ${heroN(y - h)}Z`
  },
  heroTree = (i: any, x: any, h: any) => {
    let y = heroY(i, x) + 2,
      r = h * 0.3
    return (
      heroRect(x - h * 0.05, y - h * 0.5, h * 0.1, h * 0.5) +
      heroDot(x, y - h * 0.7, r) +
      heroDot(x - r * 0.8, y - h * 0.5, r * 0.75) +
      heroDot(x + r * 0.8, y - h * 0.52, r * 0.75)
    )
  },
  heroTreeLit = (i: any, x: any, h: any) => {
    let y = heroY(i, x) + 2
    return heroDot(x + (x < 1100 ? 1 : -1) * h * 0.09, y - h * 0.76, h * 0.15)
  },
  heroRow = (i: any, a: any, b: any, o: any) => {
    let p = ''
    for (let x = a + o * 0.6; x <= b - o * 0.4; x += 15) p += `${p ? 'L' : 'M'}${heroN(x)} ${heroN(heroY(i, x) + o)}`
    return p
  },
  heroDome = (x: any, y: any, r: any) =>
    `M${heroN(x - r)} ${heroN(y)}C${heroN(x - r * 1.25)} ${heroN(y - r * 0.9)} ${heroN(x - r * 0.3)} ${heroN(y - r * 1.1)} ${x} ${heroN(y - r * 1.75)}C${heroN(
      x + r * 0.3
    )} ${heroN(y - r * 1.1)} ${heroN(x + r * 1.25)} ${heroN(y - r * 0.9)} ${heroN(x + r)} ${heroN(y)}Z`,
  heroGrass = (i: any, x: any, s: any) => {
    let y = heroY(i, x) + 3
    return `M${x} ${y}q${heroN(-2 * s)} ${heroN(-8 * s)} ${heroN(-6 * s)} ${heroN(-12 * s)}M${x} ${y}q${heroN(s)} ${heroN(-10 * s)} ${heroN(2 * s)} ${heroN(
      -17 * s
    )}M${x} ${y}q${heroN(3 * s)} ${heroN(-6 * s)} ${heroN(8 * s)} ${heroN(-10 * s)}`
  },
  heroLand = [
    {
      k: 90,
      folds: [
        [150, 130, 40],
        [420, 150, 46],
        [700, -120, 42],
        [980, 140, 48],
        [1180, -110, 40],
        [1420, 130, 40],
      ],
      cypress: [
        [918, 13],
        [1250, 14],
        [1408, 13],
      ],
      trees: [
        [905, 10],
        [930, 11],
        [944, 9],
        [1236, 11],
        [1263, 10],
        [1394, 10],
        [1500, 11],
      ],
      rows: [],
    },
    {
      k: 84,
      folds: [
        [60, 150, 44],
        [330, -130, 40],
        [560, 150, 46],
        [860, -130, 46],
        [1010, 150, 50],
        [1290, -120, 44],
        [1500, -130, 40],
      ],
      cypress: [
        [912, 20],
        [924, 26],
        [937, 18],
        [1352, 24],
      ],
      trees: [
        [960, 16],
        [1198, 17],
        [1216, 14],
        [1330, 20],
        [1373, 22],
        [1470, 18],
      ],
      rows: [
        [1020, 1180, 12],
        [1030, 1180, 21],
        [1040, 1180, 30],
      ],
    },
    {
      k: 74,
      folds: [
        [180, 160, 50],
        [480, -140, 46],
        [720, 150, 50],
        [1010, -140, 50],
        [1440, -150, 50],
      ],
      cypress: [
        [930, 30],
        [946, 38],
        [960, 27],
        [1052, 32],
        [1400, 36],
        [1416, 28],
      ],
      trees: [
        [985, 26],
        [1010, 20],
        [1080, 24],
        [1365, 28],
        [1440, 24],
      ],
      rows: [
        [1110, 1340, 13],
        [1110, 1340, 23],
        [1110, 1340, 33],
        [1110, 1340, 43],
      ],
    },
    {
      k: 62,
      folds: [
        [120, 180, 60],
        [420, -160, 56],
        [1000, -120, 60],
        [1330, 170, 60],
      ],
      cypress: [
        [640, 34],
        [655, 44],
        [668, 30],
        [884, 46],
        [900, 36],
        [1118, 50],
        [1330, 54],
        [1346, 42],
        [1450, 46],
      ],
      trees: [
        [250, 34],
        [282, 26],
        [610, 30],
        [920, 30],
        [945, 24],
        [1095, 34],
        [1372, 36],
        [1402, 28],
      ],
      rows: [
        [690, 870, 16],
        [690, 870, 27],
        [690, 870, 38],
        [1390, 1580, 16],
        [1390, 1580, 28],
        [1390, 1580, 40],
      ],
    },
    {
      k: 60,
      folds: [
        [200, 200, 50],
        [620, -180, 46],
        [1020, 200, 50],
        [1400, -180, 46],
      ],
      cypress: [
        [96, 58],
        [1520, 66],
      ],
      trees: [
        [134, 52],
        [1484, 50],
      ],
      rows: [],
    },
  ],
  heroVillage = (() => {
    let wall = '',
      roof = '',
      side = '',
      door = '',
      win = '',
      g = heroY(3, 1228)
    for (let [x, w, h] of [
      [1146, 24, 20],
      [1174, 30, 28],
      [1210, 36, 20],
      [1258, 28, 23],
      [1290, 22, 17],
    ]) {
      let y = heroY(3, x + w / 2) + 5 - h
      ;(wall += heroRect(x, y, w, h)),
        (side += heroRect(x + w * 0.7, y, w * 0.3, h)),
        (roof += heroRect(x - 2, y - 2.6, w + 4, 3)),
        x !== 1210 && ((win += heroRect(x + w * 0.16, y + h * 0.3, 3.6, 5) + heroRect(x + w * 0.7, y + h * 0.3, 3.6, 5)), (door += heroRect(x + w * 0.42, y + h - 9, 5, 9)))
    }
    let t = heroN(g + 5 - 20)
    ;(wall += heroRect(1202, g - 50, 5.5, 56) + heroDome(1228, t - 2.6, 12)),
      (roof += heroRect(1200, g - 40, 9.5, 2.6) + heroRect(1200, g - 51, 9.5, 2.6) + heroDome(1204.8, g - 51, 4) + heroRect(1227.3, t - 29, 1.4, 7)),
      (win += heroRect(1203.2, g - 30, 3, 5)),
      (door += `M1223 ${heroN(t + 20)}v-9q0 -5 5 -7q5 2 5 7v9Z`),
      (win += `M1214.5 ${heroN(t + 12)}v-4q0 -2.4 2 -3q2 .6 2 3v4ZM1237.5 ${heroN(t + 12)}v-4q0 -2.4 2 -3q2 .6 2 3v4Z`)
    let y = heroN(g + 6)
    return [
      <path
        key={'path'}
        className="hh-lit"
        opacity=".7"
        d={`M1225 ${y}C1236 716 1112 722 1140 752C1160 776 1050 792 1000 836L1064 836C1112 796 1196 780 1170 748C1150 722 1250 718 1231 ${y}Z`}
      />,
      <circle key={'glow'} className="hh-glow" cx="1224" cy={g - 8} r="74" />,
      <path key={'wall'} className="hh-wall" d={wall} />,
      <path key={'side'} className="hh-tree" opacity=".28" d={side} />,
      <path key={'roof'} className="hh-tree" d={roof + door} />,
      <path key={'win'} className="hh-win" d={win} />,
    ]
  })(),
  heroMeadow = (() => {
    let e = Array.from({ length: 34 }, (_e, t) => [30 + t * 46 + ((t * 31) % 23), 0.7 + ((t * 7) % 5) * 0.16]),
      a = '',
      b = ''
    return (
      e.forEach(([x, s], i) => {
        let y = heroY(4, x)
        i % 3 === 0 ? (a += heroDot(x + 9, y - 7 * s, 2.1) + heroDot(x - 10, y + 9, 1.7)) : i % 3 === 1 && (b += heroDot(x - 7, y - 5 * s, 1.8) + heroDot(x + 13, y + 14, 1.6))
      }),
      [
        <path key={'grass'} className="hh-blade" d={e.map(([x, s]) => heroGrass(4, x, s)).join('')} />,
        <path key={'petals'} className="hh-petal" d={a} />,
        <path key={'pale'} className="hh-petal hh-pale" d={b} />,
      ]
    )
  })(),
  heroArt = HILLS.map((d, i) => {
    let e = heroLand[i],
      n = (t: any, f: any) => t.map((e: any) => f(i, ...e)).join('')
    return (
      <g className="hero-hill" style={{ '--h': `var(--hill-${i + 1})`, '--k': `${e.k}%` } as CSSProperties}>
        <path d={d} className="hh-ground" />
        <path d={n(e.folds, heroFold)} className="hh-tree" opacity=".4" />
        <path d={n(e.rows, heroRow)} className="hh-row" />
        <path d={n(e.trees, heroTree)} className="hh-tree" />
        <path d={n(e.cypress, heroCypress)} className="hh-tree" />
        <path d={n(e.trees, heroTreeLit) + n(e.cypress, heroCypressLit)} className="hh-lit" opacity=".32" />
        {i === 3 && heroVillage}
        {i === 4 && heroMeadow}
      </g>
    )
  }),
  heroCloud = (x: any, y: any, s: any) => {
    let n = (a: any, b: any, c: any, d: any) => `q${heroN(a * s)} ${heroN(b * s)} ${heroN(c * s)} ${heroN(d * s)}`
    return `M${x} ${y}` + n(-18, -2, -14, -14) + n(4, -14, 22, -10) + n(6, -22, 32, -18) + n(18, 2, 22, 14) + n(24, -8, 30, 8) + n(20, 0, 16, 14) + n(-3, 6, -14, 6) + 'Z'
  },
  heroClouds = (
    <g style={{ fill: '#fff6e6' }}>
      <path className="mist-drift" opacity=".62" d={heroCloud(1150, 385, 1.5)} />
      <path className="mist-drift" style={{ animationDelay: '-14s' }} opacity=".5" d={heroCloud(1330, 190, 1.2) + heroCloud(300, 165, 1)} />
      <path className="mist-drift" style={{ animationDelay: '-27s' }} opacity=".42" d={heroCloud(900, 250, 0.9) + heroCloud(1460, 300, 0.8)} />
    </g>
  ),
  heroStars = (
    <g style={{ fill: 'var(--star)' }}>
      {[
        [640, 96, 8],
        [938, 206, 6],
        [1292, 138, 9],
        [1426, 262, 6],
        [352, 150, 7],
        [826, 330, 5],
      ].map(([x, y, r], i) => (
        <path
          key={i}
          className="twinkle"
          style={{ animationDelay: `${i * 0.8}s` }}
          d={`M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z`}
        />
      ))}
    </g>
  ),
  heroCraters = [
    [-0.7, -0.12, 0.1],
    [-0.54, 0.4, 0.13],
    [-0.8, 0.2, 0.06],
    [-0.44, -0.64, 0.08],
    [-0.12, 0.74, 0.08],
    [-0.5, 0.1, 0.05],
    [-0.36, 0.68, 0.045],
  ]

export { HILLS, DEPTH, heroK, heroSvg, heroArt, heroClouds, heroStars, heroCraters }
