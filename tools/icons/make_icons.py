"""Every app icon for Serene, drawn from one mark, in day, night and tinted versions.

Run from the repo root:  python3 tools/icons/make_icons.py
Needs Python with Pillow and Playwright, plus Google Chrome at /usr/bin/google-chrome (or set CHROME).

It writes
  iOS 18+       ios/App/App/Assets.xcassets/AppIcon.appiconset   light, dark and tinted images
  iOS 26+       ios/App/App/AppIcon.icon                          a layered Liquid Glass icon (Icon Composer format)
  Android 8+    android/app/src/main/res/mipmap-*                 adaptive icon layers, a night version, and a monochrome
                                                                  layer for Android 13 themed icons
  web           public/favicon.svg                                follows the system light or dark setting
  sources       assets/icon-*.png                                 the 1024 px masters
"""
import asyncio, json, os, shutil
from pathlib import Path
from PIL import Image, ImageDraw
from playwright.async_api import async_playwright

ROOT = Path(__file__).resolve().parents[2]
CHROME = os.environ.get('CHROME', '/usr/bin/google-chrome')
CREAM, GREEN, SUN, NIGHT, PALE = '#eee4d3', '#2f5d50', '#e8955a', '#121514', '#f3ecdf'

# the mark, in a 32 unit square: an arch (a doorway, a window), the sun half risen inside it, still water below
SUN_PATH = 'M10.94 21 A5.6 5.6 0 1 1 21.06 21 Z'          # the sun cut by the horizon, no clip path needed
ARCH = 'M6.2 21 V13.2 a9.8 9.8 0 0 1 19.6 0 V21'


def parts(arch, disc, glow=True):
    """The mark split into the layers Liquid Glass lifts apart: water at the back, then the sun, then the arch."""
    water = (f'<path d="M12.6 24.4h6.8" stroke="{disc}" stroke-width="1.5" stroke-linecap="round"/>'
             f'<path d="M14.3 27.4h3.4" stroke="{disc}" stroke-width="1.3" stroke-linecap="round" opacity=".65"/>'
             f'<path d="M7 24.4h3.2M21.8 24.4H25" stroke="{arch}" stroke-width="1.2" stroke-linecap="round" opacity=".5"/>'
             f'<path d="M9.8 27.4h2M20.2 27.4h2" stroke="{arch}" stroke-width="1.1" stroke-linecap="round" opacity=".35"/>')
    halo = (f'<defs><radialGradient id="g"><stop offset="0" stop-color="{disc}" stop-opacity=".45"/>'
            f'<stop offset="1" stop-color="{disc}" stop-opacity="0"/></radialGradient></defs>'
            f'<circle cx="16" cy="18.6" r="11" fill="url(#g)"/>') if glow else ''
    sun = f'<path d="{SUN_PATH}" fill="{disc}"/>'
    arch_ = (f'<path d="{ARCH}" fill="none" stroke="{arch}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/>'
             f'<path d="M3.2 21h25.6" stroke="{arch}" stroke-width="1.7" stroke-linecap="round"/>')
    return {'halo': halo, 'water': water, 'sun': sun, 'arch': arch_}


def svg(body, view='0 0 32 32', size=None):
    wh = f' width="{size}" height="{size}"' if size else ''
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{view}"{wh}>{body}</svg>'


def mark(arch, disc, glow=True):
    p = parts(arch, disc, glow)
    return svg(p['halo'] + p['arch'] + p['sun'] + p['water'])


def page(bg, art, size, scale, shift=0.0):
    inner = art.replace('<svg ', '<svg width="100%" height="100%" ', 1)
    return (f'<html><body style="margin:0;background:{bg};width:{size}px;height:{size}px;display:grid;place-items:center">'
            f'<div style="width:{int(size * scale)}px;height:{int(size * scale)}px;transform:translateY({shift * size}px)">{inner}</div></body></html>')


async def render(br, html, size, out, transparent=False):
    pg = await br.new_page(viewport={'width': size, 'height': size})
    await pg.set_content(html)
    await pg.screenshot(path=str(out), omit_background=transparent)
    await pg.close()


def resized(src, px, out):
    Image.open(src).convert('RGBA').resize((px, px), Image.LANCZOS).save(out)


def masked(src, px, out, shape):
    """Legacy launcher icons for Android 7 and older: a rounded square or a circle."""
    im = Image.open(src).convert('RGBA').resize((px * 4, px * 4), Image.LANCZOS)
    m = Image.new('L', im.size, 0)
    d = ImageDraw.Draw(m)
    if shape == 'round':
        d.ellipse((0, 0, im.size[0] - 1, im.size[1] - 1), fill=255)
    else:
        pad = int(im.size[0] * 0.042)
        d.rounded_rectangle((pad, pad, im.size[0] - pad - 1, im.size[1] - pad - 1), radius=int(im.size[0] * 0.19), fill=255)
    im.putalpha(Image.composite(im.getchannel('A'), Image.new('L', im.size, 0), m))
    im.resize((px, px), Image.LANCZOS).save(out)


def srgb(hex_, a=1.0):
    h = hex_.lstrip('#')
    r, g, b = (int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))
    return f'srgb:{r:.5f},{g:.5f},{b:.5f},{a:.5f}'


def liquid_glass():
    """iOS 26 Liquid Glass icon in Icon Composer's .icon format: a background fill and three layered groups.
    Each group gets its own glass, so the system lifts the arch above the sun and the sun above the water,
    adds specular light along their edges and renders the dark, clear and tinted looks from the same layers."""
    out = ROOT / 'ios/App/App/AppIcon.icon'
    if out.exists():
        shutil.rmtree(out)
    (out / 'Assets').mkdir(parents=True)
    # the mark sits a touch above centre with even room around it, the way the system icons are drawn
    view = '-4 -4.6 40 40'
    p = parts(GREEN, SUN, glow=False)
    for name in ('water', 'sun', 'arch'):
        (out / 'Assets' / f'{name}.svg').write_text(svg(p[name], view, 1024))
    group = lambda name, layer, translucency, shadow=0.5: {
        'name': name,
        'layers': [layer],
        'shadow': {'kind': 'neutral', 'opacity': shadow},
        'translucency': {'enabled': translucency > 0, 'value': translucency or 0.5},
    }
    icon = {
        'fill': {'solid': srgb(CREAM)},
        'fill-specializations': [
            {'value': {'solid': srgb(CREAM)}},
            {'appearance': 'dark', 'value': {'solid': srgb(NIGHT)}},
        ],
        'groups': [
            # front to back
            group('Arch', {'name': 'arch', 'image-name': 'arch.svg', 'glass': True,
                           'fill-specializations': [{'appearance': 'dark', 'value': {'solid': srgb(PALE)}}]}, 0),
            group('Sun', {'name': 'sun', 'image-name': 'sun.svg', 'glass': True}, 0, 0.35),
            group('Water', {'name': 'water', 'image-name': 'water.svg', 'glass': False,
                            'fill-specializations': [{'appearance': 'dark', 'value': {'solid': srgb(PALE)}}]}, 0.4, 0.25),
        ],
        'supported-platforms': {'squares': 'shared'},
    }
    (out / 'icon.json').write_text(json.dumps(icon, indent=2) + '\n')


def favicon():
    """The browser tab icon follows the system's light or dark setting."""
    p = parts(GREEN, SUN, glow=False)
    art = (p['arch'] + p['sun'] + p['water']).replace(f'stroke="{GREEN}"', 'class="a"')
    body = (f'<style>.a{{stroke:{GREEN}}}.b{{fill:{CREAM}}}'
            f'@media (prefers-color-scheme:dark){{.a{{stroke:{PALE}}}.b{{fill:{NIGHT}}}}}</style>'
            f'<rect class="b" width="32" height="32" rx="8"/>' + art)
    (ROOT / 'public/favicon.svg').write_text(svg(body) + '\n')


async def main():
    A = ROOT / 'assets'
    ios = ROOT / 'ios/App/App/Assets.xcassets/AppIcon.appiconset'
    res = ROOT / 'android/app/src/main/res'
    day, night = mark(GREEN, SUN), mark(PALE, SUN)
    # tinted: greys only, the system adds the colour; the sun stays the brightest thing
    tint = mark('#d9d9d9', '#ffffff', glow=False)
    mono = mark('#ffffff', '#ffffff', glow=False)
    async with async_playwright() as pw:
        br = await pw.chromium.launch(executable_path=CHROME)
        await render(br, page(CREAM, day, 1024, 0.78, -0.02), 1024, A / 'icon-only.png')
        # iOS dark and tinted icons: transparent behind the mark, the system draws its own dark or tinted backdrop
        await render(br, page('transparent', night, 1024, 0.78, -0.02), 1024, A / 'icon-dark.png', True)
        await render(br, page('transparent', tint, 1024, 0.78, -0.02), 1024, A / 'icon-tinted.png', True)
        # Android adaptive layers
        await render(br, page('transparent', day, 1024, 0.84, -0.014), 1024, A / 'icon-foreground.png', True)
        await render(br, page('transparent', night, 1024, 0.84, -0.014), 1024, A / 'icon-foreground-night.png', True)
        await render(br, page('transparent', mono, 1024, 0.84, -0.014), 1024, A / 'icon-monochrome.png', True)
        await render(br, page(CREAM, '', 1024, 0.1), 1024, A / 'icon-background.png')
        await render(br, page(NIGHT, '', 1024, 0.1), 1024, A / 'icon-background-night.png')
        await render(br, page(NIGHT, night, 1024, 0.78, -0.02), 1024, A / 'icon-only-night.png')
        await br.close()

    # iOS 18: one 1024 image per appearance
    shutil.copy(A / 'icon-only.png', ios / 'AppIcon-512@2x.png')
    shutil.copy(A / 'icon-dark.png', ios / 'AppIcon-dark.png')
    shutil.copy(A / 'icon-tinted.png', ios / 'AppIcon-tinted.png')
    base = {'idiom': 'universal', 'platform': 'ios', 'size': '1024x1024'}
    (ios / 'Contents.json').write_text(json.dumps({'images': [
        {**base, 'filename': 'AppIcon-512@2x.png'},
        {**base, 'filename': 'AppIcon-dark.png', 'appearances': [{'appearance': 'luminosity', 'value': 'dark'}]},
        {**base, 'filename': 'AppIcon-tinted.png', 'appearances': [{'appearance': 'luminosity', 'value': 'tinted'}]},
    ], 'info': {'author': 'xcode', 'version': 1}}, indent=2) + '\n')
    liquid_glass()

    # Android: day in mipmap-*, night in mipmap-night-*, the themed-icon layer beside them
    for dens, px in {'ldpi': 36, 'mdpi': 48, 'hdpi': 72, 'xhdpi': 96, 'xxhdpi': 144, 'xxxhdpi': 192}.items():
        for night_, d in ((False, res / f'mipmap-{dens}'), (True, res / f'mipmap-night-{dens}')):
            d.mkdir(exist_ok=True)
            sfx = '-night' if night_ else ''
            resized(A / f'icon-foreground{sfx}.png', px, d / 'ic_launcher_foreground.png')
            resized(A / f'icon-background{sfx}.png', px, d / 'ic_launcher_background.png')
            masked(A / f'icon-only{sfx}.png', px, d / 'ic_launcher.png', 'square')
            masked(A / f'icon-only{sfx}.png', px, d / 'ic_launcher_round.png', 'round')
        resized(A / 'icon-monochrome.png', px, res / f'mipmap-{dens}' / 'ic_launcher_monochrome.png')
    layer = lambda tag, name: (f'    <{tag}>\n        <inset android:drawable="@mipmap/{name}" android:inset="16.7%" />\n    </{tag}>\n')
    xml = ('<?xml version="1.0" encoding="utf-8"?>\n<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">\n'
           + layer('background', 'ic_launcher_background') + layer('foreground', 'ic_launcher_foreground')
           + '    <!-- Android 13 themed icons: the launcher tints this one-colour mark to match the wallpaper -->\n'
           + layer('monochrome', 'ic_launcher_monochrome') + '</adaptive-icon>\n')
    for name in ('ic_launcher.xml', 'ic_launcher_round.xml'):
        (res / 'mipmap-anydpi-v26' / name).write_text(xml)
    favicon()
    print('icons written')


asyncio.run(main())
