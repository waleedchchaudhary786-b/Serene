"""Pilot run inside the real Android app on an emulator.
Connects to the app's WebView over the debug bridge, visits every room, opens the new sheets,
and fails the job if anything throws, overflows sideways, or the app crashes.
Screenshots land in pilot-shots/ for a human to look at."""
import asyncio, json, os, subprocess, sys, time, urllib.request
from playwright.async_api import async_playwright

PKG = 'pk.serene.app'
ROUTES = ['/', '/understand', '/loop', '/toolkit', '/lifestyle', '/community', '/companion', '/helplines', '/about', '/evidence', '/privacy']
os.makedirs('pilot-shots', exist_ok=True)
problems = []

def adb(*a):
    return subprocess.run(['adb', *a], capture_output=True, text=True).stdout.strip()

def endpoint():
    pid = adb('shell', 'pidof', PKG)
    if not pid: return None
    adb('forward', 'tcp:9222', f'localabstract:webview_devtools_remote_{pid.split()[0]}')
    try: return json.load(urllib.request.urlopen('http://127.0.0.1:9222/json/version', timeout=5))['webSocketDebuggerUrl']
    except Exception: return None

async def main():
    ws = None
    for _ in range(40):
        ws = endpoint()
        if ws: break
        time.sleep(3)
    if not ws: print('App WebView never became reachable'); sys.exit(1)
    async with async_playwright() as p:
        br = await p.chromium.connect_over_cdp('http://127.0.0.1:9222')
        pg = br.contexts[0].pages[0]
        errs = []
        pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None)
        await pg.wait_for_timeout(6000)  # intro and splash
        info = await pg.evaluate("({w: innerWidth, h: innerHeight, native: document.documentElement.classList.contains('native'), ua: navigator.userAgent})")
        print('WebView', info)
        if not info['native']: problems.append('the page does not know it is inside the app')
        for r in ROUTES:
            await pg.evaluate(f"history.pushState(null, '', '{r}'); dispatchEvent(new PopStateEvent('popstate'))")
            await pg.wait_for_timeout(2500)
            ow = await pg.evaluate('document.documentElement.scrollWidth - innerWidth')
            if ow > 1: problems.append(f'{r}: {ow}px sideways overflow')
            await pg.screenshot(path=f"pilot-shots/{(r.strip('/') or 'home')}.png")
            print('visited', r, 'overflow', ow)
        # the one-minute reset from the phone bar
        await pg.evaluate("history.pushState(null, '', '/'); dispatchEvent(new PopStateEvent('popstate'))"); await pg.wait_for_timeout(2000)
        await pg.get_by_role('button', name='One-minute reset').first.click(); await pg.wait_for_timeout(5000)
        if not await pg.locator('dialog[open]').count(): problems.append('reset did not open')
        await pg.screenshot(path='pilot-shots/reset.png')
        await pg.keyboard.press('Escape'); await pg.wait_for_timeout(1000)
        # settings sheet, incl. the app-only reminder row
        await pg.get_by_role('button', name='Open menu').click(); await pg.wait_for_timeout(1500)
        await pg.get_by_role('button', name='Your space', exact=True).click(); await pg.wait_for_timeout(1500)
        if not await pg.get_by_role('switch', name='Daily reminder').count(): problems.append('reminder switch missing in the app')
        await pg.screenshot(path='pilot-shots/your-space.png')
        # Android back button closes the sheet instead of leaving
        adb('shell', 'input', 'keyevent', 'KEYCODE_BACK'); await pg.wait_for_timeout(1500)
        if await pg.locator('dialog[open]').count(): problems.append('back button did not close the sheet')
        if 'Serene' not in (adb('shell', 'dumpsys', 'activity', 'activities') or ''): pass
        problems.extend(f'error: {e[:200]}' for e in errs if 'Failed to load resource' not in e)
        await br.close()
    crash = adb('logcat', '-d', '-b', 'crash')
    if PKG in crash: problems.append('native crash:\n' + crash[-2000:])
    print('\n'.join(problems) or 'ANDROID PILOT OK')
    sys.exit(1 if problems else 0)

asyncio.run(main())
