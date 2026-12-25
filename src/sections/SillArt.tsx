import type { ReactNode, SVGProps } from 'react'
import { LandFoot, Sitter } from '../components/LandFoot'

/* The small painted windows that stand on a sill on the Privacy and About pages: one drawing for each promise. */
const fill = (d: string, c: string) => <path d={d} fill={c} />
const line = (d: string, c: string, w = 3) => <path d={d} stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" fill="none" />
const dot = (cx: number, cy: number, r: number, c: string) => <circle cx={cx} cy={cy} r={r} fill={c} />
const box = (x: number, y: number, width: number, height: number, rx: number, c: string, more?: SVGProps<SVGRectElement>) => <rect x={x} y={y} width={width} height={height} rx={rx} fill={c} {...more} />
const at = (x: number, y: number, s: number, children: ReactNode) => <g transform={`translate(${x} ${y}) scale(${s})`}>{children}</g>
const Dash = (d: string) => <path d={d} stroke="#9d5f43" strokeWidth={3.2} strokeLinecap="round" strokeDasharray="5 6.5" fill="none" />
const Lock = (x: number, y: number, s: number, a: string, b: string) => at(x, y, s, <>{line('M-9 2V-7A9 9 0 0 1 9 -7V2', a, 5)}{box(-16, 0, 32, 25, 5, a)}{dot(0, 10, 3.6, b)}{line('M0 12V17', b, 3)}</>)
const Bin = (x: number, y: number, s: number, a: string, b: string) => at(x, y, s, <>{fill('M-27 0H27L21 58H-21Z', a)}{line('M-11 11L-9 47M0 11V47M11 11L9 47', b, 3.6)}</>)
const Icon = (d: string, cx: number, cy: number, s: number, c: string) => at(cx - 12 * s, cy - 12 * s, s, fill(d, c))
const Tick = (x: number, y: number, s: number) => at(x, y, s, <>{dot(0, 0, 20, '#f3ecdf')}{dot(0, 0, 17, '#2f5d50')}{line('M-8 0L-2 6L8 -6', '#f3ecdf', 4.5)}</>)
const Cross = () => at(122, 152, 1, <>{dot(0, 0, 20, '#f3ecdf')}{dot(0, 0, 17, '#b04a2e')}{line('M-7 -7L7 7M7 -7L-7 7', '#f3ecdf', 4.5)}</>)
const Phone = 'M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384Z'
const Heart = 'M2 9.5a5.5 5.5 0 0 1 9.591-3.676.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5'

type Art = [sky: string, far: string, near: string, draw: () => ReactNode]
const PRIVACY = {
    noid: [
      '#e9a46e',
      '#c98b6b',
      '#9d5f43',
      () => (
        <>
          {box(40, 56, 80, 106, 9, '#f3ecdf')}
          {box(68, 64, 24, 6, 3, '#c98b6b')}
          {Dash('M67 94A13 13 0 1 1 93 94A13 13 0 1 1 67 94')}
          {Dash('M56 130A24 19 0 0 1 104 130')}
          {Dash('M56 145H92')}
          {dot(116, 150, 17, '#b04a2e')}
          {line('M109 143L123 157M123 143L109 157', '#f3ecdf', 4.5)}
        </>
      ),
    ],
    noeye: [
      '#24394a',
      '#1b352d',
      '#142a23',
      () => (
        <>
          {fill('M24 104C46 70 114 70 136 104C114 138 46 138 24 104Z', '#f3ecdf')}
          {dot(80, 104, 21, '#6f8fae')}
          {dot(80, 104, 10, '#1b352d')}
          {dot(87, 97, 3.6, '#f3ecdf')}
          {line('M36 60L124 148', '#24394a', 17)}
          {line('M36 60L124 148', '#e8955a', 7.5)}
        </>
      ),
    ],
    kept: [
      '#87a08a',
      '#4e7565',
      '#355747',
      () => (
        <>
          {box(42, 46, 68, 122, 13, '#1b352d')}
          {box(48, 55, 56, 103, 7, '#f3ecdf')}
          {line('M57 70H94M57 82H87M57 94H95M57 106H76', '#87a08a', 3.6)}
          {Lock(108, 122, 1.3, '#e8955a', '#4a2b20')}
        </>
      ),
    ],
    bin: [
      '#3f6f60',
      '#2f5d50',
      '#1f3f35',
      () => (
        <>
          {at(
            76,
            72,
            1,
            <g transform="rotate(-12)">
              {box(-19, -24, 38, 50, 3, '#f3ecdf')}
              {line('M-11 -13H11M-11 -4H7M-11 5H9', '#c98b6b', 3)}
            </g>
          )}
          {box(108, 104, 58, 8, 4, '#f7c873', { transform: 'rotate(-65 108 108)' })}
          {Bin(80, 113, 1, '#e8955a', '#9d5f43')}
          {box(48, 106, 64, 9, 4.5, '#f7c873')}
        </>
      ),
    ],
    device: [
      '#2f5d50',
      '#3f6f60',
      '#28503f',
      () => (
        <>
          {box(22, 68, 94, 68, 6, '#1b352d')}
          {box(28, 74, 82, 56, 3, '#f3ecdf')}
          {line('M38 86H78M38 97H88M38 108H70', '#c98b6b', 3.4)}
          {fill('M14 136H124L130 146H8Z', '#a9c0ab')}
          {box(98, 90, 42, 78, 9, '#1b352d')}
          {box(103, 97, 32, 63, 5, '#f7cf95')}
          {Lock(119, 122, 0.8, '#2f5d50', '#f7cf95')}
        </>
      ),
    ],
    server: [
      '#c98b6b',
      '#b87656',
      '#9d5f43',
      () => (
        <>
          {box(46, 42, 68, 36, 10, '#f3ecdf')}
          {fill('M71 76L80 89L89 76Z', '#f3ecdf')}
          {line('M58 54H102M58 65H86', '#c98b6b', 3.4)}
          {box(38, 94, 84, 24, 5, '#2f5d50')}
          {box(38, 121, 84, 24, 5, '#2f5d50')}
          {box(38, 148, 84, 24, 5, '#2f5d50')}
          {dot(51, 106, 3.8, '#f7c873')}
          {dot(51, 133, 3.8, '#f7c873')}
          {dot(51, 160, 3.8, '#f7c873')}
          {line('M80 106H109M80 133H109M80 160H109', '#a9c0ab', 3.4)}
        </>
      ),
    ],
    visits: [
      '#c9d5c0',
      '#a9c0ab',
      '#87a08a',
      () => (
        <>
          {box(28, 56, 104, 108, 9, '#f3ecdf')}
          {line('M44 70V86M51 70V86M58 70V86M65 70V86M39 83L70 73', '#5a3a2a', 3.2)}
          {box(43, 122, 15, 28, 3, '#2f5d50')}
          {box(63, 106, 15, 44, 3, '#2f5d50')}
          {box(83, 114, 15, 36, 3, '#2f5d50')}
          {box(103, 80, 15, 70, 3, '#e8955a')}
          {line('M40 152H121', '#5a3a2a', 3)}
        </>
      ),
    ],
    companion: [
      '#e9a46e',
      '#d4814f',
      '#b8653c',
      () => (
        <>
          {fill('M106 92L120 112L88 100Z', '#f3ecdf')}
          {box(36, 56, 84, 46, 18, '#f3ecdf')}
          {line('M53 73H102M53 85H84', '#c98b6b', 3.6)}
          {dot(44, 142, 22, '#f7c873')}
          {dot(37, 138, 2.7, '#4a2b20')}
          {dot(51, 138, 2.7, '#4a2b20')}
          {line('M37 147Q44 154 51 147', '#4a2b20', 2.8)}
          {fill('M80 130L69 140L82 148Z', '#2f5d50')}
          {box(76, 120, 64, 38, 17, '#2f5d50')}
          {dot(94, 139, 3.8, '#f7cf95')}
          {dot(108, 139, 3.8, '#f7cf95')}
          {dot(122, 139, 3.8, '#f7cf95')}
        </>
      ),
    ],
    notify: [
      '#5f7f9e',
      '#4c6a88',
      '#3a546e',
      () => (
        <>
          {dot(80, 49, 5.5, '#d49a4a')}
          {dot(80, 115, 8.5, '#d49a4a')}
          {fill('M48 108C57 99 55 86 57 74A23 23 0 0 1 103 74C105 86 103 99 112 108Z', '#f7c873')}
          {box(43, 104, 74, 8, 4, '#d49a4a')}
          {box(50, 134, 60, 31, 15.5, '#22334a')}
          {dot(66, 149.5, 11.5, '#f3ecdf')}
        </>
      ),
    ],
    links: [
      '#f0cfa0',
      '#a9c0ab',
      '#87a08a',
      () => (
        <>
          {dot(68, 94, 38, '#4c6a88')}
          {line('M31 94H105M37 75H99M37 113H99M68 56V132M68 56C44 76 44 112 68 132C92 112 92 76 68 56', '#f3ecdf', 2.8)}
          {dot(112, 140, 28, '#f0cfa0')}
          {dot(112, 140, 25, '#2f5d50')}
          {at(
            97,
            125,
            1.25,
            fill(
              'M13.832 16.568a1 1 0 0 0 1.213-.303l.355-.465A2 2 0 0 1 17 15h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2A18 18 0 0 1 2 4a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v3a2 2 0 0 1-.8 1.6l-.468.351a1 1 0 0 0-.292 1.233 14 14 0 0 0 6.392 6.384Z',
              '#f3ecdf'
            )
          )}
        </>
      ),
    ],
    delete: [
      '#3f6f60',
      '#2f5d50',
      '#1f3f35',
      () => (
        <>
          {box(44, 46, 72, 124, 13, '#142b24')}
          {box(50, 55, 60, 105, 7, '#f3ecdf')}
          {line('M73 78V72H87V78', '#b04a2e', 4)}
          {box(58, 78, 44, 7, 3.5, '#b04a2e')}
          {Bin(80, 88, 0.7, '#b04a2e', '#f3ecdf')}
          {box(60, 140, 40, 11, 5.5, '#e8955a')}
        </>
      ),
    ],
    security: [
      '#c98b6b',
      '#b87656',
      '#7f4a34',
      () => (
        <>
          {fill('M80 54C94 64 108 68 124 68V110C124 142 106 160 80 171C54 160 36 142 36 110V68C52 68 66 64 80 54Z', '#f3ecdf')}
          {fill('M80 64C92 72 104 76 116 76V110C116 136 101 152 80 162C59 152 44 136 44 110V76C56 76 68 72 80 64Z', '#2f5d50')}
          {Lock(80, 106, 1.25, '#f7c873', '#4a2b20')}
        </>
      ),
    ],
    young: [
      '#f0cfa0',
      '#a9c0ab',
      '#5f8570',
      () => (
        <>
          {dot(82, 84, 26, '#e8955a')}
          <Sitter x={58} y={170} s={1} />
          <Sitter x={113} y={172} s={0.7} shirt="#c98b6b" />
        </>
      ),
    ],
    changes: [
      '#6f8fae',
      '#5f7f9e',
      '#4c6a88',
      () => (
        <>
          {box(32, 54, 80, 76, 7, '#f3ecdf')}
          {fill('M39 54H105A7 7 0 0 1 112 61V74H32V61A7 7 0 0 1 39 54Z', '#b04a2e')}
          {line('M52 47V61M92 47V61', '#22334a', 5)}
          {line('M47 87h.01M63 87h.01M79 87h.01M95 87h.01M47 103h.01', '#c98b6b', 7)}
          {dot(63, 103, 7, '#e8955a')}
          {box(62, 112, 76, 52, 5, '#f7cf95')}
          {line('M65 116L100 143L135 116', '#9d5f43', 3.4)}
        </>
      ),
    ],
  } satisfies Record<string, Art>

const ABOUT = {
    who: [
      '#24394a',
      '#1b352d',
      '#142a23',
      () => (
        <>
          <circle cx={92} cy={124} r={54} fill="#f7cf95" opacity={0.38} />
          {dot(52, 58, 18, '#f3ecdf')}
          {line('M52 47V58H60', '#4a2b20', 3.2)}
          {fill('M118 38A17 17 0 1 0 130 66A15.5 15.5 0 0 1 118 38Z', '#f3ecdf')}
          {fill('M133 44l1.7 3.8 4.1.4-3.1 2.7.9 4-3.6-2.1-3.6 2.1.9-4-3.1-2.7 4.1-.4Z', '#f3ecdf')}
          <Sitter x={58} y={172} s={1} />
          {box(98, 92, 40, 74, 8, '#142a23')}
          {box(102, 98, 32, 62, 5, '#f7cf95')}
          {line('M111 110V126M117 126L123 110L129 126M119.4 120.5H126.6', '#2f5d50', 3)}
          {line('M109 138H127M109 147H120', '#c98b6b', 3)}
        </>
      ),
    ],
    source: [
      '#e9a46e',
      '#c98b6b',
      '#9d5f43',
      () => (
        <>
          {fill('M80 88C62 76 38 74 18 80V150C38 144 62 146 80 156C98 146 122 144 142 150V80C122 74 98 76 80 88Z', '#4a2b20')}
          {fill('M80 82C64 70 42 68 24 74V142C42 136 64 138 80 149Z', '#f3ecdf')}
          {fill('M80 82C96 70 118 68 136 74V142C118 136 96 138 80 149Z', '#e6dac4')}
          {line('M34 88C46 85 58 87 69 93M34 100C46 97 58 99 69 105M34 112C46 109 58 111 69 117M34 124C46 121 54 122 60 125M91 93C102 87 114 85 126 88', '#c98b6b', 3)}
          {line('M124 134L141 155', '#4a2b20', 9)}
          {dot(109, 115, 26, '#2f5d50')}
          {dot(109, 115, 20, '#f7cf95')}
          {line('M98 108H120M98 117H120M98 126H111', '#2f5d50', 4)}
        </>
      ),
    ],
    recheck: [
      '#6f8fae',
      '#5f7f9e',
      '#4c6a88',
      () => (
        <>
          {box(32, 54, 92, 104, 8, '#f3ecdf')}
          {fill('M40 54H116A8 8 0 0 1 124 62V78H32V62A8 8 0 0 1 40 54Z', '#b04a2e')}
          {line('M56 46V62M100 46V62', '#22334a', 5.5)}
          {Icon(Phone, 76, 116, 2.3, '#2f5d50')}
          {Tick(120, 148, 1)}
        </>
      ),
    ],
    safe: [
      '#3f6f60',
      '#2f5d50',
      '#1f3f35',
      () => (
        <>
          {fill('M68 102L80 118L92 102Z', '#f3ecdf')}
          {box(24, 48, 112, 58, 18, '#f3ecdf')}
          {Icon(Heart, 51, 77, 1.45, '#b04a2e')}
          {line('M78 68H120M78 78H114M78 88H102', '#c98b6b', 3.6)}
          <circle cx={80} cy={150} r={29} fill="#f7c873" opacity={0.3} />
          {dot(80, 150, 22, '#f7c873')}
          {Icon(Phone, 80, 150, 1.05, '#4a2b20')}
        </>
      ),
    ],
    community: [
      '#f0cfa0',
      '#a9c0ab',
      '#5f8570',
      () => (
        <>
          {line('M42 56V160M118 56V160', '#4a2b20', 6)}
          {box(26, 46, 108, 62, 5, '#6b3d2c')}
          {box(33, 53, 94, 48, 3, '#f3ecdf')}
          {dot(47, 67, 7, '#e8955a')}
          {line('M60 64H112M60 73H98M42 86H92', '#c98b6b', 3.4)}
          {Tick(122, 98, 0.8)}
          <Sitter x={34} y={172} s={0.62} shirt="#c98b6b" />
          <Sitter x={80} y={176} s={0.68} />
          <Sitter x={126} y={172} s={0.62} shirt="#6f8fae" />
        </>
      ),
    ],
    kept: [
      '#87a08a',
      '#4e7565',
      '#355747',
      () => (
        <>
          {box(38, 44, 72, 126, 13, '#1b352d')}
          {box(45, 54, 58, 106, 7, '#f3ecdf')}
          {Icon(Heart, 74, 80, 1.6, '#b04a2e')}
          {line('M56 108H92M56 119H86M56 130H78', '#87a08a', 4)}
          {line('M103 128V119A12 12 0 0 1 127 119V128', '#e8955a', 6.5)}
          {box(94, 126, 42, 33, 6, '#e8955a')}
          {dot(115, 139, 4.6, '#4a2b20')}
          {line('M115 141V148', '#4a2b20', 3.6)}
        </>
      ),
    ],
    exit: [
      '#e9a46e',
      '#c98b6b',
      '#9d5f43',
      () => (
        <>
          {fill('M26 170V80A31 31 0 0 1 88 80V170Z', '#4a2b20')}
          {fill('M34 170V81A23 23 0 0 1 80 81V170Z', '#f7cf95')}
          {line('M52 106H126M110 90L126 106L110 122', '#2f5d50', 9)}
          {box(92, 137, 56, 37, 9, '#4a2b20')}
          {box(92, 132, 56, 35, 9, '#f3ecdf')}
          {line(
            'M110 142H102V156H110M102 149H109M124 147C121 144 115 145 116 148C117 151 124 150 124 153C124 157 118 157 115 155M138 148C134 144 129 147 129 151C129 156 134 158 138 154',
            '#4a2b20',
            3
          )}
        </>
      ),
    ],
    helper: [
      '#6f8fae',
      '#5f7f9e',
      '#4c6a88',
      () => (
        <>
          {fill('M40 86L42 114L64 88Z', '#f3ecdf')}
          {box(26, 46, 94, 46, 17, '#f3ecdf')}
          {line('M42 62H84M42 75H76', '#c98b6b', 4)}
          {line('M120 90L133 103', '#4a2b20', 8)}
          {dot(108, 78, 19, '#2f5d50')}
          {dot(108, 78, 13.5, '#f7cf95')}
          {line('M101 78H115', '#c98b6b', 4)}
          {dot(42, 143, 23, '#f7c873')}
          {dot(34, 139, 2.9, '#4a2b20')}
          {dot(50, 139, 2.9, '#4a2b20')}
          {line('M34 149Q42 157 50 149', '#4a2b20', 3)}
          {line('M72 145H90M82 137L90 145L82 153', '#f3ecdf', 4.5)}
          <Sitter x={124} y={174} s={0.76} />
        </>
      ),
    ],
    diagnosis: [
      '#87a08a',
      '#4e7565',
      '#355747',
      () => (
        <>
          {box(34, 50, 80, 112, 9, '#6b3d2c')}
          {box(41, 60, 66, 95, 4, '#f3ecdf')}
          {box(57, 43, 34, 15, 5, '#f7c873')}
          {line('M60 76V88A14 14 0 0 0 88 88V76M74 102V116C74 134 96 134 96 118', '#2f5d50', 4.6)}
          {dot(60, 75, 3.8, '#2f5d50')}
          {dot(88, 75, 3.8, '#2f5d50')}
          {dot(96, 111, 8.5, '#2f5d50')}
          {dot(96, 111, 3.6, '#f7c873')}
          {Cross()}
        </>
      ),
    ],
    emergency: [
      '#24394a',
      '#1b352d',
      '#33495a',
      () => (
        <>
          {fill('M0 131H160V190H0Z', '#33495a')}
          {line('M10 158H30M46 158H66M82 158H98', '#f7cf95', 3.4)}
          {line('M61 44V35M46 49L39 42M76 49L83 42', '#f7c873', 3.6)}
          {box(51, 53, 20, 14, 5, '#e8955a')}
          {box(20, 64, 78, 57, 6, '#f3ecdf')}
          {fill('M96 78H115Q118 78 120 81L132 98Q134 101 134 104V121H96Z', '#f3ecdf')}
          {fill('M104 85H114L124 100H104Z', '#6f8fae')}
          {box(20, 105, 114, 7, 0, '#e8955a')}
          {line('M59 75V97M48 86H70', '#2f5d50', 7)}
          {dot(43, 121, 12, '#4a2b20')}
          {dot(43, 121, 4.6, '#f3ecdf')}
          {dot(112, 121, 12, '#4a2b20')}
          {dot(112, 121, 4.6, '#f3ecdf')}
          {Cross()}
        </>
      ),
    ],
    medicine: [
      '#e9a46e',
      '#c98b6b',
      '#9d5f43',
      () => (
        <>
          {box(42, 68, 62, 96, 10, '#2f5d50')}
          {box(38, 50, 70, 20, 6, '#f3ecdf')}
          {line('M52 56V64M62.5 56V64M73 56V64M83.5 56V64M94 56V64', '#c98b6b', 2.8)}
          {box(42, 88, 62, 50, 0, '#f3ecdf')}
          <g transform="translate(73 105) rotate(-28)">
            {box(-19, -7.5, 38, 15, 7.5, '#b04a2e')}
            {fill('M0 -7.5H11.5A7.5 7.5 0 0 1 11.5 7.5H0Z', '#f7c873')}
          </g>
          {line('M54 128H86', '#c98b6b', 3.4)}
          {dot(28, 163, 10, '#f3ecdf')}
          {line('M23 163H33', '#c98b6b', 2.6)}
          {Cross()}
        </>
      ),
    ],
    selling: [
      '#6f8fae',
      '#5f7f9e',
      '#4c6a88',
      () => (
        <>
          <g transform="rotate(-10 80 110)">
            {fill('M48 82L73 57Q80 51 87 57L112 82V154A8 8 0 0 1 104 162H56A8 8 0 0 1 48 154Z', '#f7c873')}
            {dot(80, 75, 7, '#4a2b20')}
            {line('M80 75C78 54 92 48 96 28', '#f3ecdf', 3.6)}
            {line('M94 100L66 142', '#9d5f43', 5.5)}
            {line('M58 107A8 8 0 1 1 74 107A8 8 0 1 1 58 107M86 135A8 8 0 1 1 102 135A8 8 0 1 1 86 135', '#9d5f43', 5)}
          </g>
          {Cross()}
        </>
      ),
    ],
  } satisfies Record<string, Art>

const PROGRAM = {
  // today's page of the calendar, with the sun on it
  day: ['#24394a', '#35566a', '#1b2c3a', () => <>{box(36, 52, 88, 104, 9, '#f3ecdf')}{fill('M45 52H115A9 9 0 0 1 124 61V78H36V61A9 9 0 0 1 45 52Z', '#b04a2e')}{line('M58 44V60M102 44V60', '#f3ecdf', 6)}{dot(80, 116, 21, '#f7c873')}{line('M80 86V80M80 152V146M50 116H44M116 116H110M59 95L55 91M101 95L105 91M59 137L55 141M101 137L105 141', '#e8955a', 4)}</>],
  // stepping stones across water, one missing, and still a way over
  gap: ['#f0cfa0', '#a9c0ab', '#5f8570', () => <>{dot(112, 62, 17, '#e8955a')}{fill('M0 112C40 100 110 122 160 106V190H0Z', '#6f9fae')}<ellipse cx="112" cy="124" rx="13" ry="5" fill="#f3ecdf" /><ellipse cx="86" cy="136" rx="16" ry="6" fill="none" stroke="#f3ecdf" strokeWidth="2.4" strokeDasharray="4 5" /><ellipse cx="62" cy="151" rx="20" ry="7.500" fill="#f3ecdf" /><ellipse cx="96" cy="170" rx="25" ry="9" fill="#f3ecdf" />{line('M96 160V138', '#2f5d50', 9)}{dot(96, 126, 8, '#4a2b20')}{line('M90 162L92 168M102 162L101 168', '#4a2b20', 4)}</>],
  // the plant and the flame it is fed by
  counts: ['#3f6f60', '#2f5d50', '#1f3f35', () => <>{dot(80, 96, 44, '#4e8a76')}{line('M80 134V78', '#a9c0ab', 5)}{fill('M80 112C60 112 48 100 46 84C66 84 78 94 80 112Z', '#a9c0ab')}{fill('M80 98C98 98 110 86 112 70C94 70 82 80 80 98Z', '#c9d5c0')}{fill('M80 42C92 56 92 70 80 76C68 70 68 56 80 42Z', '#e8955a')}{fill('M80 56C86 63 86 70 80 73C74 70 74 63 80 56Z', '#ffe2ae')}{fill('M52 134H108L101 172H59Z', '#c4603f')}{box(48, 128, 64, 11, 4, '#e08a5a')}</>],
} satisfies Record<string, Art>

export type PrivacyArt = keyof typeof PRIVACY
export type AboutArt = keyof typeof ABOUT

function Window({ a: [sky, far, near, draw] }: { a: Art }) {
  return (
    <span className="pv-art" aria-hidden="true">
      <svg viewBox="0 0 160 190" preserveAspectRatio="xMidYMax slice">
        {fill('M0 0H160V190H0Z', sky)}{fill('M0 134C34 112 66 124 98 129S142 116 160 120V190H0Z', far)}{fill('M0 164C44 152 100 168 160 157V190H0Z', near)}{draw()}
      </svg>
    </span>
  )
}
export const PrivacyWindow = ({ id }: { id: PrivacyArt }) => <Window a={PRIVACY[id] as Art} />
export const ProgramWindow = ({ id }: { id: keyof typeof PROGRAM }) => <Window a={PROGRAM[id] as Art} />
export const AboutWindow = ({ id }: { id: AboutArt }) => <Window a={ABOUT[id] as Art} />

/** The phone everything is kept on, with its lock. */
export function PhoneWindow() {
  return (
    <span className="pv-art" aria-hidden="true">
      <svg viewBox="0 0 160 190" preserveAspectRatio="xMidYMax slice">
        <path d="M0 0H160V190H0Z" fill="#2f5d50" />
        <circle className="cl-glow" cx="80" cy="100" r="66" fill="#f7cf95" opacity=".2" />
        <path d="M0 128C34 104 66 116 98 122S142 108 160 112V190H0Z" fill="#3f6f60" />
        <path d="M0 150C40 134 84 154 160 138V190H0Z" fill="#28503f" />
        <rect x="50" y="52" width="60" height="116" rx="12" fill="#1b352d" />
        <rect x="55" y="60" width="50" height="98" rx="7" fill="#f7cf95" />
        <path d="M63 73H88M63 81H96" stroke="#c98b6b" strokeWidth="3" strokeLinecap="round" />
        <path d="M72 112V105A8 8 0 0 1 88 105V112" stroke="#2f5d50" strokeWidth="4" fill="none" />
        <rect x="66" y="111" width="28" height="22" rx="5" fill="#2f5d50" />
        <circle cx="80" cy="122" r="3" fill="#f7cf95" />
        <path d="M0 170C44 160 100 172 160 164V190H0Z" fill="#1f3f35" />
      </svg>
    </span>
  )
}

/** A few lit homes under the same hills, and someone reading on a phone late at night. */
export function WhoLand() {
  const home = (x: number, y: number, w: number, h: number, wall: string, lit = false) => <g>{box(x, y - h, w, h, 0, wall)}{box(x - 2, y - h - 3, w + 4, 4, 1, wall)}{box(x + w * 0.16, y - h * 0.72, w * 0.27, h * 0.32, 1, lit ? '#f7c873' : '#1b2c3a')}{box(x + w * 0.6, y - h * 0.56, w * 0.24, h * 0.56, 1, '#1b2c3a')}</g>
  const tree = (x: number, y: number, s: number) => at(x, y, s, <>{line('M0 0V-20', '#4a2b20', 4)}{dot(0, -30, 15, '#3f6f60')}{dot(-10, -22, 10, '#3f6f60')}{dot(10, -22, 10, '#3f6f60')}</>)
  return (
    <LandFoot far="#33566a" mid="#2b5145" near="#142a23">
      {home(396, 117, 20, 14, '#5f7f9e')}
      {home(422, 119, 15, 11, '#8a6552')}
      {home(864, 104, 22, 16, '#8a6552', true)}
      {home(892, 102, 17, 12, '#5f7f9e')}
      {tree(250, 150, 1)}
      {home(300, 150, 42, 32, '#8a6552')}
      {home(440, 157, 40, 30, '#5f7f9e')}
      {home(692, 154, 46, 36, '#a8745a', true)}
      {home(746, 150, 34, 26, '#5f7f9e')}
      {tree(806, 146, 0.9)}
      {home(960, 140, 40, 30, '#5f7f9e')}
      <circle cx={606} cy={130} r={56} fill="#f7cf95" opacity={0.26} />
      {line('M594 160L617 164L622 146', '#f3ecdf', 9)}
      <Sitter x={570} y={193} s={1.2} seat="#c98b6b" />
      <g transform="translate(625 131) rotate(8)">
        {box(-10, -16, 20, 32, 4, '#142a23')}
        {box(-7.5, -13.5, 15, 27, 2, '#f7cf95')}
        {line('M-4 -7H4M-4 -1H4M-4 5H1', '#2f5d50', 2)}
      </g>
      {dot(619, 146, 5, '#b97a58')}
    </LandFoot>
  )
}

/** The moon over them, up beside the words. */
export const AboutMoon = () => <svg className="ab-moon" viewBox="0 0 120 90" aria-hidden="true">{fill('M70 14A29.5 29.5 0 1 0 91 62.5A26.9 26.9 0 0 1 70 14Z', '#f3ecdf')}{dot(16, 22, 2, '#f3ecdf')}{dot(104, 24, 2.4, '#f3ecdf')}{dot(12, 64, 1.6, '#f3ecdf')}{dot(112, 76, 1.6, '#f3ecdf')}</svg>
