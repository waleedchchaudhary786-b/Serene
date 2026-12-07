import { useEffect, useState } from 'react'
import { motion } from 'motion/react'
import { Bell, Download, Trash2, Type, Waves, Vibrate, Check } from 'lucide-react'
import { lastDays, faceFor } from '../services/moodLog'
import { BuddyFace } from './chat/Face'
import { InstallApp } from './InstallApp'
import { Link } from 'react-router-dom'
import { Sheet } from './Sheet'
import { setPrefs, usePrefs, touch, type Prefs } from '../services/prefs'
import { isNative, shareText, buzz } from '../native'
import { supabase } from '../services/supabase'
import { REMINDER, scheduleDaily } from '../services/care'

const REMINDER_ID = 1001

function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} onClick={() => onChange(!on)}
      className={`tap relative inline-flex h-8 w-14 shrink-0 items-center rounded-full border transition-colors duration-500 ${on ? 'border-transparent bg-accent' : 'border-line bg-surface'}`}>
      <motion.span layout transition={{ type: 'spring', stiffness: 500, damping: 34 }}
        className={`absolute size-6 rounded-full shadow ${on ? 'right-1 bg-on-accent' : 'left-1 bg-ink/40'}`} />
    </button>
  )
}

function Row({ icon, title, note, children }: { icon: React.ReactNode; title: string; note?: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-3 border-b hairline py-4 last:border-0">
      <span className="grid size-10 shrink-0 place-items-center rounded-full bg-surface text-accent" aria-hidden="true">{icon}</span>
      <div className="min-w-0 flex-1 basis-[11rem]">
        <p className="font-semibold text-ink">{title}</p>
        {note && <p className="text-[0.86rem] text-muted">{note}</p>}
      </div>
      <div className="ml-auto">{children}</div>
    </div>
  )
}

async function scheduleReminder(r: Prefs['reminder']): Promise<'ok' | 'denied' | 'unavailable'> {
  if (!isNative) return 'unavailable'
  try {
    const { LocalNotifications } = await import('@capacitor/local-notifications')
    await LocalNotifications.cancel({ notifications: [{ id: REMINDER_ID }] }).catch(() => {})
    if (!r.on) return 'ok'
    let p = await LocalNotifications.checkPermissions()
    if (p.display !== 'granted') p = await LocalNotifications.requestPermissions()
    if (p.display !== 'granted') return 'denied'
    const [hour, minute] = r.time.split(':').map(Number)
    // Neutral wording on purpose: lock screens are seen by other people.
    await LocalNotifications.schedule({ notifications: [{ id: REMINDER_ID, title: 'Serene', body: 'A minute for yourself?', schedule: { on: { hour, minute }, allowWhileIdle: true } }] })
    return 'ok'
  } catch { return 'unavailable' }
}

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

export function YourSpace({ open, onClose }: { open: boolean; onClose: () => void }) {
  const p = usePrefs()
  const [note, setNote] = useState('')
  const [erase, setErase] = useState(0)
  useEffect(() => { if (!open) { setErase(0); setNote('') } }, [open])

  const setReminder = async (r: Prefs['reminder']) => {
    setPrefs({ reminder: r })
    const res = await scheduleReminder(r)
    if (res === 'denied') { setPrefs({ reminder: { ...r, on: false } }); setNote('Notifications are switched off for Serene in your phone settings.') }
    else setNote(r.on ? `We'll nudge you daily at ${r.time}. The message just says "A minute for yourself?"` : 'Reminder off.')
  }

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
      Object.keys(localStorage).filter((k) => k.startsWith('sukoon')).forEach((k) => localStorage.removeItem(k))
      sessionStorage.clear()
      await supabase?.auth.signOut().catch(() => {})
      await scheduleReminder({ on: false, time: p.reminder.time })
      await Promise.all([scheduleDaily(REMINDER.worry, null, ''), scheduleDaily(REMINDER.winddown, null, '')])
    } catch { /* ignore */ }
    location.replace(import.meta.env.BASE_URL || '/')
  }

  return (
    <Sheet open={open} onClose={onClose} id="space" label="⚙ Your space" title={<>Make it <span className="ital">yours.</span></>}>
      <p className="text-[0.95rem] text-muted">These settings stay on this device. Nothing here is sent anywhere.</p>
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
        <Row icon={<Waves size={18} />} title="Calmer motion" note="Fewer moving parts, no drifting backgrounds.">
          <Toggle on={p.calm} onChange={(v) => setPrefs({ calm: v })} label="Calmer motion" />
        </Row>
        {(touch || isNative) && (
          <Row icon={<Vibrate size={18} />} title="Gentle vibration" note="A soft tap on buttons, and the breathing rhythm without looking.">
            <Toggle on={p.haptics} onChange={(v) => { setPrefs({ haptics: v }); if (v) setTimeout(() => buzz('in'), 50) }} label="Gentle vibration" />
          </Row>
        )}
        <Row icon={<Bell size={18} />} title="Daily check-in reminder" note={isNative ? 'A quiet nudge once a day.' : 'Available in the Serene app.'}>
          {isNative
            ? <div className="flex items-center gap-2">
                {p.reminder.on && <input type="time" value={p.reminder.time} aria-label="Reminder time" onChange={(e) => setReminder({ on: true, time: e.target.value || '20:30' })}
                  className="rounded-full border border-line bg-surface px-3 py-1.5 font-mono text-[0.9rem]" />}
                <Toggle on={p.reminder.on} onChange={(v) => setReminder({ ...p.reminder, on: v })} label="Daily reminder" />
              </div>
            : <span className="font-mono text-[0.7rem] uppercase tracking-[0.1em] text-muted">App only</span>}
        </Row>
      </div>

      <h3 className="label mt-6 mb-2">Your data</h3>
      <p className="text-[0.92rem] text-muted">Your journal, plans, worries, sleep diary, people, hope box and settings live only on this device. <Link to="/privacy" onClick={onClose} className="text-ink underline">Privacy</Link></p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" onClick={download} className="btn btn-ghost"><Download size={16} />Download a copy</button>
        <motion.button type="button" onClick={wipe} layout className={`btn ${erase ? 'btn-alert' : 'btn-ghost'}`} aria-live="polite">
          {erase ? <><Check size={16} />Tap again to erase everything</> : <><Trash2 size={16} />Erase everything</>}
        </motion.button>
      </div>
      {note && <motion.p initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} className="mt-4 rounded-2xl bg-surface p-3 text-[0.9rem] text-ink" role="status">{note}</motion.p>}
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
            <span className="sr-only">{day.toDateString()}: {entry ? entry.label : 'no answer'}</span>
          </li>
        ))}
      </ol>
    </div>
  )
}
