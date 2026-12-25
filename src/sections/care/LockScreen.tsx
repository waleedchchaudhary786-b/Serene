import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Download, Send } from 'lucide-react'
import { useLang } from '../../i18n/lang'
import { EXHALE } from '../../utils/motion'
import { buzz } from '../../native'
import { practise } from '../../services/practice'
import { usePeople } from '../../services/care'

/* A lantern for the lock screen: the numbers that answer at any hour, painted into a quiet landscape. It needs no signal,
   no battery-hungry app and nothing to open. The discreet one is only a view with three numbers in it, for a phone other
   people pick up. Made on the phone; nothing is sent. */
const W = 1080, H = 2340
const LOOKS = [
  { n: 'Night', sky: ['#14203a', '#33466b', '#6b6f8f'], orb: '#f3ead2', hills: ['#2c3c60', '#1f2c4a', '#131d33'], ink: '#f3ecdf' },
  { n: 'Dawn', sky: ['#e9a572', '#f3c08d', '#fae0b4'], orb: '#fff3d6', hills: ['#8fae9c', '#4e7565', '#2a5347'], ink: '#2a1f1c' },
  { n: 'Forest', sky: ['#1f3a33', '#35604f', '#7d9c86'], orb: '#f7d9a0', hills: ['#2c5448', '#1f4238', '#142e27'], ink: '#f3ecdf' },
] as const
// these say they are open day and night
const NUMS: [string, string, string][] = [['1122', 'Rescue', 'ریسکیو'], ['1123', 'Tele-Tabeeb', 'ٹیلی طبیب'], ['0311-7786264', 'Umang', 'امنگ']]
const KIND = { en: 'You don’t have to get through tonight alone.', ur: 'آج کی رات اکیلے نہیں گزارنی۔' }

async function paint(c: HTMLCanvasElement, o: { look: number; words: string; quiet: boolean; ur: boolean; friend?: { name: string; phone: string } }) {
  const g = c.getContext('2d'); if (!g) return
  const L = LOOKS[o.look], night = o.look !== 1, face = o.ur ? '"Noto Nastaliq Urdu", serif' : '"Fraunces Variable", Georgia, serif'
  try { await Promise.all([document.fonts.load('60px "Fraunces Variable"'), document.fonts.load('60px "Plus Jakarta Sans Variable"'), o.ur ? document.fonts.load('60px "Noto Nastaliq Urdu"', 'رات') : null]) } catch { /* the next best font is used */ }
  const sky = g.createLinearGradient(0, 0, 0, H * 0.8); L.sky.forEach((s, i) => sky.addColorStop(i / 2, s)); g.fillStyle = sky; g.fillRect(0, 0, W, H)
  const rnd = (i: number, k: number) => ((Math.sin(i * k) * 43758.5) % 1 + 1) % 1
  if (night) { g.fillStyle = '#f3ead2'; for (let i = 0; i < 70; i++) { g.globalAlpha = 0.2 + rnd(i, 7.1) * 0.6; g.beginPath(); g.arc(rnd(i, 12.9898) * W, rnd(i, 78.233) * H * 0.55, 1.5 + rnd(i, 3.3) * 2.4, 0, 7); g.fill() } g.globalAlpha = 1 }
  for (const [r, a] of [[330, 0.12], [240, 0.18], [150, 1]] as const) { g.globalAlpha = a; g.fillStyle = L.orb; g.beginPath(); g.arc(760, 1500, r, 0, 7); g.fill() } g.globalAlpha = 1
  const hill = (d: string, f: string) => { g.fillStyle = f; g.fill(new Path2D(d)) }
  hill('M0 1600C220 1470 430 1540 640 1600S950 1500 1080 1560V2340H0Z', L.hills[0]); hill('M0 1760C240 1660 470 1770 700 1740S980 1670 1080 1730V2340H0Z', L.hills[1])
  // one house with its light on, and the way to it
  g.fillStyle = '#f7c873'; g.globalAlpha = 0.16; g.beginPath(); g.arc(264, 1712, 120, 0, 7); g.fill(); g.globalAlpha = 1; g.fillStyle = L.hills[2]; g.fill(new Path2D('M196 1790V1684L264 1626L332 1684V1790Z')); g.fillStyle = '#f7c873'; g.fillRect(244, 1700, 40, 50)
  hill('M0 1880C260 1800 560 1910 800 1866S1010 1850 1080 1872V2340H0Z', L.hills[2])
  // words sit under the clock and above the buttons most phones draw
  let y = 900
  if (!o.quiet && o.words) {
    g.fillStyle = L.ink; g.direction = o.ur ? 'rtl' : 'ltr'; g.textAlign = 'center'; let size = o.ur ? 66 : 82, rows: string[] = []
    for (; size > 40; size -= 3) { g.font = `400 ${size}px ${face}`; rows = []; let row = ''; for (const w of o.words.split(' ')) { const n = row ? `${row} ${w}` : w; if (g.measureText(n).width > W - 200 && row) { rows.push(row); row = w } else row = n } rows.push(row); if (rows.length <= 4) break }
    const lh = size * (o.ur ? 2.1 : 1.2); rows.forEach((r, i) => g.fillText(r, W / 2, y + i * lh)); y += rows.length * lh
  }
  g.fillStyle = '#f3ecdf'; g.textAlign = 'center'
  const list = o.quiet ? NUMS.map(([n]) => [n, '']) : NUMS.map(([n, en, ur]) => [n, o.ur ? ur : en])
  if (o.friend) list.unshift([o.friend.phone, o.quiet ? '' : o.friend.name])
  const base = 1950, gap = o.quiet ? 66 : 74
  list.forEach(([n, t], i) => {
    const yy = base + i * gap; g.globalAlpha = o.quiet ? 0.78 : 1; g.direction = 'ltr'
    if (o.quiet) { g.font = '500 38px "Plus Jakarta Sans Variable", sans-serif'; g.fillText(n, W / 2, yy); return }
    g.textAlign = 'right'; g.font = '700 46px "Plus Jakarta Sans Variable", sans-serif'; g.fillText(n, W / 2 + 20, yy)
    g.textAlign = 'left'; g.font = o.ur && !/[A-Za-z]/.test(t) ? '400 34px "Noto Nastaliq Urdu", serif' : '500 40px "Plus Jakarta Sans Variable", sans-serif'; g.globalAlpha = 0.85; g.fillText(t, W / 2 + 52, yy)
  }); g.globalAlpha = 1
}

export function LockScreen() {
  const { lang } = useLang(), people = usePeople()
  const [look, setLook] = useState(0), [quiet, setQuiet] = useState(false), [mine, setMine] = useState(''), [who, setWho] = useState(false), [note, setNote] = useState('')
  const cv = useRef<HTMLCanvasElement>(null), ur = lang === 'ur', words = mine.trim() || KIND[ur ? 'ur' : 'en'], friend = who ? people[0] : undefined
  useEffect(() => { const t = setTimeout(() => { if (cv.current) void paint(cv.current, { look, words, quiet, ur: ur || /[\u0600-\u06ff]/.test(words), friend }) }, 60); return () => clearTimeout(t) }, [look, words, quiet, ur, friend])
  const file = () => new Promise<File | null>((done) => cv.current?.toBlob((b) => done(b && new File([b], quiet ? 'landscape.png' : 'serene-lock-screen.png', { type: 'image/png' })), 'image/png'))
  const save = async () => {
    const f = await file(); if (!f) return
    const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000)
    practise('tool'); buzz('done'); setNote('Saved. Open it in your photos and choose “Set as wallpaper”.')
  }
  const share = async () => { const f = await file(); if (!f) return; try { if (navigator.canShare?.({ files: [f] })) { await navigator.share({ files: [f] }); buzz('done'); return } } catch (e) { if ((e as Error).name === 'AbortError') return } void save() }
  return (
    <section className="lk" aria-labelledby="lock-h">
      <div className="lk-phone" aria-hidden="true">
        <canvas ref={cv} width={W} height={H} />
        <span className="lk-time" data-ink={look === 1 || undefined} data-no-tr>9:41</span>
      </div>
      <div className="lk-in">
        <h2 id="lock-h">A light for your lock screen</h2>
        <p className="lk-p">The numbers that answer day and night, in a picture. They are there with no signal, no data and nothing to open.</p>
        <div className="lk-kind" role="group" aria-label="What it shows">
          <button type="button" aria-pressed={!quiet} onClick={() => { setQuiet(false); buzz('tick') }}><b>With words</b><span>A kind line and who each number is</span></button>
          <button type="button" aria-pressed={quiet} onClick={() => { setQuiet(true); buzz('tick') }}><b>Discreet</b><span>Only a view, with small numbers in it</span></button>
        </div>
        <AnimatePresence initial={false}>{!quiet && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.4, ease: EXHALE }} className="-mx-1 overflow-hidden px-1">
            <label className="lk-line"><span>Your own line, if you like</span><input value={mine} onChange={(e) => setMine(e.target.value.slice(0, 90))} placeholder="Ammi is waiting for my call." /></label>
          </motion.div>
        )}</AnimatePresence>
        <div className="lk-row">
          <div className="flex gap-2" role="group" aria-label="Colour of the picture">{LOOKS.map((l, n) => <button key={l.n} type="button" aria-label={l.n} aria-pressed={look === n} onClick={() => { setLook(n); buzz('tick') }} className="lk-dot" style={{ background: `linear-gradient(${l.sky[0]} 0 58%, ${l.hills[1]} 58%)` }} />)}</div>
          {people[0] && <button type="button" aria-pressed={who} onClick={() => { setWho((w) => !w); buzz('tick') }} className="lk-who">{`Add ${people[0].name}`}</button>}
        </div>
        <div className="mt-5 flex flex-wrap gap-2"><button type="button" onClick={save} className="btn btn-accent"><Download size={16} />Save the picture</button><button type="button" onClick={share} className="btn btn-ghost"><Send size={16} />Share</button></div>
        {note && <p role="status" className="mt-3 text-muted">{note}</p>}
      </div>
    </section>
  )
}
