// Collect every user-facing English string in src: JSX text, JSX attribute strings, and prose-like string literals.
const { parse } = require('@babel/parser')
const traverse = require('@babel/traverse').default
const fs = require('fs'), path = require('path')
const root = require('path').join(__dirname, '../../src')
const files = []
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).forEach((e) => { const p = path.join(d, e.name); if (e.isDirectory()) { if (e.name !== 'i18n') walk(p) } else if (/\.(tsx|ts)$/.test(e.name) && !e.name.endsWith('.d.ts')) files.push(p) })
walk(root)
const norm = (s) => s.replace(/\s+/g, ' ').trim()
const TW = /^(-?[a-z]+:)*!?-?(px|py|pt|pb|pl|pr|mt|mb|ml|mr|mx|my|m|p|text|bg|rounded|flex|grid|border|absolute|relative|fixed|sticky|inset|w|h|gap|items|justify|font|leading|tracking|size|top|left|right|bottom|z|opacity|shadow|space|min|max|overflow|translate|scale|rotate|transition|duration|ease|delay|origin|col|row|place|self|block|inline|hidden|sr|ring|outline|fill|stroke|aspect|cursor|select|pointer|divide|backdrop|blur|underline|uppercase|lowercase|capitalize|italic|tabular|shrink|grow|basis|order|object|whitespace|break|truncate|line|list|decoration|accent|caret|will|snap|touch|scroll|tap|btn|card|label|zone|serif|ital|hand|tilt|thin|spin|contents|isolate|clip|filter|invert|drop|mix|from|via|to|animate|appearance|resize|table|sm|md|lg|xl|group|peer|dark|motion|not|first|last|odd|even|visible|invisible|static|container|antialiased|normal|ordinal|slashed|lining|proportional|diagonal|stacked|columns|float|clear|box|indent|align|content|hyphens|forced|print|portrait|landscape|font-urdu|rtl|ltr|focus|active|disabled)(\b|-|\/|\[|$)/
const isClassList = (s) => { const w = s.split(' '); return w.filter((x) => TW.test(x)).length >= Math.max(1, Math.ceil(w.length * 0.6)) }
const keep = (s) => {
  if (!/[A-Za-z]{2}/.test(s)) return false
  if (/^(https?:|\/|#|data:|mailto:|tel:|M\s?-?\d|[a-z]+\/[a-z])/.test(s)) return false
  if (/^[a-z][a-zA-Z0-9_]*$/.test(s)) return false
  if (/^[a-z0-9-_.]+$/.test(s) && /[-_.]/.test(s)) return false
  if (/^[A-Z_0-9]+$/.test(s)) return false
  if (isClassList(s)) return false
  if (/(var\(--|calc\(|rgba?\(|cubic-bezier|\d+ms\b|linear-gradient|radial-gradient)/.test(s)) return false
  if (/^(sukoon|serene)[-:]/i.test(s)) return false
  return true
}
const SKIP_ATTR = new Set(['className', 'href', 'to', 'id', 'key', 'type', 'role', 'd', 'fill', 'stroke', 'viewBox', 'src', 'rel', 'target', 'lang', 'dir', 'style', 'transform', 'layoutId', 'name', 'value', 'mode', 'as', 'data-cursor', 'strokeLinecap', 'strokeLinejoin', 'fillRule', 'textAnchor', 'fontFamily', 'aria-controls', 'aria-live', 'inputMode', 'autoComplete', 'gradientUnits', 'preserveAspectRatio', 'markerEnd', 'orient', 'clipPath', 'accept', 'pattern', 'enterKeyHint', 'autoCapitalize'])
const CALLS = /^(querySelector|querySelectorAll|closest|getItem|setItem|removeItem|addEventListener|removeEventListener|matchMedia|getElementById|setProperty|require|buzz|setAttribute|getAttribute|padStart|replace|replaceAll|split|startsWith|endsWith|includes|indexOf|join|test|match|add|remove|toggle|contains|fetch|from|rpc|eq|select|order|channel|on|insert|update|createElement|Error|log|warn|error|invoke|define|toLocaleDateString|toLocaleTimeString|Intl|RegExp|has|get|set|delete|postMessage|open|track|emit|dispatchEvent|CustomEvent|Event|animate|scrollIntoView|focus|keys)$/
const out = new Map(), tpl = new Map()
const add = (m, s, f) => { if (!m.has(s)) m.set(s, f) }
for (const f of files) {
  const code = fs.readFileSync(f, 'utf8'), rel = path.relative(root, f)
  let ast
  try { ast = parse(code, { sourceType: 'module', plugins: ['typescript', 'jsx'] }) } catch (e) { console.error('parse fail', rel, e.message); continue }
  traverse(ast, {
    ImportDeclaration(p) { p.skip() }, ExportAllDeclaration(p) { p.skip() },
    TSLiteralType(p) { p.skip() }, TSTypeAnnotation(p) { p.skip() }, TSTypeAliasDeclaration(p) { p.skip() }, TSInterfaceDeclaration(p) { p.skip() },
    JSXText(p) { const s = norm(p.node.value); if (s && keep(s)) add(out, s, rel) },
    StringLiteral(p) {
      const par = p.parent
      if (p.parentPath.isJSXAttribute() && SKIP_ATTR.has(par.name.name)) return
      if ((p.parentPath.isObjectProperty() || p.parentPath.isObjectMethod()) && par.key === p.node) return
      if (p.parentPath.isMemberExpression() && par.property === p.node) return
      if (p.parentPath.isCallExpression() || p.parentPath.isNewExpression()) {
        const c = par.callee; const nm = c.type === 'MemberExpression' ? c.property.name : c.name
        if (nm && CALLS.test(nm)) return
      }
      if (p.parentPath.isBinaryExpression() && /[=!]==?/.test(par.operator)) return
      if (p.parentPath.isSwitchCase()) return
      const s = norm(p.node.value)
      if (s && keep(s) && (/\s/.test(s) || /^[A-Z]/.test(s) || /[’.?!]/.test(s))) add(out, s, rel)
    },
    TemplateLiteral(p) {
      if (p.parentPath.isTaggedTemplateExpression()) return
      if (p.parentPath.isJSXExpressionContainer() && p.parentPath.parentPath.isJSXAttribute() && SKIP_ATTR.has(p.parentPath.parent.name.name)) return
      const q = p.node.quasis.map((x) => x.value.cooked)
      if (q.join('').replace(/[^A-Za-z]/g, '').length < 5) return
      let s = q[0]; for (let i = 1; i < q.length; i++) s += `{${i - 1}}` + q[i]
      s = norm(s)
      if (!keep(s) || isClassList(s.replace(/\{\d+\}/g, ''))) return
      if (p.node.expressions.length === 0) add(out, s, rel); else add(tpl, s, rel)
    },
  })
}
fs.writeFileSync('strings.json', JSON.stringify([...out.entries()], null, 0))
fs.writeFileSync('templates.json', JSON.stringify([...tpl.entries()], null, 0))
const chars = [...out.keys()].reduce((a, s) => a + s.length, 0)
console.log('strings', out.size, 'chars', chars, 'templates', tpl.size)
const byFile = {}; for (const [s, f] of out) byFile[f] = (byFile[f] || 0) + s.length
console.log(Object.entries(byFile).sort((a, b) => b[1] - a[1]).map(([f, c]) => `${c}\t${f}`).join('\n'))
