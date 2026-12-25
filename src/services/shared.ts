/* A phone more than one person uses. In Pakistan more than one in four women who are online are on somebody else's phone,
   so Serene can be told to forget: everything written goes when Quick exit is used, and again each time Serene is opened. */
const FLAG = 'sukoon:shared-phone', HERE = 'sukoon-visit'
const KEEP = new Set([FLAG, 'sukoon-lang', 'sukoon-theme', 'sukoon:prefs'])

export const isShared = () => { try { return localStorage.getItem(FLAG) === '1' } catch { return false } }
export function setShared(on: boolean) {
  try { if (on) { localStorage.setItem(FLAG, '1'); sessionStorage.setItem(HERE, '1') } else localStorage.removeItem(FLAG) } catch { /* storage blocked */ }
}
/** Wipes what was written here. Language, theme and text size stay, because they say nothing about anyone. */
export function forget() {
  try { for (const k of Object.keys(localStorage)) if (k.startsWith('sukoon') && !KEEP.has(k)) localStorage.removeItem(k); sessionStorage.clear() } catch { /* storage blocked */ }
}
/** Runs before anything is drawn. A reload is the same visit; a new tab or a new day is not. */
export function newVisit() {
  try { if (!isShared()) return; if (!sessionStorage.getItem(HERE)) forget(); sessionStorage.setItem(HERE, '1') } catch { /* storage blocked */ }
}
// it has to happen before other files read what is stored
newVisit()
