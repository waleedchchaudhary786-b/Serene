import { jsx as t, jsxs as n } from 'react/jsx-runtime'
import { motion } from '../../utils/loop'
import { BuddyFace } from '../../components/chat/Face'

const lanternCss = `
.sl-scene{position:relative;height:15rem;margin:-1.5rem -1.5rem 0}
.sl-scene>svg{display:block;width:100%;height:100%}
.sl-kiran{position:absolute;left:50%;bottom:24%;margin-left:-8.2rem}
.sl-far{opacity:.75}
@media (min-width:40rem){.sl-scene{height:17rem;margin:-2.5rem -2.5rem 0}}
@media (prefers-reduced-motion:no-preference){
.sl-go .sl-lit{animation:sl-lit 1.3s ease-out .4s both}
.sl-go .sl-halo{animation:sl-lit 2.4s ease-out .6s both}
.sl-go .sl-pool{animation:sl-pool 4.8s ease-out .4s both}
.sl-go .sl-rise{animation:sl-rise 3.8s cubic-bezier(.45,.05,.2,1) 1.3s both}
.sl-go .sl-sway{animation:sl-sway 9s linear 1.6s infinite}
.sl-go .sl-bob{animation:sl-bob 3.6s ease-in-out 5.1s infinite alternate}
.sl-go .sl-flame{animation:sl-flame 1.9s ease-in-out infinite;transform-origin:0 44px}
.sl-go .sl-star{animation:sl-star 4.5s ease-in-out infinite alternate}
.sl-go .sl-far{animation:sl-far 17s linear infinite both}
}
@keyframes sl-lit{from{opacity:0}to{opacity:1}}
@keyframes sl-pool{0%{opacity:0}25%{opacity:.5}100%{opacity:.16}}
@keyframes sl-rise{from{transform:translateY(64px) scale(.93)}to{transform:none}}
@keyframes sl-sway{0%{transform:none;animation-timing-function:ease-out}25%{transform:translateX(7px) rotate(2.6deg);animation-timing-function:ease-in-out}75%{transform:translateX(-7px) rotate(-2.6deg);animation-timing-function:ease-in}100%{transform:none}}
@keyframes sl-bob{from{transform:none}to{transform:translateY(-7px)}}
@keyframes sl-flame{0%,100%{transform:none}30%{transform:scale(.92,1.1)}55%{transform:scale(1.05,.93)}80%{transform:scale(.96,1.05)}}
@keyframes sl-star{from{opacity:.25}to{opacity:.8}}
@keyframes sl-far{0%{transform:translate(0,420px);opacity:0}18%{opacity:.85}70%{opacity:.7}100%{transform:translate(80px,-400px);opacity:0}}
`

const lanternBody = 'M-27 40C-32 15-44-7-41-30C-38-50-20-58 0-58S38-50 41-30C44-7 32 15 27 40Q0 47-27 40Z'

/** A paper lantern lights, then rises over the hills while the companion watches. */
export function Lantern({ still: e }: any) {
  return n('div', {
    className: `sl-scene ${e ? '' : 'sl-go'}`,
    'aria-hidden': 'true',
    children: [
      t('style', { children: lanternCss }),
      n('svg', {
        viewBox: '0 0 1200 280',
        preserveAspectRatio: 'xMidYMax slice',
        children: [
          n('defs', {
            children: [
              n('radialGradient', {
                id: 'sl-paper',
                gradientUnits: 'userSpaceOnUse',
                cx: 0,
                cy: 26,
                r: 88,
                children: [
                  t('stop', { offset: 0, stopColor: '#fff6d8' }),
                  t('stop', { offset: 0.32, stopColor: '#ffd894' }),
                  t('stop', { offset: 0.7, stopColor: '#f0a262' }),
                  t('stop', { offset: 1, stopColor: '#d67a45' }),
                ],
              }),
              n('radialGradient', {
                id: 'sl-glow',
                children: [
                  t('stop', { offset: 0, stopColor: '#ffcf85', stopOpacity: 0.5 }),
                  t('stop', { offset: 0.45, stopColor: '#f0a262', stopOpacity: 0.17 }),
                  t('stop', { offset: 1, stopColor: '#f0a262', stopOpacity: 0 }),
                ],
              }),
            ],
          }),
          t('path', { d: 'M0 0H1200V236H0Z', fill: '#1f3a33' }),
          [
            [438, 62, 1.5],
            [486, 28, 1.1],
            [532, 84, 1],
            [702, 34, 1.5],
            [742, 88, 1.1],
            [782, 52, 1.3],
            [330, 46, 1.3],
            [236, 82, 1.1],
            [140, 36, 1.5],
            [884, 30, 1.2],
            [962, 78, 1.5],
            [1080, 44, 1.2],
          ].map(([e, y, r], i) =>
            t('circle', { className: 'sl-star', cx: e, cy: y, r, fill: '#f3ecdf', opacity: 0.55, style: { animationDelay: `${-i * 0.8}s` } }, i),
          ),
          [
            [468, 104, 0.2, 2.5],
            [728, 78, 0.25, 5.5],
            [770, 122, 0.16, 9],
            [300, 96, 0.22, 7],
            [930, 104, 0.2, 12],
          ].map(([e, y, r, i], a) =>
            t(
              'g',
              {
                transform: `translate(${e} ${y}) scale(${r})`,
                children: t('g', { className: 'sl-far', style: { animationDelay: `${i}s` }, children: t('path', { d: lanternBody, fill: '#f5b673' }) }),
              },
              a,
            ),
          ),
          t('path', { d: 'M0 176C150 130 330 150 520 180S860 128 1010 146S1160 160 1200 150V236H0Z', fill: '#2c5448' }),
          t('g', {
            transform: 'translate(612 100)',
            children: t('g', { className: 'sl-rise', children: t('circle', { className: 'sl-halo', r: 165, fill: 'url(#sl-glow)' }) }),
          }),
          t('path', { d: 'M0 214C220 186 400 206 560 208S960 190 1200 214V260C1020 282 800 250 600 262S200 280 0 256Z', fill: '#152d26' }),
          t('ellipse', { className: 'sl-pool', cx: 612, cy: 213, rx: 74, ry: 6, fill: '#ffcf85', opacity: 0.16 }),
          t('g', {
            transform: 'translate(612 100)',
            children: t('g', {
              className: 'sl-rise',
              children: t('g', {
                className: 'sl-bob',
                children: n('g', {
                  className: 'sl-sway',
                  children: [
                    t('path', { d: lanternBody, fill: '#a97a58' }),
                    t('path', { className: 'sl-lit', d: lanternBody, fill: 'url(#sl-paper)' }),
                    t('path', {
                      d: 'M0-58C-23-50-27-16-11 43M0-58C23-50 27-16 11 43M-41-26Q0-15 41-26M-36 4Q0 14 36 4',
                      fill: 'none',
                      stroke: '#a8562c',
                      strokeWidth: 1.1,
                      strokeLinecap: 'round',
                      opacity: 0.38,
                    }),
                    t('ellipse', { cy: 41, rx: 27, ry: 5, fill: '#7c4323' }),
                    t('ellipse', { className: 'sl-lit', cy: 41.4, rx: 23, ry: 3.2, fill: '#ffdc9c' }),
                    t('g', {
                      className: 'sl-lit',
                      children: n('g', {
                        className: 'sl-flame',
                        children: [
                          t('path', { d: 'M0 14C9 26 9 43 0 44C-9 43-9 26 0 14Z', fill: '#ffbd62' }),
                          t('path', { d: 'M0 25C5 32 5 42 0 43C-5 42-5 32 0 25Z', fill: '#fffbe8' }),
                        ],
                      }),
                    }),
                  ],
                }),
              }),
            }),
          }),
        ],
      }),
      t(motion.span, {
        className: 'sl-kiran',
        initial: { opacity: 0, x: -10, scale: 0.7 },
        animate: { opacity: 1, x: 0, scale: 1 },
        transition: { delay: 0.2, type: 'spring', stiffness: 220, damping: 16 },
        children: t(BuddyFace, { size: 58, force: 'joy', still: true }),
      }),
    ],
  })
}
