"""Hosted/installable + offline checks. From the repo root run `python3 -m http.server 8765 --bind 127.0.0.1`, then from tests/: python3 t_pwa.py"""
import os
from playwright.sync_api import sync_playwright
errors=[]
def check(c,m):
    print(("PASS " if c else "FAIL ")+m, flush=True); c or errors.append(m)
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
    ctx=b.new_context(viewport={"width":1440,"height":900}); pg=ctx.new_page()
    ext=[]; pg.on("request",lambda r: (not r.url.startswith(("http://127.0.0.1:8765","data:","blob:"))) and ext.append(r.url))
    pg.goto("http://127.0.0.1:8765/"); pg.wait_for_timeout(500)
    check(pg.locator('.brand-logo').count()==1, "web build loads from a static server")
    m=pg.evaluate("fetch('manifest.webmanifest').then(r=>r.json())")
    check(m["name"]=="Shaper" and m["display"]=="standalone" and len(m["icons"])==2, "web app manifest valid")
    icons=pg.evaluate("Promise.all(['icons/icon-192.png','icons/icon-512.png'].map(u=>fetch(u).then(r=>r.status)))")
    check(icons==[200,200], "icons served")
    ok=pg.evaluate("navigator.serviceWorker.ready.then(r=>!!r.active)"); pg.reload(); pg.wait_for_timeout(500)
    check(ok and pg.evaluate("!!navigator.serviceWorker.controller"), "service worker installed and controlling the page")
    ctx.set_offline(True)
    pg.reload(); pg.wait_for_timeout(800)
    check(pg.locator('.brand-logo').count()==1 and pg.locator('.lib-item').count()>10, "hosted version reloads with the network OFF (offline cache)")
    pg.click('.lib-item[aria-label="Add Basic 2"]'); pg.wait_for_timeout(50)
    check(pg.inner_text('.lp-head .layer-count')=="1/20", "editing works offline")
    check(not ext, f"no requests outside the site {ext[:3]}")
    ctx.close()
    # portable file, network off from the start
    ctx2=b.new_context(viewport={"width":1440,"height":900}, offline=True); p2=ctx2.new_page()
    p2.goto("file://"+os.path.abspath("../dist/shaper-offline.html")+""); p2.wait_for_timeout(600)
    p2.click('.lib-item[aria-label="Add Basic 3"]'); p2.wait_for_timeout(50)
    check(p2.inner_text('.lp-head .layer-count')=="1/20", "portable offline file runs from disk with no network")
    b.close()
print("FAILURES:", errors or "none")
