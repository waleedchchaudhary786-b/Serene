/* Runs at the end of `npm run build`. Writes a real page for every address on Serene, in English and in Urdu.

   Without this, every address answers with the same empty page and the same title, and only visitors who run the site's code
   see any words. Search engines, link previews and AI assistants mostly do not, so they saw nothing.

   Each file is the normal index.html plus: its own title and description, its language links, structured data, and the
   page's words as plain HTML inside #root. The site replaces those words with itself the moment it starts.
   Words and titles come from src/data/seo.ts and the pages themselves, so there is nothing to keep in step by hand. */
import { JSDOM } from 'jsdom'
import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { pathToFileURL } from 'node:url'

const DIST = 'dist'
/* ── a pretend browser, so the pages can be drawn here ── */
const page = new JSDOM('<!doctype html><html lang="en"><head></head><body></body></html>', { url: 'https://serenepk.com/', pretendToBeVisual: true })
const w = page.window
w.matchMedia ??= () => ({ matches: false, media: '', onchange: null, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent: () => false })
class Watch { observe() {} unobserve() {} disconnect() {} takeRecords() { return [] } }
w.IntersectionObserver ??= Watch; w.ResizeObserver ??= Watch
for (const k of ['window', 'document', 'navigator', 'location', 'history', 'localStorage', 'sessionStorage', 'matchMedia', 'IntersectionObserver', 'ResizeObserver', 'MutationObserver', 'Node', 'NodeFilter', 'Element', 'HTMLElement', 'SVGElement', 'Event', 'CustomEvent', 'DOMParser', 'getComputedStyle', 'requestAnimationFrame', 'cancelAnimationFrame', 'addEventListener', 'removeEventListener', 'innerWidth', 'innerHeight', 'scrollTo'])
  Object.defineProperty(globalThis, k, { value: k === 'window' ? w : typeof w[k] === 'function' && /^[a-z]/.test(k) ? w[k].bind(w) : w[k], configurable: true, writable: true })

const quietErr = console.error; console.error = (...a) => { if (!/useLayoutEffect|not wrapped in act|Suspense/.test(String(a[0]))) quietErr(...a) }
const { draw, PAGES, SITE, UPDATED, address, ASKED, questionId, intoUrdu, urduFor, pageFor } = await import(pathToFileURL(join(process.cwd(), '.seo/prerender.js')).href)

/* ── from a drawn page to plain words ── */
const KEEP = new Set(['H1', 'H2', 'H3', 'H4', 'P', 'UL', 'OL', 'LI', 'A', 'STRONG', 'EM', 'BLOCKQUOTE', 'SECTION', 'ARTICLE', 'DL', 'DT', 'DD', 'TIME'])
const BLOCK = new Set(['DIV', 'NAV', 'HEADER', 'FIGURE', 'BUTTON', 'LABEL', 'LEGEND', 'FIELDSET', 'FORM', 'DETAILS', 'SUMMARY', 'FIGCAPTION'])
const DROP = 'svg,script,style,template,canvas,video,audio,input,textarea,select,img,[aria-hidden="true"],[role="status"],[role="tablist"],[role="dialog"],[data-no-snap]'
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
function plain(n, lang) {
  if (n.nodeType === 3) return esc(n.nodeValue.replace(/\s+/g, ' '))
  if (n.nodeType !== 1) return ''
  if (/^\s*[●•\d]{1,2}\s*$/.test(n.textContent) && (n.tagName === 'SPAN' || n.parentElement?.closest('section') && n.getAttribute('dir') === 'ltr')) return ' ' // bullets and big chapter numbers
  let inside = [...n.childNodes].map((c) => plain(c, lang)).join('')
  if (!inside.trim()) return inside ? ' ' : ''
  if (n.tagName === 'A') {
    let href = n.getAttribute('href') ?? ''
    if (href.startsWith('#')) return ` ${inside} `
    if (href.startsWith('/') && lang === 'ur' && href !== '/staff') href = href === '/' ? '/ur' : `/ur${href}`
    return ` <a href="${esc(href)}">${inside.trim()}</a> `
  }
  if (KEEP.has(n.tagName)) { const t = n.tagName.toLowerCase(); return ['strong', 'em', 'time'].includes(t) ? `<${t}>${inside}</${t}>` : `<${t}>${inside.trim()}</${t}>\n` }
  // a loose line of text inside a box becomes a paragraph; a box of paragraphs simply opens up
  if (BLOCK.has(n.tagName)) return /<(h\d|p|ul|ol|li|section|article|blockquote|dl)\b/.test(inside) || n.closest('p,h1,h2,h3,h4,li,button') !== n && n.closest('p,h1,h2,h3,h4,li') ? ` ${inside} ` : `<p>${inside.trim()}</p>\n`
  // labels that sit apart on the page (each in its own span, nothing written between them) are kept apart here too
  const apart = n.tagName === 'SPAN' && n.parentElement && n.parentElement.childElementCount > 1 && ![...n.parentElement.childNodes].some((c) => c.nodeType === 3 && c.nodeValue.trim())
  return apart || /\bblock\b/.test(n.getAttribute('class') ?? '') ? ` ${inside} ` : inside
}

/* ── structured data ── */
const NAME = { en: 'Serene', ur: 'پُرسکون' }
const org = { '@type': 'Organization', '@id': `${SITE}/#org`, name: 'Serene', alternateName: ['پُرسکون', 'Serene Pakistan'], url: `${SITE}/`, logo: { '@type': 'ImageObject', url: `${SITE}/icons/icon-512.png` }, areaServed: { '@type': 'Country', name: 'Pakistan' } }
function facts(p, lang, h1) {
  const url = address(p.path, lang), [title, description] = p[lang], g = [org]
  if (p.path === '/') g.push({ '@type': 'WebSite', '@id': `${SITE}/#site`, name: 'Serene', alternateName: 'پُرسکون', url: `${SITE}/`, inLanguage: ['en', 'ur'], publisher: { '@id': `${SITE}/#org` } })
  g.push({
    '@type': p.about ? 'MedicalWebPage' : 'WebPage', '@id': `${url}#page`, url, name: title.split(' · ')[0], headline: h1 || undefined, description, inLanguage: lang, isAccessibleForFree: true, dateModified: UPDATED,
    isPartOf: { '@id': `${SITE}/#site` }, publisher: { '@id': `${SITE}/#org` }, primaryImageOfPage: `${SITE}/og.jpg`,
    ...(p.about ? { about: { '@type': 'MedicalCondition', name: p.about }, audience: { '@type': 'PeopleAudience', geographicArea: { '@type': 'Country', name: 'Pakistan' } } } : {}),
  })
  const parts = p.path.split('/').filter(Boolean)
  if (parts.length) {
    const trail = [['/', NAME[lang]], ...parts.map((_, i) => { const at = '/' + parts.slice(0, i + 1).join('/'), q = pageFor(at); const en = q.crumb; return [at, (en && (lang === 'ur' ? urduFor(en) ?? q.ur[0].split(/[:؟·]/)[0].trim() : en)) || q[lang][0].split(' · ')[0]] })]
    g.push({ '@type': 'BreadcrumbList', itemListElement: trail.map(([at, name], i) => ({ '@type': 'ListItem', position: i + 1, name, item: address(at, lang) })) })
  }
  if (p.article) g.push({ '@type': 'Article', '@id': `${url}#article`, headline: h1 || title.split(' · ')[0], description, inLanguage: lang, datePublished: '2026-12-30', dateModified: UPDATED, image: `${SITE}/og.jpg`, author: { '@id': `${SITE}/#org` }, publisher: { '@id': `${SITE}/#org` }, mainEntityOfPage: { '@id': `${url}#page` } })
  if (p.path === '/questions') g.push({ '@type': 'FAQPage', '@id': `${url}#faq`, inLanguage: lang, mainEntity: ASKED.flatMap((x) => x.items).map((f) => ({ '@type': 'Question', name: say(f.q, lang), url: `${url}#${questionId(f.q)}`, acceptedAnswer: { '@type': 'Answer', text: say(f.a, lang) } })) })
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': g }).replace(/</g, '\\u003c')
}
const say = (s, lang) => (lang === 'ur' ? urduFor(s) ?? s : s)

/* ── write the files ── */
const shell = readFileSync(join(DIST, 'index.html'), 'utf8').replace(/(href|src|content)="(manifest\.webmanifest|favicon\.svg|icons\/[^"]+)"/g, '$1="/$2"')
const LOOK = '<style>.js #words{display:none}#words{max-width:44rem;margin:0 auto;padding:1.5rem;font:1.05rem/1.7 system-ui,sans-serif;color:#1d2320}#words a{color:#1f4f43}[lang=ur] #words{font-family:"Noto Nastaliq Urdu",serif;line-height:2.3}</style>'
function write(file, html) { const f = join(DIST, file); mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, html) }
function build(p, lang, words, h1) {
  const [title, text] = p[lang], url = address(p.path, lang)
  const set = (html, re, to) => { if (!re.test(html)) throw new Error(`index.html changed: ${re}`); return html.replace(re, () => to) }
  let h = shell
  h = set(h, /<html lang="en"/, `<html lang="${lang}"${lang === 'ur' ? ' dir="rtl"' : ''}`)
  h = set(h, /<title>[^<]*<\/title>/, `<title>${esc(title)}</title>`)
  h = set(h, /<meta name="description"[^>]*>/, `<meta name="description" content="${esc(text)}" />`)
  h = set(h, /<meta property="og:title"[^>]*>/, `<meta property="og:title" content="${esc(title)}" />`)
  h = set(h, /<meta property="og:description"[^>]*>/, `<meta property="og:description" content="${esc(text)}" />`)
  h = set(h, /<meta property="og:url"[^>]*>/, `<meta property="og:url" content="${url}" />`)
  if (lang === 'ur') { h = set(h, /<meta property="og:locale" [^>]*>/, '<meta property="og:locale" content="ur_PK" />'); h = set(h, /<meta property="og:locale:alternate"[^>]*>/, '<meta property="og:locale:alternate" content="en_PK" />') }
  const head = p.hide ? '<meta name="robots" content="noindex" />' : [
    '<meta name="robots" content="index, follow, max-image-preview:large" />', `<link rel="canonical" href="${url}" />`,
    `<link rel="alternate" hreflang="en" href="${address(p.path, 'en')}" />`, `<link rel="alternate" hreflang="ur" href="${address(p.path, 'ur')}" />`, `<link rel="alternate" hreflang="x-default" href="${address(p.path, 'en')}" />`,
    `<script type="application/ld+json">${facts(p, lang, h1)}</script>`].join('\n    ')
  h = set(h, /<!--seo-->/, head + '\n    ' + LOOK)
  return set(h, /<div id="root"><\/div>/, `<div id="root">${words ? `<div id="words">\n${words}</div>` : ''}</div>`)
}

const open = PAGES.filter((p) => !p.hide), report = []
for (const p of PAGES) {
  const at = p.path === '/' ? '' : p.path.slice(1) + '/'
  let drawn = p.hide ? '' : await draw(p.path)
  for (const lang of ['en', 'ur']) {
    // articles carry their own Urdu, so the page is drawn again in Urdu instead of being translated
    if (lang === 'ur' && p.path.startsWith('/articles')) { w.localStorage.setItem('sukoon-lang', 'ur'); drawn = await draw(p.path); w.localStorage.removeItem('sukoon-lang') }
    if (p.path === '/staff' && lang === 'ur') continue
    let words = '', h1 = ''
    if (drawn) {
      const box = w.document.createElement('div'); box.innerHTML = drawn
      const main = box.querySelector('main'); if (!main || !main.querySelector('h1')) throw new Error(`${p.path} drew no heading`)
      main.querySelectorAll(DROP).forEach((e) => e.remove())
      w.document.body.replaceChildren(main)
      // headings are split into single words for their animation; put each back together before translating it
      main.querySelectorAll('h1,h2,h3').forEach((h) => { if (!h.querySelector('span span')) return
        const whole = h.textContent.replace(/\s+/g, ' ').trim()
        if (lang === 'en' || urduFor(whole)) h.textContent = whole
        else for (const c of h.children) if (c.querySelector('span')) { const part = c.textContent.replace(/\s+/g, ' ').trim(); c.textContent = (urduFor(`‹${part}›`)?.replace(/[‹›]/g, '') ?? part) + ' ' } })
      if (lang === 'ur') await intoUrdu(main)
      h1 = main.querySelector('h1').textContent.replace(/\s+/g, ' ').trim()
      // the way to every other page, in the same language
      const nav = open.filter((q) => q.path !== p.path).map((q) => `<li><a href="${address(q.path, lang).slice(SITE.length) || '/'}">${esc(q[lang][0].replace(/ · [^·]*$/, ''))}</a></li>`).join('')
      const other = lang === 'ur' ? `<a href="${p.path}" hreflang="en" lang="en">Read this page in English</a>` : `<a href="${address(p.path, 'ur').slice(SITE.length)}" hreflang="ur" lang="ur">یہ صفحہ اردو میں پڑھیں</a>`
      words = plain(main, lang).replace(/[ \t]+/g, ' ').replace(/ ?\n ?/g, '\n').replace(/\n+/g, '\n').trim().replace(/^<p>|<\/p>$/g, (m) => m) + `\n<p>${other}</p>\n<nav><ul>${nav}</ul></nav>\n`
      const text = words.replace(/<nav>.*$/s, '').replace(/<[^>]+>/g, ' ')
      report.push([p.path, lang, text.split(/\s+/).length, lang === 'ur' ? Math.round(100 * (text.match(/[A-Za-z]/g)?.length ?? 0) / text.length) : 0, h1])
    }
    write(`${lang === 'ur' ? 'ur/' : ''}${at}index.html`, build(p, lang, words, h1))
  }
}
/* an address that does not exist now says so (404), and still shows the site's own "not found" page */
write('404.html', build(pageFor('/no-such-page'), 'en', '', ''))

const links = (p) => `<xhtml:link rel="alternate" hreflang="en" href="${address(p.path, 'en')}"/><xhtml:link rel="alternate" hreflang="ur" href="${address(p.path, 'ur')}"/><xhtml:link rel="alternate" hreflang="x-default" href="${address(p.path, 'en')}"/>`
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${open.flatMap((p) => ['en', 'ur'].map((l) => `  <url><loc>${address(p.path, l)}</loc><lastmod>${UPDATED}</lastmod>${links(p)}</url>`)).join('\n')}\n</urlset>\n`)
if (process.env.SEO_REPORT) for (const r of report) console.log(r.join(' | '))
console.log(`search pages: ${report.length} written, ${open.length * 2} addresses in the sitemap`)
if (!existsSync(join(DIST, 'icons/icon-512.png'))) console.log('note: icons/icon-512.png is missing; structured data names it as the logo')
process.exit(0)
