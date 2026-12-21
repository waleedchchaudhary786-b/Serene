import asyncio
from playwright.async_api import async_playwright

NM = '/home/claude/sukoon/node_modules'
G, O, CREAM, NIGHT, PALE = '#2f5d50', '#e8955a', '#eee4d3', '#121514', '#f3ecdf'

# Each mark is drawn in a 100 x 100 box. {a} is the main colour, {b} the warm accent.
MARKS = {
    'A': ('Breath', 'Minimalist',
          'One unbroken line. It rises over the top like an in-breath and comes back as a slow wave, the out-breath. The dot is the calm you find inside.',
          '<path d="M20.6 67 A34 34 0 1 1 79.4 67 C70 59 62 79 50 73 S31 60 20.6 67" fill="none" stroke="{a}" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/>'
          '<circle cx="50" cy="40" r="6.5" fill="{b}"/>'),
    'B': ('Nuqta', 'Calligraphic',
          'The letter ن that closes سکون, written as a cupped bowl in the Nastaliq way, thick at the base and fine at the tips. Its dot, a tilted calligrapher\'s nuqta, is the light the bowl holds.',
          '<path d="M17 44 C16 86 84 86 83 44 C79 72 21 72 17 44 Z" fill="{a}"/>'
          '<rect x="43" y="25" width="14" height="14" rx="2.5" transform="rotate(45 50 32)" fill="{b}"/>'),
    'C': ('Jaali', 'Heritage geometry',
          'Eight soft petals that overlap into the star lattice of a Mughal jaali, the carved screens of Lahore that give shade but still let light and air through. Shelter that stays open.',
          ''.join(f'<ellipse cx="50" cy="31" rx="8.5" ry="19" transform="rotate({i * 45} 50 50)" fill="none" stroke="{{a}}" stroke-width="3.6"/>' for i in range(8))
          + '<circle cx="50" cy="50" r="7.5" fill="{b}"/>'),
    'D': ('Two halves', 'Monogram',
          'An S made of two halves that hold each other: one reaching out, one reaching back. Neither half is complete alone, which is the whole idea of asking for help.',
          '<path d="M69 31 A19 19 0 1 0 50 50" fill="none" stroke="{a}" stroke-width="10" stroke-linecap="round"/>'
          '<path d="M50 50 A19 19 0 1 1 31 69" fill="none" stroke="{b}" stroke-width="10" stroke-linecap="round"/>'
          '<circle cx="50" cy="50" r="3.2" fill="{bg}"/>'),
    'E': ('Landing', 'Illustrative',
          'A small bird, wings still raised, settling on a branch. It is the tagline drawn: a quieter place to land. Birds on a wire are a common sight in every Pakistani city.',
          '<path d="M12 73 Q50 68 88 73" fill="none" stroke="{a}" stroke-width="3.6" stroke-linecap="round"/>'
          '<path d="M80 72 q6 -9 13 -7 q-4 8 -13 7 Z" fill="{a}"/>'
          '<path d="M46 63 L44 72 M53 64 L53 72" stroke="{a}" stroke-width="2.6" stroke-linecap="round"/>'
          '<path d="M33 60 L18 62 L30 53 Z" fill="{a}"/>'
          '<ellipse cx="48" cy="56" rx="17" ry="11.5" transform="rotate(-14 48 56)" fill="{a}"/>'
          '<circle cx="63" cy="44" r="8.5" fill="{a}"/>'
          '<path d="M70.5 42.5 L77 45 L70.5 47 Z" fill="{b}"/>'
          '<circle cx="65" cy="42.5" r="1.6" fill="{bg}"/>'
          '<path d="M45 51 C41 33 30 25 20 26 C27 37 32 49 43 57 Z" fill="{b}"/>'),
}


def mark(k, a=G, b=O, bg=CREAM, size=None):
    body = MARKS[k][3].replace('{a}', a).replace('{b}', b).replace('{bg}', bg)
    wh = f' width="{size}" height="{size}"' if size else ''
    return f'<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"{wh}>{body}</svg>'


def icon(k, night=False, size=118):
    bg = NIGHT if night else CREAM
    m = mark(k, PALE if night else G, O, bg)
    return (f'<div class="icon" style="width:{size}px;height:{size}px;background:{bg}">'
            f'<div style="width:72%;height:72%">{m}</div></div>')


def card(k):
    name, kind, why, _ = MARKS[k]
    return f'''
<section>
  <div class="hero">{mark(k)}</div>
  <div class="info">
    <p class="kind">{k} · {kind}</p>
    <h2>{name}</h2>
    <p class="why">{why}</p>
    <div class="row">
      {icon(k)}{icon(k, True)}
      <div class="tiny"><div>{mark(k, size=32)}</div><div>{mark(k, size=20)}</div><span>small sizes</span></div>
    </div>
    <div class="lockup"><div style="width:52px;height:52px">{mark(k)}</div><span class="word">Serene</span><span class="ur">پرسکون</span></div>
  </div>
</section>'''


HTML = f'''<html><head><style>
@font-face {{ font-family: Fraunces; src: url(file://{NM}/@fontsource-variable/fraunces/files/fraunces-latin-full-normal.woff2); font-weight: 100 900; }}
@font-face {{ font-family: Nastaliq; src: url(file://{NM}/@fontsource/noto-nastaliq-urdu/files/noto-nastaliq-urdu-arabic-400-normal.woff2); }}
@font-face {{ font-family: Jakarta; src: url(file://{NM}/@fontsource-variable/plus-jakarta-sans/files/plus-jakarta-sans-latin-wght-normal.woff2); font-weight: 200 800; }}
body {{ margin: 0; padding: 48px 56px; background: #f1e9da; color: #1d2320; font-family: Jakarta; width: 1180px; }}
h1 {{ font-family: Fraunces; font-weight: 400; font-size: 44px; margin: 0 0 6px; }}
.sub {{ color: #5c645f; margin: 0 0 34px; font-size: 17px; }}
section {{ display: grid; grid-template-columns: 300px 1fr; gap: 40px; align-items: center; padding: 30px 0; border-top: 1px solid rgba(29,35,32,.14); }}
.hero {{ width: 300px; height: 300px; background: {CREAM}; border-radius: 28px; display: grid; place-items: center; box-shadow: inset 0 0 0 1px rgba(29,35,32,.08); }}
.hero svg {{ width: 74%; height: 74%; }}
.kind {{ font-family: monospace; letter-spacing: .18em; text-transform: uppercase; font-size: 12px; color: #6b736e; margin: 0; }}
h2 {{ font-family: Fraunces; font-weight: 400; font-size: 38px; margin: 4px 0 8px; }}
.why {{ font-size: 16.5px; line-height: 1.55; max-width: 640px; margin: 0 0 18px; color: #343b37; }}
.row {{ display: flex; gap: 18px; align-items: center; }}
.icon {{ border-radius: 23%; display: grid; place-items: center; box-shadow: 0 10px 24px -12px rgba(0,0,0,.45); }}
.icon svg {{ width: 100%; height: 100%; }}
.tiny {{ display: flex; gap: 14px; align-items: center; margin-left: 10px; color: #6b736e; font-size: 13px; }}
.lockup {{ display: flex; align-items: center; gap: 12px; margin-top: 18px; }}
.lockup svg {{ width: 100%; height: 100%; }}
.word {{ font-family: Fraunces; font-size: 34px; }}
.ur {{ font-family: Nastaliq; font-size: 24px; color: #4a524d; margin-top: -6px; }}
</style></head><body>
<h1>Serene, five new directions</h1>
<p class="sub">Each one drawn from scratch, shown large, as an app icon in light and dark, at favicon size, and next to the name.</p>
{''.join(card(k) for k in MARKS)}
</body></html>'''


async def main():
    async with async_playwright() as p:
        br = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--allow-file-access-from-files'])
        pg = await br.new_page(viewport={'width': 1292, 'height': 900}, device_scale_factor=2)
        open('/home/claude/logo/sheet.html', 'w').write(HTML)
        await pg.goto('file:///home/claude/logo/sheet.html'); await pg.wait_for_timeout(800)
        await pg.screenshot(path='/home/claude/logo/logo-options.png', full_page=True)
        await br.close()

asyncio.run(main())
