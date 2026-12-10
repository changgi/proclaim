#!/usr/bin/env python3
"""라이브 1920 스크린샷 — KO/EN 대표 화면 2장. 사용법: python3 scripts/shots1920.py [URL]"""
import os, pathlib, sys
for cand in (pathlib.Path("/workspace/pwlibs"), pathlib.Path.home() / "pwlibs"):
    if cand.exists():
        os.environ["LD_LIBRARY_PATH"] = str(cand) + ":" + os.environ.get("LD_LIBRARY_PATH", "")
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import sandbox_browser as sb
from playwright.sync_api import sync_playwright

url = (sys.argv[1] if len(sys.argv) > 1 else "https://changgi.github.io/proclaim/").rstrip("/") + "/"
out = pathlib.Path(__file__).resolve().parents[1] / "shots1920"
out.mkdir(exist_ok=True)
with sync_playwright() as p:
    b = sb.launch(p, attempts=5)
    for lang, name in (("ko", "proclaim-ko-1920.png"), ("en", "proclaim-en-1920.png")):
        ctx = b.new_context(viewport={"width": 1920, "height": 1080})
        pg = ctx.new_page()
        pg.goto(url + ("?lang=ko" if lang == "ko" else "?lang=en"), wait_until="load")
        pg.wait_for_function("document.querySelector('#score').textContent.trim() !== '—'", timeout=30000)
        pg.wait_for_timeout(700)
        pg.screenshot(path=str(out / name), full_page=True)
        print(name, pg.evaluate("document.documentElement.scrollWidth"))
        ctx.close()
    b.close()
