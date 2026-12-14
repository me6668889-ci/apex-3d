#!/usr/bin/env python3
"""Render model thumbnails on the site's exact dark background, portrait 3:4.

Usage:  cd /downloads/apex3d && python3 -m http.server 8231 &
        python3 tools/thumb_render.py [workers] [from] [to]

Writes thumbs/<model-id>.jpg at 600x800, skipping files that already exist.
qa.html?bg=dark paints the scene with #070a0f (same hex as the page) and uses a
shadow-only ground, so there is no visible backdrop rectangle.
"""
import sys, json, time, os, threading
from playwright.sync_api import sync_playwright

W, H = 600, 800
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
models = json.load(open(os.path.join(ROOT, 'models.json')))
N = int(sys.argv[1]) if len(sys.argv) > 1 else 2
a = int(sys.argv[2]) if len(sys.argv) > 2 else 0
b = int(sys.argv[3]) if len(sys.argv) > 3 else len(models)
sel = [m for m in models[a:b] if not os.path.exists(os.path.join(ROOT, 'thumbs', m['id'] + '.jpg'))]
buckets = [sel[i::N] for i in range(N)]

def work(items):
    if not items:
        return
    with sync_playwright() as p:
        br = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--enable-unsafe-swiftshader"])
        pg = br.new_page(viewport={"width": W, "height": H})
        for m in items:
            out = os.path.join(ROOT, 'thumbs', m['id'] + '.jpg')
            try:
                pg.goto("http://localhost:8231/qa.html?f=%s&n=%s&bg=dark&v=%d" % (m['file'], m['name'], int(time.time() * 1000)))
                pg.wait_for_function("window.__qa && window.__qa.ready", timeout=45000)
                pg.evaluate("var t=document.getElementById('tag'); if(t) t.style.display='none'")
                pg.wait_for_timeout(150)
                pg.screenshot(path=out, type="jpeg", quality=85, timeout=60000)
                print('ok', m['name'], flush=True)
            except Exception as e:
                print('FAIL', m['name'], repr(e)[:70], flush=True)
        br.close()

ths = [threading.Thread(target=work, args=(buckets[i],)) for i in range(N)]
[t.start() for t in ths]
[t.join() for t in ths]
print('thumbs now:', len(os.listdir(os.path.join(ROOT, 'thumbs'))))
