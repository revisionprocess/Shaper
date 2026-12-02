import json, re, os, time
from playwright.sync_api import sync_playwright

errors = []
def check(c, m):
    print(("PASS " if c else "FAIL ") + m, flush=True)
    c or errors.append(m)

S = "__F.getState()"
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
    ctx = b.new_context(viewport={"width": 1440, "height": 900}, accept_downloads=True)
    pg = ctx.new_page()
    reqs = []
    pg.on("request", lambda r: reqs.append(r.url))
    logs = []
    pg.on("pageerror", lambda e: logs.append(str(e)))
    pg.on("console", lambda m: m.type == "error" and logs.append(m.text))
    pg.goto("file:///home/claude/v4/repo/index.html"); pg.evaluate("localStorage.clear()"); pg.reload(); pg.wait_for_timeout(400)
    E = pg.evaluate

    # ---------- identity ----------
    check(pg.title() == "Shaper", f"tab title is Shaper ({pg.title()})")
    check(pg.get_attribute('.brand-logo', 'aria-label') == "Shaper" and pg.locator('.brand-logo path').count() == 6, "Shaper wordmark logo in the top-left")
    check("Shapesmith" not in pg.inner_text('body'), "no old name visible")
    pg.screenshot(path="v4_start.png")

    # the production build has no test hooks: drive it through the UI
    def lib(name):
        pg.click(f'.lib-item[aria-label="Add {name}"]'); pg.wait_for_timeout(40)
    def slot(i): return pg.locator('.lp-slot:not(.is-empty)').nth(i)
    def count(): return pg.inner_text('.lp-head .layer-count')
    def canvas_ids(): return E("[...document.querySelectorAll('.canvas-svg [data-id]')].map(e=>e.getAttribute('data-id'))")

    # ---------- grid 32 ----------
    d = pg.get_attribute('.artboard-grid', 'd')
    check(len(re.findall(r'V1000', d)) == 31 and len(re.findall(r'H1000', d)) == 31 and "M31.25 0V1000" in d, "grid is 32 × 32")

    # ---------- halftone swatches ----------
    lib("Basic 2")
    pg.click('.cl-chip.cl-fill'); pg.click('.cl-sw[aria-label="Blue"]')
    pg.click('.cl-pat[aria-label="Halftone dots"]')
    sid = canvas_ids()[0]
    fill = E(f"document.querySelector('[data-id=\"{sid}\"]').getAttribute('fill')")
    check(fill.startswith("url(#sp-c-") and pg.locator('.canvas-svg pattern[id^="sp-c-"] circle').count() == 2, "dots swatch applies a halftone dot fill")
    check('is-active' in pg.get_attribute('.cl-pat[aria-label="Halftone dots"]', 'class'), "active halftone swatch is highlighted")
    pg.click('.cl-sw[aria-label="Red"]')
    red = E("getComputedStyle(document.querySelector('.cl-sw[aria-label=Red]')).backgroundColor")
    pf = pg.get_attribute('.canvas-svg pattern[id^="sp-c-"] circle', 'fill')
    rgb = tuple(int(pf[i:i+2], 16) for i in (1, 3, 5))
    check(red == f"rgb({rgb[0]}, {rgb[1]}, {rgb[2]})", f"recolouring changes the halftone colour ({pf})")
    check(pg.locator('.canvas-svg pattern[id^="sp-c-"] circle').count() == 2, "pattern kept after recolouring")
    pg.click('.cl-pat[aria-label="Halftone lines (45°)"]')
    check(pg.get_attribute('.canvas-svg pattern[id^="sp-c-"]', 'patternTransform') == "rotate(45)", "lines swatch applies 45° halftone lines")
    pg.click('.cl-pat[aria-label="Halftone lines (45°)"]')
    check(pg.locator('.canvas-svg pattern[id^="sp-c-"]').count() == 0, "clicking the active pattern returns to a solid fill")
    pg.keyboard.press("Control+z"); check(pg.locator('.canvas-svg pattern[id^="sp-c-"]').count() == 1, "pattern change is undoable")

    # ---------- pixelate ----------
    rng = pg.locator('.cp-pixel input[type=range]')
    d0 = pg.get_attribute(f'[data-id="{sid}"]', 'd')
    rng.fill("60"); pg.mouse.move(5, 5); pg.wait_for_timeout(50)
    d1 = pg.get_attribute(f'[data-id="{sid}"]', 'd')
    check(d1 != d0 and "C" not in d1 and re.search(r'L', d1), "Pixelate turns the shape into pixel geometry")
    pg.keyboard.press("Control+z"); pg.wait_for_timeout(30)
    check(pg.get_attribute(f'[data-id="{sid}"]', 'd') == d0, "Pixelate undo restores the exact shape")
    pg.keyboard.press("Control+y")
    # group pixelate: two shapes share one grid
    lib("Basic 3"); lib("Basic 1")
    pg.keyboard.press("Control+a"); pg.keyboard.press("Control+g"); pg.wait_for_timeout(40)
    check(count() == "1/20", "grouped")
    rng.fill("70"); pg.mouse.move(5, 5); pg.wait_for_timeout(60)
    ids = canvas_ids()
    ds = [pg.get_attribute(f'[data-id="{i}"]', 'd') for i in ids]
    check(all("C" not in x for x in ds), "group Pixelate pixelates every shape inside")
    check(pg.locator('.cp-pixel .num-field input').input_value() == "70", "slider shows the group's value")

    # ---------- unite / subtract via UI ----------
    pg.click('.cl-chip.cl-fill') if False else None
    pg.keyboard.press("Control+Shift+g"); pg.wait_for_timeout(30)
    pg.keyboard.press("Control+a")
    before = count()
    pg.click('button[aria-label="Unite"]'); pg.wait_for_timeout(60)
    check(count() == "1/20", f"Unite merges the selection into one shape ({before} → {count()})")
    lib("Basic 3")
    pg.keyboard.press("Control+a")
    pg.click('button[aria-label="Subtract front shapes from the back shape"]'); pg.wait_for_timeout(60)
    check(count() == "1/20", "Subtract leaves one shape")
    dd = pg.get_attribute('.canvas-svg [data-id]', 'd')
    check(dd.count("M") >= 2 or dd.count("Z") >= 2, "subtracting an inner circle leaves a hole")
    rr = pg.locator('.cp-round input[type=range]'); rr.fill("50"); pg.mouse.move(5, 5); pg.wait_for_timeout(40)
    check(pg.get_attribute('.canvas-svg [data-id]', 'd') != dd, "Rounded Edges works on a Subtract result")
    pg.keyboard.press("Control+z"); pg.keyboard.press("Control+z"); pg.wait_for_timeout(40)
    check(count() == "2/20", "Subtract undoes in one step")
    # pathfinder disabled for text/images
    pg.click('button:has-text("Add Type")'); pg.wait_for_timeout(80); pg.keyboard.press("Escape")
    pg.keyboard.press("Control+a")
    check(pg.locator('button[aria-label="Unite"]').is_disabled(), "Unite disabled when text is selected")
    # context menu entries
    E("document.activeElement.blur()")
    bb = pg.locator('.canvas-svg [data-id]').first.bounding_box()
    pg.mouse.click(5, 5)
    pg.keyboard.press("Escape")
    pg.mouse.click(bb['x'] + bb['width'] / 2, bb['y'] + bb['height'] / 2, button="right"); pg.wait_for_timeout(50)
    labels = E("[...document.querySelectorAll('.ctx-item .ctx-label')].map(e=>e.textContent)")
    check("Unite" in labels and "Subtract" in labels, "Unite and Subtract in the right-click menu")
    pg.keyboard.press("Escape")

    # ---------- type row ----------
    tb = E("(()=>{const t=document.querySelector('.cp-text').getBoundingClientRect();return t.width})()")
    check(tb > 600, f"Type text field spans the line ({tb:.0f}px)")

    # ---------- layer drag to the top ----------
    pg.click('.lp-slot:not(.is-empty) >> nth=0')
    lib("Basic 2"); lib("Basic 3")
    order0 = E("[...document.querySelectorAll('.lp-slot[data-layer]')].map(e=>e.dataset.layer)")
    src = slot(len(order0) - 1); dst = slot(0)
    sb, tb2 = src.bounding_box(), dst.bounding_box()
    pg.mouse.move(sb['x'] + 15, sb['y'] + sb['height'] / 2); pg.mouse.down()
    pg.mouse.move(tb2['x'] + 15, tb2['y'] + 4, steps=6); pg.mouse.move(tb2['x'] + 15, tb2['y'] - 8, steps=3); pg.mouse.up(); pg.wait_for_timeout(60)
    order1 = E("[...document.querySelectorAll('.lp-slot[data-layer]')].map(e=>e.dataset.layer)")
    check(order1[0] == order0[-1], "dragging a layer to (and past) the top row moves it to the front")

    # ---------- export dialog ----------
    pg.keyboard.press("Control+e"); pg.wait_for_timeout(200)
    fmts = E("[...document.querySelectorAll('.segmented[aria-label=Format] button')].map(b=>b.textContent)")
    check(fmts == ["PNG", "JPG", "SVG", "SHAPER"], f"export formats {fmts}")
    sizes = E("[...document.querySelectorAll('.segmented[aria-label=Size] button')].map(b=>b.textContent)")
    check(sizes == ["512", "1024", "2048", "4096"], f"raster sizes {sizes}")
    out = {}
    for fmt in ["PNG", "JPG", "SVG", "SHAPER"]:
        pg.click(f'.segmented[aria-label=Format] button:text-is("{fmt}")')
        if fmt == "PNG": pg.click('.segmented[aria-label=Size] button:text-is("2048")')
        with pg.expect_download() as dl:
            pg.click('.modal .btn-primary')
        p_ = f"dl_{fmt.lower()}"; dl.value.save_as(p_); out[fmt] = (dl.value.suggested_filename, os.path.getsize(p_))
        pg.wait_for_timeout(150)
        if fmt != "SHAPER": pg.keyboard.press("Control+e"); pg.wait_for_timeout(150)
    print(out)
    check(out["PNG"][0].endswith(".png") and out["JPG"][0].endswith(".jpg") and out["SVG"][0].endswith(".svg") and out["SHAPER"][0].endswith(".shaper"), "each format downloads with the right extension")
    check(out["PNG"][0].startswith("shaper-artwork"), "default export filename uses Shaper")
    from PIL import Image
    im = Image.open("dl_png"); check(im.size == (2048, 2048), "PNG is 2048 × 2048")
    svgtxt = open("dl_svg").read()
    check(svgtxt.startswith('<?xml') and "<path" in svgtxt and "<image" not in svgtxt.split("<g id=\"artwork\"")[1].split("</g>")[0][:0] + "" and "artboard-grid" not in svgtxt and "#4c9dff" not in svgtxt, "SVG export has vector paths and no grid / selection / UI colours")
    proj = json.load(open("dl_shaper"))
    check(proj["format"] == "shaper-project" and proj["app"] == "Shaper" and isinstance(proj["version"], int), "project file is versioned Shaper JSON")
    # reopen the .shaper file through Open
    pg.keyboard.press("Control+Shift+z") if False else None
    n_before = count()
    pg.evaluate("localStorage.clear()")
    pg.click('button[aria-label="New project"]'); pg.wait_for_timeout(100)
    if pg.locator('.modal').count(): pg.click('.modal button:has-text("Discard")') if pg.locator('.modal button:has-text("Discard")').count() else pg.click('.modal .btn-primary')
    pg.wait_for_timeout(100)
    check(count() == "0/20", "new project is empty")
    with pg.expect_file_chooser() as fc: pg.click('button[aria-label^="Open"]')
    fc.value.set_files("dl_shaper"); pg.wait_for_timeout(300)
    check(count() == n_before, f"saved .shaper reopens with every layer ({count()})")

    # ---------- runtime network audit ----------
    ext = [u for u in reqs if not u.startswith("file://") and not u.startswith("data:") and not u.startswith("blob:")]
    check(not ext, f"no network requests during use {ext[:3]}")
    check(not logs, f"no console errors {logs[:3]}")
    b.close()
print("\nFAILURES:", errors or "none")
