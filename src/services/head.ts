/* Keeps the tab title, the search description, the share preview and the language links in step with the page being read.
   The words live in data/seo.ts and arrive as their own small file, after the page itself. */
const WEB = import.meta.env.VITE_ROUTER !== 'memory'

function put(sel: string, make: () => HTMLElement, attr: string, value: string) {
  let el = document.head.querySelector<HTMLElement>(sel)
  if (!el) { el = make(); document.head.append(el) }
  if (el.getAttribute(attr) !== value) el.setAttribute(attr, value)
}
const tag = (name: string, attrs: Record<string, string>) => () => { const e = document.createElement(name); Object.entries(attrs).forEach(([k, v]) => e.setAttribute(k, v)); return e }

let turn = 0
export async function applyHead(path: string, lang: 'en' | 'ur') {
  const mine = ++turn
  const { pageFor, address } = await import('../data/seo')
  if (mine !== turn) return
  const p = pageFor(path), [title, text] = p[lang]
  document.title = title
  if (!WEB) return
  const url = address(p.path || path, lang)
  put('meta[name="description"]', tag('meta', { name: 'description' }), 'content', text)
  put('meta[name="robots"]', tag('meta', { name: 'robots' }), 'content', p.hide ? 'noindex' : 'index, follow, max-image-preview:large')
  put('link[rel="canonical"]', tag('link', { rel: 'canonical' }), 'href', url)
  for (const [code, l] of [['en', 'en'], ['ur', 'ur'], ['x-default', 'en']] as const) put(`link[hreflang="${code}"]`, tag('link', { rel: 'alternate', hreflang: code }), 'href', address(p.path || path, l))
  for (const [k, v] of [['og:title', title], ['og:description', text], ['og:url', url], ['og:locale', lang === 'ur' ? 'ur_PK' : 'en_PK']] as const) put(`meta[property="${k}"]`, tag('meta', { property: k }), 'content', v)
}
