/* Urdu for the whole site without rewriting every component.
   While Urdu is on, every English text node, and every aria-label, title, placeholder and alt, is swapped for its Urdu
   from the dictionary as soon as it appears or changes. The English is remembered, so switching back restores it exactly.
   Anything inside [data-no-tr] or already marked lang="ur" is left alone (for example, the family message builder). */
let dict: Map<string, string> | null = null
let pats: [RegExp, string][] = []
let obs: MutationObserver | null = null
let titleObs: MutationObserver | null = null
const origText = new WeakMap<Text, string>(), mineText = new WeakMap<Text, string>()
const origAttr = new WeakMap<Element, Record<string, string>>()
const ATTRS = ['aria-label', 'title', 'placeholder', 'alt'] as const
const SKIP = 'script,style,code,pre,textarea,[data-no-tr],:not(html)[lang="ur"],[lang="ur-Latn"],[contenteditable="true"]'
const key = (s: string) => s.replace(/\s+/g, ' ').trim()

export function t(s: string): string | null {
  if (!dict) return null
  const k = key(s)
  if (!k || !/[A-Za-z]/.test(k)) return null
  const hit = dict.get(k)
  if (hit) return hit
  for (const [re, out] of pats) {
    const m = k.match(re)
    if (m) return out.replace(/\{(\d+)\}/g, (_, i) => { const v = m[+i + 1] ?? ''; return dict!.get(key(v)) ?? v })
  }
  return null
}

function text(n: Text) {
  const v = n.nodeValue
  if (!v || mineText.get(n) === v || !/[A-Za-z]/.test(v)) return
  const p = n.parentElement
  if (!p || p.closest(SKIP)) return
  const u = t(v)
  if (!u) return
  origText.set(n, v)
  const nv = (v.match(/^\s*/)?.[0] ?? '') + u + (v.match(/\s*$/)?.[0] ?? '')
  mineText.set(n, nv)
  n.nodeValue = nv
}
function attrs(el: Element) {
  // what someone types in a text box is never touched, but the hint inside an empty one is ours to translate
  if ((el.tagName === 'TEXTAREA' && !el.hasAttribute('data-no-tr') ? el.parentElement : el)?.closest(SKIP)) return
  for (const a of ATTRS) {
    const v = el.getAttribute(a)
    if (!v || !/[A-Za-z]/.test(v)) continue
    const u = t(v)
    if (!u || u === v) continue
    const o = origAttr.get(el) ?? {}
    o[a] = v; origAttr.set(el, o)
    el.setAttribute(a, u)
  }
}
function sweep(root: Node) {
  if (root.nodeType === 3) { text(root as Text); return }
  if (root.nodeType !== 1 && root.nodeType !== 11) return
  if (root.nodeType === 1) attrs(root as Element)
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT)
  for (let n = w.nextNode(); n; n = w.nextNode()) n.nodeType === 3 ? text(n as Text) : attrs(n as Element)
}

let loading: Promise<void> | null = null
async function load() {
  if (dict) return
  loading ??= import('./ur').then((m) => {
    dict = new Map(Object.entries(m.UR).map(([k, v]) => [key(k), v]))
    pats = m.PATTERNS.map(([k, v]) => [new RegExp('^' + key(k).replace(/[.*+?^$()|[\]\\]/g, '\\$&').replace(/\\?\{(\d+)\\?\}/g, '(.+?)') + '$'), v])
    ;(window as unknown as { __serenT: (s: string) => string }).__serenT = (s: string) => t(s) ?? s
  })
  await loading
}

/** The Urdu for a sentence the site knows, even while the site is in English. */
export async function lookup(s: string) { await load(); return t(s) }

let titleEn = ''
export async function start() {
  await load()
  sweep(document.body)
  titleEn = document.title
  document.title = t(document.title) ?? document.title
  obs?.disconnect()
  obs = new MutationObserver((list) => {
    for (const m of list) {
      if (m.type === 'characterData') text(m.target as Text)
      else if (m.type === 'attributes') attrs(m.target as Element)
      else m.addedNodes.forEach(sweep)
    }
  })
  obs.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: [...ATTRS] })
  const head = document.querySelector('title')
  if (head) { titleObs?.disconnect(); titleObs = new MutationObserver(() => { const u = t(document.title); if (u && u !== document.title) document.title = u }); titleObs.observe(head, { childList: true }) }
}

export function stop() {
  obs?.disconnect(); obs = null; titleObs?.disconnect(); titleObs = null
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT)
  for (let n = w.nextNode(); n; n = w.nextNode()) {
    if (n.nodeType === 3) { const tn = n as Text, o = origText.get(tn); if (o !== undefined && mineText.get(tn) === tn.nodeValue) { tn.nodeValue = o; mineText.delete(tn) } }
    else { const el = n as Element, o = origAttr.get(el); if (o) { for (const [a, v] of Object.entries(o)) el.setAttribute(a, v); origAttr.delete(el) } }
  }
  if (titleEn) document.title = titleEn
}

/** Puts a finished piece of page into Urdu once, without watching it. Used when the site is built. */
export async function intoUrdu(root: Element) { await load(); sweep(root) }
