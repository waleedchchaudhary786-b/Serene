import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Download, Send } from 'lucide-react'
import { useLang } from '../../i18n/lang'
import { EXHALE } from '../../utils/motion'
import { useSwipe } from '../../utils/swipe'
import { buzz } from '../../native'
import { practise } from '../../services/practice'

/* Forward something kinder: family groups here live on forwarded pictures. These are made on the phone, in the site's own
   drawings, in Urdu or English, with nothing to download first and no name on them but Serene's. */
type Line = { en: string; ur: string }
const KINDS: { k: string; t: string; lines: Line[] }[] = [
  { k: 'morning', t: 'Good morning', lines: [
    { en: 'Good morning. You don’t have to win today. You only have to be here for it.', ur: 'صبح بخیر۔ آج جیتنا ضروری نہیں۔ بس آج کے دن میں موجود رہنا کافی ہے۔' },
    { en: 'Good morning. Drink some water, open the curtains, and go gently.', ur: 'صبح بخیر۔ پانی پئیں، پردے کھولیں، اور آہستہ چلیں۔' },
    { en: 'Good morning to the one who takes care of everyone. Who takes care of you?', ur: 'صبح بخیر اُسے جو سب کا خیال رکھتا ہے۔ آپ کا خیال کون رکھتا ہے؟' } ] },
  { k: 'you', t: 'Thinking of you', lines: [
    { en: 'You don’t have to reply. I only wanted you to know I’m here.', ur: 'جواب دینا ضروری نہیں۔ بس یہ بتانا تھا کہ میں یہاں ہوں۔' },
    { en: 'If today is heavy, call me. We can talk about nothing at all.', ur: 'اگر آج دل بھاری ہے تو مجھے کال کریں۔ ہم بے مقصد باتیں بھی کر سکتے ہیں۔' },
    { en: 'You are not a burden. You are the reason I keep my phone on.', ur: 'آپ بوجھ نہیں ہیں۔ آپ ہی کے لیے میرا فون آن رہتا ہے۔' } ] },
  { k: 'exam', t: 'Exams and results', lines: [
    { en: 'A result is one page. You are the whole book.', ur: 'نتیجہ صرف ایک صفحہ ہے۔ آپ پوری کتاب ہیں۔' },
    { en: 'Beta, come and eat. The syllabus will wait ten minutes.', ur: 'بیٹا، آؤ کھانا کھا لو۔ نصاب دس منٹ انتظار کر لے گا۔' },
    { en: 'We are proud of you today, before any result comes.', ur: 'ہمیں آج ہی آپ پر فخر ہے، نتیجہ آنے سے پہلے۔' } ] },
  { k: 'truth', t: 'A small truth', lines: [
    { en: 'Depression is an illness, not weak faith. A doctor and a dua can go together.', ur: 'ڈپریشن ایک بیماری ہے، ایمان کی کمزوری نہیں۔ ڈاکٹر اور دعا ساتھ ساتھ چل سکتے ہیں۔' },
    { en: 'Asking someone about dark thoughts does not put them there. It opens a door.', ur: 'کسی سے تاریک خیالات کے بارے میں پوچھنے سے وہ پیدا نہیں ہوتے۔ ایک دروازہ کھلتا ہے۔' },
    { en: 'Log kya kahenge? Let them say you asked for help, and got better.', ur: 'لوگ کیا کہیں گے؟ کہنے دیں کہ آپ نے مدد مانگی، اور بہتر ہو گئے۔' } ] },
]
const LOOKS = [
  { n: 'Dawn', sky: ['#f6d3a8', '#efb98c'], sun: '#fbe9c6', hills: ['#8fae9c', '#4e7565', '#2f5d50'], ink: '#1d2320' },
  { n: 'Brick', sky: ['#b9522f', '#8f3a22'], sun: '#f7cf95', hills: ['#7d3220', '#682817', '#51200f'], ink: '#fff3e6' },
  { n: 'Night', sky: ['#1d2b45', '#33466b'], sun: '#f3ead2', hills: ['#27385a', '#1c2a47', '#131e36'], ink: '#f3ecdf' },
  { n: 'Sage', sky: ['#d9e0d2', '#c2cfc0'], sun: '#f6c792', hills: ['#a3b8a5', '#7f9c8a', '#567a69'], ink: '#1d2320' },
] as const
const W = 1080, H = 1080

async function paint(c: HTMLCanvasElement, text: string, urdu: boolean, look: number) {
  const g = c.getContext('2d'); if (!g) return
  const L = LOOKS[look], night = L.n === 'Night'
  try { await Promise.all(urdu ? [document.fonts.load('60px "Noto Nastaliq Urdu"', 'صبح')] : [document.fonts.load('60px "Fraunces Variable"')]) } catch { /* the next best font is used */ }
  const sky = g.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, L.sky[0]); sky.addColorStop(1, L.sky[1]); g.fillStyle = sky; g.fillRect(0, 0, W, H)
  if (night) { g.fillStyle = '#f3ead2'; for (let i = 0; i < 40; i++) { g.globalAlpha = 0.25 + ((i * 13) % 10) / 16; g.beginPath(); g.arc(((Math.sin(i * 12.9898) * 43758.5) % 1 + 1) % 1 * W, 40 + ((Math.sin(i * 78.233) * 12543.1) % 1 + 1) % 1 * 620, i % 4 ? 2.2 : 3.6, 0, 7); g.fill() } g.globalAlpha = 1 }
  const sx = 820, sy = 742; for (const [r, a] of [[190, 0.16], [142, 0.22], [92, 1]]) { g.globalAlpha = a; g.fillStyle = L.sun; g.beginPath(); g.arc(sx, sy, r, 0, 7); g.fill() } g.globalAlpha = 1
  const hill = (d: string, f: string) => { g.fillStyle = f; g.fill(new Path2D(d)) }
  hill(`M0 800C200 700 420 760 620 800S940 730 1080 770V1080H0Z`, L.hills[0]); hill(`M0 880C220 810 440 880 660 870S960 820 1080 860V1080H0Z`, L.hills[1])
  // a small house with its light on, and the path to it
  g.fillStyle = night ? '#0e172b' : L.hills[2]; g.fill(new Path2D('M214 872V812L262 770L310 812V872Z')); g.fillStyle = '#f7c873'; g.fillRect(250, 824, 24, 30)
  hill(`M0 960C240 900 520 970 760 940S1000 930 1080 944V1080H0Z`, L.hills[2])
  // the words
  g.fillStyle = L.ink; g.textBaseline = 'alphabetic'; g.direction = urdu ? 'rtl' : 'ltr'; g.textAlign = urdu ? 'right' : 'left'
  let size = urdu ? 70 : 92, rows: string[] = []
  for (; size > 34; size -= 3) {
    g.font = urdu ? `${size}px "Noto Nastaliq Urdu", serif` : `400 ${size}px "Fraunces Variable", Georgia, serif`; rows = []; let row = ''
    for (const w of text.split(' ')) { const next = row ? row + ' ' + w : w; if (g.measureText(next).width > W - 180 && row) { rows.push(row); row = w } else row = next }
    rows.push(row); if (rows.length * size * (urdu ? 2.05 : 1.18) < 480) break
  }
  const lh = size * (urdu ? 2.05 : 1.18), top = 110 + size * (urdu ? 1.15 : 0.9); rows.forEach((r, i) => g.fillText(r, urdu ? W - 90 : 90, top + i * lh))
  g.globalAlpha = 0.85; g.direction = 'ltr'; g.textAlign = 'left'; g.fillStyle = night || L.n === 'Brick' ? L.ink : '#f3ecdf'; g.font = '400 34px "Fraunces Variable", Georgia, serif'; g.fillText('Serene', 90, 1030); g.globalAlpha = 1
}

export function KindForward() {
  const { lang } = useLang()
  const [kind, setKind] = useState(0), [i, setI] = useState(0), [look, setLook] = useState(0), [ur, setUr] = useState(lang === 'ur'), [note, setNote] = useState('')
  const cv = useRef<HTMLCanvasElement>(null)
  const line = KINDS[kind].lines[i], text = ur ? line.ur : line.en
  useEffect(() => { if (cv.current) paint(cv.current, text, ur, look) }, [text, ur, look])
  const step = (d: number) => { setI((x) => (x + d + 3) % 3); buzz('snap') }
  const swipe = useSwipe(() => step(1), () => step(-1))
  const file = () => new Promise<File | null>((done) => cv.current?.toBlob((b) => done(b && new File([b], 'serene-card.png', { type: 'image/png' })), 'image/png'))
  const save = (f: File) => { const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000) }
  const send = async () => {
    const f = await file(); if (!f) return
    practise('tool'); buzz('done')
    try { if (navigator.canShare?.({ files: [f] })) { await navigator.share({ files: [f], text }); setNote(''); return } } catch (e) { if ((e as Error).name === 'AbortError') return }
    save(f); setNote('Saved as a picture. You can now add it in WhatsApp.')
  }
  const chip = (on: boolean) => `tap rounded-full border px-4 text-[0.95rem] transition-colors duration-300 ${on ? 'border-accent bg-accent text-on-accent' : 'border-line bg-surface hover:border-accent'}`
  return (
    <section id="forward" aria-labelledby="fwd-h" className="card grid scroll-mt-28 items-center gap-7 overflow-hidden p-5 sm:p-8 lg:grid-cols-[1fr_minmax(0,26rem)] lg:gap-12">
      <div>
        <h2 id="fwd-h" className="text-[2rem] leading-tight sm:text-[2.6rem]">Forward something <span className="ital text-accent">kinder</span></h2>
        <p className="mt-2 max-w-[48ch] text-muted">The family group will get a picture this morning anyway. Let it be this one. It is made on your phone, in Urdu or English.</p>
        <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label="What to say">{KINDS.map((x, n) => <button key={x.k} type="button" aria-pressed={kind === n} onClick={() => { setKind(n); setI(0); buzz('tick') }} className={chip(kind === n)}>{x.t}</button>)}</div>
        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-3">
          <div className="flex gap-2" role="group" aria-label="Language of the card">{([['English', false], ['اردو', true]] as const).map(([t, v]) => <button key={t} type="button" aria-pressed={ur === v} data-no-tr onClick={() => { setUr(v); buzz('tick') }} className={`${chip(ur === v)} ${v ? 'font-urdu' : ''}`}>{t}</button>)}</div>
          <div className="flex gap-2.5" role="group" aria-label="Colour of the card">{LOOKS.map((l, n) => <button key={l.n} type="button" aria-label={l.n} aria-pressed={look === n} onClick={() => { setLook(n); buzz('tick') }} className={`relative size-11 overflow-hidden rounded-full border-2 transition-transform duration-300 ${look === n ? 'scale-110 border-accent' : 'border-line'}`} style={{ background: `linear-gradient(${l.sky[0]} 58%, ${l.hills[1]} 58%)` }}><span className="absolute top-[38%] left-1/2 size-3 -translate-x-1/2 rounded-full" style={{ background: l.sun }} /></button>)}</div>
        </div>
        <div className="mt-6 flex flex-wrap gap-2">
          <button type="button" onClick={send} className="btn btn-accent"><Send size={16} />Share this card</button>
          <button type="button" onClick={async () => { const f = await file(); if (f) { save(f); buzz('done') } }} className="btn btn-ghost"><Download size={16} />Save the picture</button>
          <button type="button" onClick={() => step(1)} className="btn btn-ghost">Another line</button>
        </div>
        <AnimatePresence>{note && <motion.p role="status" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="mt-3 text-[0.95rem] text-muted">{note}</motion.p>}</AnimatePresence>
      </div>
      <motion.div {...swipe} key={`${kind}-${i}`} initial={{ opacity: 0, rotate: 3, y: 18 }} animate={{ opacity: 1, rotate: -1.2, y: 0 }} transition={{ duration: 0.7, ease: EXHALE }} className="mx-auto w-full max-w-[26rem] touch-pan-y max-lg:-order-1">
        <canvas ref={cv} width={W} height={H} role="img" aria-label={text} className="block w-full rounded-[1.5rem] shadow-[0_26px_50px_-28px_rgba(20,25,22,.6)]" />
      </motion.div>
    </section>
  )
}
