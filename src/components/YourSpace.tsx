import { Ico } from './Ico'
import { useEffect, useState } from 'react'
import { motion } from 'motion/react'
import { Download, Trash2, Type, Users, Vibrate, Check } from 'lucide-react'
import { lastDays, faceFor } from '../services/moodLog'
import { BuddyFace } from './chat/Face'
import { InstallApp } from './InstallApp'
import { Link } from 'react-router-dom'
import { Sheet } from './Sheet'
import { setPrefs, usePrefs, touch } from '../services/prefs'
import { isNative, shareText, buzz } from '../native'
import { supabase } from '../services/supabase'
import { isShared, setShared } from '../services/shared'
import { REMINDER, scheduleDaily } from '../services/care'
import { unsubscribe } from '../services/notify'
import { NotifySettings } from './NotifySettings'
import { Row, Toggle } from './SettingRow'

/** Everything Serene keeps on this device, so people can take it with them or wipe it. */
function myData() {
  const out: Record<string, unknown> = {}
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i)!
      if (!k.startsWith('sukoon')) continue
      const v = localStorage.getItem(k)
      try { out[k.replace(/^sukoon[:-]/, '')] = JSON.parse(v ?? 'null') } catch { out[k] = v }
    }
  } catch { /* storage blocked */ }
  return out
}

const GESTURES = [
  ['Pull down at the top of a page', 'Opens a one-minute reset.'], ['Slide along the bottom bar', 'Moves to the next room, or back one.'],
  ['Hold Kiran', 'A hug, with a slow heartbeat.'], ['Swipe a guide, a tool or a door', 'Goes to the next one.'],
  ['Swipe the black pill', 'Sideways stops the sound or timer. Up folds it away.'], ['Drag a popup or the chat down', 'Puts it away.'],
]

export function YourSpace({ open, onClose }: { open: boolean; onClose: () => void }) {
  const p = usePrefs()
  const [note, setNote] = useState('')
  const [erase, setErase] = useState(0)
  const [shared, setSharedOn] = useState(isShared)
  useEffect(() => { if (!open) { setErase(0); setNote('') } }, [open])

  const download = async () => {
    const json = JSON.stringify({ app: 'Serene', exported: new Date().toISOString(), data: myData() }, null, 2)
    if (isNative) { const r = await shareText('My Serene data', json); setNote(r === 'failed' ? 'Could not open the share sheet.' : 'Saved through your share sheet.'); return }
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([json], { type: 'application/json' }))
    a.download = `serene-my-data-${new Date().toISOString().slice(0, 10)}.json`
    a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000)
    setNote('Downloaded. It contains your journal, safety plan and settings.')
  }

  const wipe = async () => {
    if (erase === 0) { setErase(1); buzz('tick'); return }
    try {
      // notifications first, while the session that saved them still exists
      await unsubscribe()
      Object.keys(localStorage).filter((k) => k.startsWith('sukoon')).forEach((k) => localStorage.removeItem(k))
      sessionStorage.clear()
      await supabase?.auth.signOut().catch(() => {})
      await Promise.all([scheduleDaily(REMINDER.worry, null, ''), scheduleDaily(REMINDER.winddown, null, '')])
    } catch { /* ignore */ }
    location.replace(import.meta.env.BASE_URL || '/')
  }

  return (
    <Sheet open={open} onClose={onClose} id="space" label="⚙ Your space" title={<>Make it <span className="ital">yours.</span></>}>
      <p className="text-[0.95rem] text-muted">These settings stay on this device. Only notifications, if you turn them on, are saved with Serene.</p>
      <MoodWeek />
      <InstallApp />
      <div className="mt-2">
        <Row icon={<Type size={18} />} title="Text size" note="Bigger words, same layout.">
          <div className="flex rounded-full border border-line p-1" role="radiogroup" aria-label="Text size">
            {([1, 1.1, 1.2] as const).map((s, i) => (
              <button key={s} type="button" role="radio" aria-checked={p.text === s} onClick={() => setPrefs({ text: s })} aria-label={['Standard', 'Large', 'Largest'][i]}
                className={`tap relative grid w-11 place-items-center rounded-full font-serif ${p.text === s ? 'text-on-accent' : 'text-ink'}`}>
                {p.text === s && <motion.span layoutId="text-size" className="absolute inset-0 rounded-full bg-accent" />}
                <span className="relative" style={{ fontSize: `${0.85 + i * 0.2}rem` }}>A</span>
              </button>
            ))}
          </div>
        </Row>
        <Row icon={<Ico n="lotus" size={19} />} title="Calmer motion" note="Fewer moving parts, no drifting backgrounds.">
          <Toggle on={p.calm} onChange={(v) => setPrefs({ calm: v })} label="Calmer motion" />
        </Row>
        {(touch || isNative) && (
          <Row icon={<Vibrate size={18} />} title="Gentle vibration" note="A soft tap on buttons, and the breathing rhythm without looking.">
            <Toggle on={p.haptics} onChange={(v) => { setPrefs({ haptics: v }); if (v) setTimeout(() => buzz('in'), 50) }} label="Gentle vibration" />
          </Row>
        )}
        <Row icon={<Users size={18} />} title="This phone is shared" note="Quick exit clears everything you wrote. So does opening Serene again later.">
          <Toggle on={shared} onChange={(v) => { setShared(v); setSharedOn(v); buzz(v ? 'done' : 'tick') }} label="This phone is shared" />
        </Row>
      </div>
      {shared && <p className="mt-3 rounded-2xl bg-surface p-4 text-[0.92rem]">Your journal, plans, people and garden will not be waiting next time. To keep something, download a copy first.</p>}
      {(touch || isNative) && (
        <details className="mt-3 rounded-2xl border border-line bg-surface px-4 py-3">
          <summary className="cursor-pointer font-semibold">Touch gestures</summary>
          <ul className="mt-3 space-y-2.5 text-[0.93rem]">{GESTURES.map(([a, b]) => <li key={a} className="flex flex-col"><span className="font-semibold">{a}</span><span className="text-muted">{b}</span></li>)}</ul>
        </details>
      )}
      <NotifySettings />

      <h3 className="label mt-6 mb-2">Your data</h3>
      <p className="text-[0.92rem] text-muted">Your journal, plans, worries, sleep diary, people, hope box and settings live only on this device. <Link to="/privacy" onClick={onClose} className="text-ink underline">Privacy</Link></p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" onClick={download} className="btn btn-ghost"><Download size={16} />Download a copy</button>
        <motion.button type="button" onClick={wipe} layout className={`btn ${erase ? 'btn-alert' : 'btn-ghost'}`} aria-live="polite">
          {erase ? <><Check size={16} />Tap again to erase everything</> : <><Trash2 size={16} />Erase everything</>}
        </motion.button>
      </div>
      {note && <motion.p initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} className="mt-4 rounded-2xl bg-surface p-3 text-[0.9rem] text-ink" role="status">{note}</motion.p>}

      <Link to="/staff" onClick={onClose} className="mt-6 flex items-center justify-between gap-3 rounded-2xl border border-line p-4 text-ink no-underline transition-colors hover:border-accent">
        <span><span className="block font-semibold">Staff sign in</span><span className="block text-[0.88rem] text-muted">For the people who run and moderate Serene</span></span>
        <span aria-hidden>→</span>
      </Link>
    </Sheet>
  )
}

/** The last seven days of arrival check-ins, as small faces. Only on this device. */
function MoodWeek() {
  const days = lastDays(7)
  const any = days.some((d) => d.entry)
  return (
    <div className="mt-4 rounded-2xl border border-line bg-surface p-4">
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="label">Your week</h3>
        <span className="font-mono text-[0.7rem] text-muted">{any ? `${days.filter((d) => d.entry).length} of 7 days` : 'answer the companion to begin'}</span>
      </div>
      <ol className="mt-3 grid grid-cols-7 gap-1 text-center">
        {days.map(({ day, entry }, i) => (
          <li key={i} className="flex flex-col items-center gap-1" title={entry ? entry.label : 'No answer'}>
            {entry
              ? <BuddyFace size={30} force={faceFor(entry.level)} exact still level={entry.level} />
              : <span className="grid size-[30px] place-items-center"><span className="size-2 rounded-full bg-line" /></span>}
            <span className={`font-mono text-[0.68rem] ${i === 6 ? 'text-accent' : 'text-muted'}`}>{i === 6 ? 'today' : day.toLocaleDateString('en', { weekday: 'narrow' })}</span>
            <span className="sr-only">{day.toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })}: {entry ? entry.label : 'no answer'}</span>
          </li>
        ))}
      </ol>
    </div>
  )
}
