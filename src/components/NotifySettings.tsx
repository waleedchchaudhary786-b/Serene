import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Bell, Heart, MessageCircle } from 'lucide-react'
import { Row, Toggle } from './SettingRow'
import { applyNotify, support, useNotify, CHECKIN_WORDS, type NotifyPrefs, type Support } from '../services/notify'
import { buzz } from '../native'

const WHY: Partial<Record<Support, string>> = {
  'ios-install': 'On iPhone, add Serene to your Home Screen first, then open it from there and turn these on.',
  preview: 'Notifications work on the live site, not in this preview.',
  'no-server': 'Notifications are not switched on for this copy of Serene yet.',
  unsupported: 'This browser cannot show notifications from websites.',
  denied: 'Notifications are blocked for Serene in this browser’s settings. Allow them there, then come back.',
}
const SAID: Record<'ok' | 'off' | 'denied' | 'unavailable' | 'failed', string> = {
  ok: 'Saved.',
  off: 'All notifications are off.',
  denied: 'Notifications are blocked, so nothing was turned on.',
  unavailable: 'Notifications are not available here right now.',
  failed: 'Could not reach Serene. Try again in a moment.',
}

/** The notification switches in Your space. Everything is off until the person turns it on. */
export function NotifySettings() {
  const n = useNotify()
  const [s, setS] = useState<Support>(support)
  const [busy, setBusy] = useState(false)
  const [said, setSaid] = useState<keyof typeof SAID | null>(null)
  const native = s === 'native'
  const live = s === 'ok' || native

  const change = async (patch: Partial<NotifyPrefs>) => {
    if (busy) return
    const next = { ...n, ...patch }
    buzz('tick')
    setBusy(true); setSaid(null)
    const r = await applyNotify(next)
    setBusy(false); setS(support())
    setSaid(r === 'ok' ? (next.checkin || next.replies || next.helped ? 'ok' : 'off') : r)
    if (r === 'ok') buzz('done')
  }

  return (
    <section aria-labelledby="notify-h" className="mt-6">
      <h3 id="notify-h" className="label mb-1">Notifications</h3>
      <p className="text-[0.88rem] text-muted">Off until you turn them on. They never show what anyone wrote, so they are safe on a lock screen.</p>
      <div className="mt-1">
        <Row icon={<Bell size={18} />} title="Daily check-in" note={`A soft nudge at your time. It only says “${CHECKIN_WORDS}”`}>
          <div className="flex items-center gap-2">
            <AnimatePresence initial={false}>
              {n.checkin && live && (
                <motion.input key="t" type="time" value={n.time} aria-label="Check-in time" disabled={busy}
                  initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 8 }}
                  onChange={(e) => e.target.value && change({ time: e.target.value })}
                  className="rounded-full border border-line bg-surface px-3 py-1.5 font-mono text-[0.9rem]" />
              )}
            </AnimatePresence>
            <Toggle on={n.checkin && live} disabled={!live || busy} onChange={(v) => change({ checkin: v })} label="Daily check-in" />
          </div>
        </Row>
        {!native && (
          <>
            <Row icon={<MessageCircle size={18} />} title="Replies to you" note="When someone answers something you posted in the community.">
              <Toggle on={n.replies && live} disabled={!live || busy} onChange={(v) => change({ replies: v })} label="Replies to you" />
            </Row>
            <Row icon={<Heart size={18} />} title="When you helped someone" note="When someone says your post helped them. At most once a day for each post.">
              <Toggle on={n.helped && live} disabled={!live || busy} onChange={(v) => change({ helped: v })} label="When you helped someone" />
            </Row>
          </>
        )}
      </div>
      {native && <p className="text-[0.86rem] text-muted">Alerts for replies come to the website and the home-screen app first.</p>}
      {!live && WHY[s] && <p className="mt-1 rounded-2xl bg-surface p-3 text-[0.88rem] text-ink" role="note">{WHY[s]}</p>}
      {live && !native && <p className="text-[0.86rem] text-muted">Community alerts wait until morning if they arrive after 11 at night, and come at most once an hour.</p>}
      <AnimatePresence>
        {said && (
          <motion.p key={said} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} role="status"
            className="mt-2 font-mono text-[0.78rem] text-accent">{SAID[said]}</motion.p>
        )}
      </AnimatePresence>
    </section>
  )
}
