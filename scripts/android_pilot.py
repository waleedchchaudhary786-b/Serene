"""Pilot run inside the real Android app on an emulator.
Talks to the app's WebView over the Chrome DevTools protocol (via adb), visits every room, opens the new sheets,
presses the Android back button, and fails if anything throws, overflows sideways, or the app crashes.
Screenshots land in pilot-shots/ for a human to look at."""
import asyncio, base64, itertools, json, os, subprocess, sys, time, urllib.request
import websockets

PKG = 'pk.serene.app'
ROUTES = ['/', '/understand', '/loop', '/toolkit', '/lifestyle', '/community', '/companion', '/helplines', '/about', '/evidence', '/privacy']
os.makedirs('pilot-shots', exist_ok=True)
problems, errors = [], []

def adb(*a):
    return subprocess.run(['adb', *a], capture_output=True, text=True).stdout.strip()

def page_ws():
    pid = adb('shell', 'pidof', PKG)
    if not pid: return None
    adb('forward', 'tcp:9222', f'localabstract:webview_devtools_remote_{pid.split()[0]}')
    try:
        pages = json.load(urllib.request.urlopen('http://127.0.0.1:9222/json', timeout=5))
        return next((p['webSocketDebuggerUrl'] for p in pages if p.get('type') == 'page'), None)
    except Exception:
        return None

class CDP:
    def __init__(self, ws): self.ws, self.ids, self.wait = ws, itertools.count(1), {}
    async def pump(self):
        async for raw in self.ws:
            m = json.loads(raw)
            if 'id' in m and m['id'] in self.wait: self.wait.pop(m['id']).set_result(m)
            elif m.get('method') == 'Runtime.exceptionThrown':
                d = m['params']['exceptionDetails']; errors.append((d.get('exception') or {}).get('description') or d.get('text'))
            elif m.get('method') == 'Runtime.consoleAPICalled' and m['params']['type'] == 'error':
                errors.append(' '.join(str(a.get('value', a.get('description', ''))) for a in m['params']['args']))
    async def send(self, method, **params):
        i = next(self.ids); f = asyncio.get_event_loop().create_future(); self.wait[i] = f
        await self.ws.send(json.dumps({'id': i, 'method': method, 'params': params}))
        r = await asyncio.wait_for(f, 20)
        if 'error' in r: raise RuntimeError(f"{method}: {r['error']}")
        return r.get('result', {})
    async def js(self, expr):
        r = await self.send('Runtime.evaluate', expression=expr, awaitPromise=True, returnByValue=True)
        if 'exceptionDetails' in r: raise RuntimeError(f"JS failed: {expr[:80]} -> {r['exceptionDetails'].get('text')}")
        return r['result'].get('value')
    async def shot(self, name):
        # Android's own screen capture: what a person would see, and it never stalls on a busy WebView.
        await asyncio.to_thread(subprocess.run, f'adb exec-out screencap -p > pilot-shots/{name}.png', shell=True, timeout=20)

CLICK = """(sel, text) => { const el = [...document.querySelectorAll(sel)].find(e => (e.getAttribute('aria-label') || e.textContent || '').trim().includes(text)); if (!el) return false; el.click(); return true }"""

def focus():
    return adb('shell', 'dumpsys window | grep -m1 mCurrentFocus') + ' / ' + adb('shell', 'dumpsys activity activities | grep -m1 -E "mResumedActivity|topResumedActivity"')

def back():
    # CI emulators often show a "System UI isn't responding" dialog that steals focus; close it so the key reaches the app.
    adb('shell', 'am', 'broadcast', '-a', 'android.intent.action.CLOSE_SYSTEM_DIALOGS')
    f = focus()
    if PKG not in f:
        adb('shell', 'am', 'start', '-n', f'{PKG}/.MainActivity'); time.sleep(1.5); f = focus()
    print('back pressed with focus:', f)
    adb('shell', 'input', 'keyevent', 'KEYCODE_BACK')

def wake_and_front():
    # Software-rendered CI emulators raise "not responding" dialogs that steal key presses; a real phone does not need this.
    adb('shell', 'settings', 'put', 'global', 'hide_error_dialogs', '1')
    adb('shell', 'input', 'keyevent', 'KEYCODE_WAKEUP'); adb('shell', 'wm', 'dismiss-keyguard'); adb('shell', 'input', 'keyevent', '82')
    adb('shell', 'am', 'broadcast', '-a', 'android.intent.action.CLOSE_SYSTEM_DIALOGS')
    adb('shell', 'settings', 'put', 'system', 'screen_off_timeout', '1800000')
    adb('shell', 'am', 'start', '-W', '-n', f'{PKG}/.MainActivity')
    time.sleep(3); print('focus:', focus())

async def step(name, coro):
    try: return await coro
    except Exception as e: problems.append(f'{name}: {type(e).__name__} {str(e)[:160]}'); return None

async def main():
    wake_and_front()
    url = None
    for _ in range(40):
        url = page_ws()
        if url: break
        time.sleep(3)
    if not url: print('App WebView never became reachable'); sys.exit(1)
    async with websockets.connect(url, max_size=50_000_000) as ws:
        c = CDP(ws); pump = asyncio.create_task(c.pump())
        await c.send('Runtime.enable'); await c.send('Page.enable')
        await c.send('Page.bringToFront')
        for _ in range(30):  # wait until the app is laid out on screen
            if (await c.js('innerWidth')) > 0: break
            await asyncio.sleep(2)
        await asyncio.sleep(5)  # splash and intro
        info = await c.js("({w: innerWidth, h: innerHeight, native: document.documentElement.classList.contains('native'), ua: navigator.userAgent})")
        print('WebView', info)
        if not info['native']: problems.append('the page does not know it is inside the app')
        async def visit(r):
            await c.js(f"history.pushState(null, '', '{r}'); dispatchEvent(new PopStateEvent('popstate'))")
            await asyncio.sleep(2.5)
            ow = await c.js('document.documentElement.scrollWidth - innerWidth')
            h1 = await c.js("document.querySelector('h1')?.textContent?.trim().slice(0, 40) || ''")
            if ow > 1: problems.append(f'{r}: {ow}px sideways overflow')
            if not h1: problems.append(f'{r}: page has no main heading')
            await c.shot(r.strip('/') or 'home')
            print(f'visited {r:12} overflow {ow}  "{h1}"')
        for r in ROUTES: await step(f'visit {r}', visit(r))
        await step('home', c.js("history.pushState(null, '', '/'); dispatchEvent(new PopStateEvent('popstate'))")); await asyncio.sleep(2)
        await step("features", features(c))
        pump.cancel()
    # Capacitor's own safe-area helper sometimes runs before <body> exists on first launch; the layout uses env() itself, so this is noise.
    problems.extend(f'error: {e[:200]}' for e in errors if e and 'Failed to load resource' not in e and 'Error injecting safe area CSS' not in e)
    subprocess.run('adb exec-out screencap -p > pilot-shots/device-final.png', shell=True)
    print('--- app log (last lines) ---')
    print(subprocess.run('adb logcat -d -s Capacitor:* Capacitor/Console:* Capacitor/AppPlugin:* | tail -n 40', shell=True, capture_output=True, text=True).stdout)
    crash = adb('logcat', '-d', '-b', 'crash')
    if PKG in crash: problems.append('native crash:\n' + crash[-2000:])
    print('\n'.join(problems) or 'ANDROID PILOT OK')
    sys.exit(1 if problems else 0)

async def connect():
    for _ in range(20):
        url = page_ws()
        if url: break
        await asyncio.sleep(2)
    ws = await websockets.connect(url, max_size=50_000_000)
    c = CDP(ws); c.task = asyncio.create_task(c.pump())
    await c.send('Runtime.enable')
    # record every back event the app receives from Android
    await c.js("window.__backs = window.__backs || 0; if (!window.__bk) { window.__bk = 1; document.addEventListener('backbutton', () => window.__backs++) }")
    return c

async def press_back(c, label):
    """Press Android back and report what happened. Returns a live connection (reconnecting if the app went away)."""
    await c.js("new Promise(r => (window.requestIdleCallback || setTimeout)(() => r(1), { timeout: 4000 }))")  # let the page settle
    before = await c.js("({dialog: !!document.querySelector('dialog[open]'), menu: !!document.querySelector('#menu'), path: location.pathname})")
    back(); await asyncio.sleep(2)
    try:
        after = await c.js("({dialog: !!document.querySelector('dialog[open]'), menu: !!document.querySelector('#menu'), path: location.pathname, backs: window.__backs})")
        print(f'{label}: before {before} after {after}')
        return c, after
    except Exception as e:
        print(f'{label}: before {before}, connection lost ({type(e).__name__}); focus now: {focus()}')
        problems.append(f'{label}: back left the app (state before: {before})')
        adb('shell', 'am', 'start', '-n', f'{PKG}/.MainActivity'); await asyncio.sleep(4)
        return await connect(), None

async def features(_):
    c = await connect()
    await c.js("history.pushState(null, '', '/'); dispatchEvent(new PopStateEvent('popstate'))"); await asyncio.sleep(2)
    print('opening the one-minute reset')
    if not await c.js(f"({CLICK})('button', 'One-minute reset')"): problems.append('reset button not found')
    await asyncio.sleep(4)
    if not await c.js("!!document.querySelector('dialog[open]')"): problems.append('reset did not open')
    await c.shot('reset')
    c, after = await press_back(c, 'back with reset open')
    if after and after['dialog']: problems.append('back button did not close the reset')

    print('opening Your space')
    await c.js(f"({CLICK})('button', 'Open menu')"); await asyncio.sleep(1.5)
    await c.js(f"({CLICK})('#menu button', 'Your space')"); await asyncio.sleep(1.5)
    if not await c.js("!!document.querySelector('[role=switch][aria-label=\"Daily reminder\"]')"): problems.append('reminder switch missing in the app')
    await c.shot('your-space')
    c, after = await press_back(c, 'back with Your space open')
    if after and after['dialog']: problems.append('back button did not close Your space')

    await c.js("history.pushState(null, '', '/toolkit'); dispatchEvent(new PopStateEvent('popstate'))"); await asyncio.sleep(2)
    c, after = await press_back(c, 'back from /toolkit')
    if after and after['path'] != '/': problems.append(f"back from a room went to {after['path']}")
    c.task.cancel()

asyncio.run(main())
