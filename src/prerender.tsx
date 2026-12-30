/* Used only while the site is being built (tools/seo/prerender.mjs): draws one page to HTML, so its words can be written
   into the page's own file. It never reaches a visitor's phone. */
import { prerenderToNodeStream } from 'react-dom/static'
import { StaticRouter } from 'react-router-dom'
import App from './App'
import { ThemeProvider } from './theme/ThemeProvider'
import { LangProvider } from './i18n/lang'

export { PAGES, SITE, UPDATED, address, pageFor } from './data/seo'
export { ASKED, questionId } from './data/faq'
export { intoUrdu } from './i18n/translate'
export { t as urduFor } from './i18n/translate'

export async function draw(path: string): Promise<string> {
  const problems: unknown[] = []
  const { prelude } = await prerenderToNodeStream(<StaticRouter location={path}><ThemeProvider><LangProvider><App /></LangProvider></ThemeProvider></StaticRouter>, { progressiveChunkSize: 1e9, onError: (e) => { problems.push(e) } })
  if (problems.length) throw problems[0]
  let html = ''
  for await (const part of prelude as unknown as AsyncIterable<Uint8Array | string>) html += typeof part === 'string' ? part : new TextDecoder().decode(part)
  return html
}
