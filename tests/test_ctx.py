import sys, re, json
from playwright.sync_api import sync_playwright

URL = "file:///home/claude/v4/repo/" + (sys.argv[1] if len(sys.argv) > 1 else "tests/test.html")
errors = []

SHAPES_JS = """() => [...document.querySelectorAll('.canvas-svg [data-id]')].map(e => {
  const b = e.getBBox(); const r = e.getBoundingClientRect();
  return {id: e.getAttribute('data-id'), t: e.getAttribute('transform'), w: b.width, h: b.height,
          cx: r.x + r.width/2, cy: r.y + r.height/2, fill: e.getAttribute('fill')};
})"""

def parse(t):
    n = list(map(float, re.findall(r'-?[\d.]+(?:e-?\d+)?', t)))
    return dict(x=n[0], y=n[1], rot=n[2], sx=n[3], sy=n[4])

def check(cond, msg):
    print(("PASS " if cond else "FAIL ") + msg)
    if not cond: errors.append(msg)

with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
    pg = b.new_page(viewport={"width": 1400, "height": 860})
    logs = []
    pg.on("pageerror", lambda e: logs.append(str(e)))
    pg.on("console", lambda m: m.type == "error" and logs.append(m.text))
    pg.goto(URL); pg.evaluate("localStorage.clear()"); pg.reload(); pg.wait_for_timeout(400)
    shapes = lambda: pg.evaluate(SHAPES_JS)
    count = lambda: pg.inner_text('.lp-head .layer-count')
    menu = lambda: pg.query_selector('.ctx-menu[role=menu]:not(.ctx-flyout)')
    def items():
        return pg.evaluate("""() => [...document.querySelectorAll('.ctx-menu:not(.ctx-flyout) .ctx-item')].map(e => ({
          label: e.querySelector('.ctx-label').textContent, sc: e.querySelector('.ctx-shortcut')?.textContent || '',
          dis: e.classList.contains('is-disabled')}))""")
    def item(label): return next((i for i in items() if i['label'] == label), None)
    def click_item(label):
        pg.click(f'.ctx-menu:not(.ctx-flyout) .ctx-item:has(.ctx-label:text-is("{label}"))'); pg.wait_for_timeout(60)
    def rclick(x, y): pg.mouse.click(x, y, button="right"); pg.wait_for_timeout(80)
    def key(k): pg.keyboard.press(k); pg.wait_for_timeout(40)
    def add(n):
        pg.click(f'.lib-item[aria-label="Add {n}"]'); pg.wait_for_timeout(50)
    def drag(fx, fy, tx, ty):
        pg.mouse.move(fx, fy); pg.mouse.down(); pg.mouse.move((fx+tx)/2, (fy+ty)/2, steps=4); pg.mouse.move(tx, ty, steps=4); pg.mouse.up(); pg.wait_for_timeout(50)
    def by_id(i): return next(s for s in shapes() if s['id'] == i)
    def ctrl(k): key("Control+" + k)

    # --- setup: three shapes spread apart
    add("Basic 3"); s = shapes()[-1]; drag(s['cx'], s['cy'], s['cx'] - 150, s['cy'] - 100)
    add("Basic 2"); s = shapes()[-1]; drag(s['cx'], s['cy'], s['cx'] + 150, s['cy'] - 100)
    add("Geometry 9"); s = shapes()[-1]; drag(s['cx'], s['cy'], s['cx'], s['cy'] + 120)
    sh = shapes(); check(len(sh) == 3, f"3 shapes created ({count()})")
    circle, square, star = sh

    # default browser menu suppressed + custom menu at cursor
    pg.mouse.click(260, 60)  # nothing
    rclick(circle['cx'], circle['cy'])
    m = menu(); check(m is not None, "menu opens on right-click shape")
    bb = m.bounding_box(); check(abs(bb['x'] - circle['cx']) < 2 and bb['y'] >= 0 and bb['y'] + bb['height'] <= 860 and bb['y'] <= circle['cy'] <= bb['y'] + bb['height'], "menu opens at the cursor and stays inside the window")
    sel = pg.evaluate("__F.getState().selection")
    check(sel == [circle['id']], f"right-click selects unselected object {sel}")
    labels = [i['label'] for i in items()]
    check(labels == ["Cut","Copy","Paste","Duplicate","Group","Ungroup","Unite","Subtract","Divide","Shrink 50%","Grow 50%","Flip Horizontal","Flip Vertical","Rotate 90° Clockwise","Rotate 90° Counterclockwise","Bring to Front","Bring Forward","Send Backward","Send to Back","Lock","Delete"], "menu item order")
    check(pg.eval_on_selector_all('.ctx-menu .ctx-sep', 'e=>e.length') == 5, "5 dividers -> 6 sections")
    check(item("Paste")['dis'] and item("Group")['dis'] and item("Ungroup")['dis'], "Paste/Group/Ungroup disabled for single obj, empty clipboard")
    check(item("Bring to Front")['dis'] is False and item("Send to Back")['dis'] is True, "arrange enabled state reflects z-order (circle is bottom)")
    check(item("Copy")["sc"] == "Ctrl+C", f"shortcut shown: {item('Copy')['sc']!r}")
    pg.screenshot(path="shot_object_menu.png")

    # escape closes
    key("Escape"); check(menu() is None, "Escape closes menu")
    check(len(pg.query_selector_all('.lp-slot.is-selected')) == 1, "Escape in menu did not clear selection (global shortcut blocked)")
    # outside click closes
    rclick(circle['cx'], circle['cy']); pg.mouse.click(260, 60); pg.wait_for_timeout(50); check(menu() is None, "outside click closes menu")

    # --- grow / shrink single, anchored at center
    before = parse(by_id(circle['id'])['t']); w0 = by_id(circle['id'])['w']
    rclick(circle['cx'], circle['cy']); click_item("Grow 50%"); check(menu() is None, "executing command closes menu")
    after = parse(by_id(circle['id'])['t']); w1 = by_id(circle['id'])['w']
    check(abs(w1 / w0 - 1.5) < 1e-3 and abs(after['x'] - before['x']) < 1e-6 and abs(after['y'] - before['y']) < 1e-6, f"grow 1.5x anchored at center ({w0}->{w1})")
    ctrl("z"); check(abs(by_id(circle['id'])['w'] - w0) < 1e-6, "grow is one undo step")
    ctrl("y"); check(abs(by_id(circle['id'])['w'] - w1) < 1e-6, "redo grow")
    c = by_id(circle['id']); rclick(c['cx'], c['cy']); click_item("Shrink 50%")
    check(abs(by_id(circle['id'])['w'] - w1 * 0.5) < 1e-6, "shrink 0.5x")
    ctrl("z")

    # --- multi selection: select all, right-click within selection preserves it
    pg.mouse.click(260, 60)  # click empty to deselect (bottom bar?)
    ctrl("a"); n_sel = len(pg.query_selector_all('.lp-slot.is-selected')); check(n_sel == 3, "select all 3")
    sq = by_id(square['id']); rclick(sq['cx'], sq['cy'])
    check(len(pg.query_selector_all('.lp-slot.is-selected')) == 3, "right-click inside multi-selection preserves it")
    check(not item("Group")['dis'], "Group enabled for multi selection")
    pre = {s['id']: parse(s['t']) for s in shapes()}; prew = {s['id']: s['w'] for s in shapes()}
    xs = [p['x'] for p in pre.values()]; ys = [p['y'] for p in pre.values()]
    click_item("Shrink 50%")
    post = {s['id']: parse(s['t']) for s in shapes()}
    # bounding center from shapes boxes approx: check relative vectors scaled 0.5
    ids = list(pre)
    v0 = (pre[ids[1]]['x'] - pre[ids[0]]['x'], pre[ids[1]]['y'] - pre[ids[0]]['y'])
    v1 = (post[ids[1]]['x'] - post[ids[0]]['x'], post[ids[1]]['y'] - post[ids[0]]['y'])
    check(abs(v1[0] - v0[0] * 0.5) < 1e-6 and abs(v1[1] - v0[1] * 0.5) < 1e-6, "multi shrink preserves relative positions (scaled)")
    check(all(abs(by_id(i)['w'] - prew[i] * 0.5) < 1e-6 for i in ids), "multi shrink scales each object")
    ctrl("z"); check(all(abs(parse(by_id(i)['t'])['x'] - pre[i]['x']) < 1e-9 for i in ids), "multi shrink single undo")

    # rotate 90 cw multi
    sq = by_id(square['id']); rclick(sq['cx'], sq['cy']); click_item("Rotate 90° Clockwise")
    post = {s['id']: parse(s['t']) for s in shapes()}
    check(all(abs(((post[i]['rot'] - pre[i]['rot']) % 360) - 90) < 1e-6 for i in ids), "rotate cw +90 each")
    ctrl("z")
    sq = by_id(square['id']); rclick(sq['cx'], sq['cy']); click_item("Rotate 90° Counterclockwise")
    post = {s['id']: parse(s['t']) for s in shapes()}
    check(all(abs(((post[i]['rot'] - pre[i]['rot']) % 360) - 270) < 1e-6 for i in ids), "rotate ccw -90 each")
    ctrl("z")
    sq = by_id(square['id']); rclick(sq['cx'], sq['cy']); click_item("Flip Horizontal")
    post = {s['id']: parse(s['t']) for s in shapes()}
    check(all(post[i]['sx'] == -pre[i]['sx'] for i in ids), "flip horizontal multi")
    ctrl("z")
    sq = by_id(square['id']); rclick(sq['cx'], sq['cy']); click_item("Flip Vertical")
    post = {s['id']: parse(s['t']) for s in shapes()}
    check(all(post[i]['sy'] == -pre[i]['sy'] for i in ids), "flip vertical multi")
    ctrl("z")

    # --- group
    sq = by_id(square['id']); rclick(sq['cx'], sq['cy']); click_item("Group")
    rows = pg.evaluate("__F.getState().doc.layers.map(n=>n.type)")
    check("group" in rows, f"group created {rows}")
    sq = by_id(square['id']); rclick(sq['cx'], sq['cy'])
    check(not item("Ungroup")['dis'] and item("Group")['dis'], "Ungroup enabled / Group disabled for single group")
    click_item("Grow 50%")
    post = {s['id']: parse(s['t']) for s in shapes()}
    v2 = (post[ids[1]]['x'] - post[ids[0]]['x'], post[ids[1]]['y'] - post[ids[0]]['y'])
    check(abs(v2[0] - v0[0] * 1.5) < 1e-6, "grow on group scales children proportionally")
    ctrl("z")
    # copy/paste group
    sq = by_id(square['id']); rclick(sq['cx'], sq['cy']); click_item("Copy")
    rclick(sq['cx'], sq['cy']); check(not item("Paste")['dis'], "Paste enabled after copy"); click_item("Paste")
    sh2 = shapes(); check(len(sh2) == 6, f"paste group -> 6 shapes ({count()})")
    orig = [s for s in sh2 if s['id'] in ids]; new = [s for s in sh2 if s['id'] not in ids]
    po = sorted([parse(s['t']) for s in orig], key=lambda p: (p['x'])); pn = sorted([parse(s['t']) for s in new], key=lambda p: (p['x']))
    check(all(abs(n['x'] - o['x'] - 20) < 1e-6 and abs(n['y'] - o['y'] - 20) < 1e-6 for o, n in zip(po, pn)), "paste offset by 20 and keeps layout")
    check(sorted(s['fill'] for s in orig) == sorted(s['fill'] for s in new), "paste preserves fills")
    rows = pg.evaluate("__F.getState().doc.layers.map(n=>n.type)")
    check(rows.count("group") == 2, "pasted object is a group")
    ctrl("z"); check(len(shapes()) == 3, "paste single undo")
    # duplicate
    sq = by_id(square['id']); rclick(sq['cx'], sq['cy']); click_item("Duplicate")
    check(len(shapes()) == 6, "duplicate group"); ctrl("z")
    # cut
    sq = by_id(square['id']); rclick(sq['cx'], sq['cy']); click_item("Cut")
    check(len(shapes()) == 0, "cut removes"); ctrl("z"); check(len(shapes()) == 3, "cut single undo")
    # ungroup
    sq = by_id(square['id']); rclick(sq['cx'], sq['cy']); click_item("Ungroup")
    rows = pg.evaluate("__F.getState().doc.layers.map(n=>n.type)")
    check("group" not in rows and len(pg.query_selector_all('.lp-slot.is-selected')) == 3, "ungroup keeps children selected")

    # --- arrange single (circle bottom -> front)
    pg.keyboard.press("Escape")
    c = by_id(circle['id']); rclick(c['cx'], c['cy']); click_item("Bring to Front")
    order = [s['id'] for s in shapes()]; check(order[-1] == circle['id'], "bring to front")
    c = by_id(circle['id']); rclick(c['cx'], c['cy'])
    check(item("Bring to Front")['dis'] and item("Bring Forward")['dis'] and not item("Send Backward")['dis'], "arrange states after front")
    click_item("Send Backward"); order = [s['id'] for s in shapes()]; check(order[1] == circle['id'], "send backward")
    c = by_id(circle['id']); rclick(c['cx'], c['cy']); click_item("Send to Back"); check(shapes()[0]['id'] == circle['id'], "send to back")
    c = by_id(circle['id']); rclick(c['cx'], c['cy']); click_item("Bring Forward"); check(shapes()[1]['id'] == circle['id'], "bring forward")

    # --- lock / unlock
    c = by_id(circle['id']); rclick(c['cx'], c['cy']); click_item("Lock")
    check(len(pg.query_selector_all('.lp-slot.is-locked')) == 1, "lock")
    c = by_id(circle['id']); rclick(c['cx'], c['cy'])
    check(item("Unlock") is not None and not item("Unlock")['dis'], "right-click locked shows Unlock")
    check(item("Delete")['dis'] and item("Grow 50%")['dis'], "modify commands disabled on locked")
    click_item("Unlock"); check(len(pg.query_selector_all('.lp-slot.is-locked')) == 0, "unlock")
    ctrl("z"); check(len(pg.query_selector_all('.lp-slot.is-locked')) == 1, "unlock undo"); ctrl("y")
    # multi lock
    ctrl("a"); sq = by_id(square['id']); rclick(sq['cx'], sq['cy']); click_item("Lock")
    check(len(pg.query_selector_all('.lp-slot.is-locked')) == 3, "lock multi in one step")
    ctrl("z"); check(len(pg.query_selector_all('.lp-slot.is-locked')) == 0, "lock multi single undo")

    # --- layers panel right-click
    pg.keyboard.press("Escape")
    idx = len(pg.evaluate("__F.getState().doc.layers")) - 1 - pg.evaluate(f"__F.getState().doc.layers.findIndex(n=>n.id==='{square['id']}')")
    row = pg.query_selector_all('.lp-slot:not(.is-empty)')[idx]; bb = row.bounding_box()
    rclick(bb['x'] + 60, bb['y'] + 10); check(menu() is not None, "menu in layers panel")
    sel = pg.evaluate("__F.getState().selection")
    check(sel == [square['id']], "layers right-click selects row")
    click_item("Delete"); check(len(shapes()) == 2, "delete from layers menu"); ctrl("z")

    # --- empty artboard menu
    rclick(circle['cx'] - 120, circle['cy'] + 300 if circle['cy'] + 300 < 700 else 650)
    labels = [i['label'] for i in items()]
    check(labels == ["Paste", "Select All", "Background Color"], f"empty menu items {labels}")
    pg.hover('.ctx-item:has(.ctx-label:text-is("Background Color"))'); pg.wait_for_timeout(80)
    fly = pg.query_selector('.ctx-flyout'); check(fly is not None, "background flyout opens on hover")
    pg.screenshot(path="shot_empty_menu.png")
    pg.click('.ctx-flyout .swatch[aria-label="Blue"]'); pg.wait_for_timeout(50)
    bgfill = pg.evaluate("document.querySelectorAll('.canvas-svg g > rect')[1].getAttribute('fill')")
    check(bgfill.lower() == "#2c6bd1" and menu() is None, f"background set ({bgfill})")
    ctrl("z"); check(pg.evaluate("document.querySelectorAll('.canvas-svg g > rect')[1].getAttribute('fill')").lower() == "#ffffff", "background undo")
    rclick(60 + 300, 790); click_item("Select All"); check(len(pg.query_selector_all('.lp-slot.is-selected')) == 3, "select all from empty menu")

    # --- keyboard navigation
    rclick(300, 790)
    key("ArrowDown"); key("ArrowDown")
    act = pg.evaluate("document.querySelector('.ctx-item.is-active .ctx-label')?.textContent")
    check(act == "Select All", f"arrow nav skips disabled Paste? active={act}")
    key("ArrowDown"); key("ArrowRight"); pg.wait_for_timeout(50)
    foc = pg.evaluate("document.activeElement?.getAttribute('aria-label')")
    check(pg.query_selector('.ctx-flyout') is not None and foc == "White", f"ArrowRight opens flyout & focuses current ({foc})")
    key("ArrowDown"); key("ArrowRight"); key("Enter")
    bgfill = pg.evaluate("document.querySelectorAll('.canvas-svg g > rect')[1].getAttribute('fill')")
    check(bgfill.upper() == "#C9C9C9" and menu() is None, f"keyboard chose swatch ({bgfill})")
    ctrl("z")
    c = by_id(circle['id']); rclick(c['cx'], c['cy']); key("ArrowDown"); key("ArrowDown")
    check(pg.evaluate("document.querySelector('.ctx-item.is-active .ctx-label')?.textContent") == "Copy", "keyboard nav object menu")
    key("End"); check(pg.evaluate("document.querySelector('.ctx-item.is-active .ctx-label')?.textContent") == "Delete", "End key")
    key("Enter"); check(len(shapes()) == 2, "Enter executes"); ctrl("z")

    # --- viewport clamping
    rclick(1115, 826); bb = menu().bounding_box()
    check(bb["x"] + bb["width"] <= 1400 and bb["y"] + bb["height"] <= 860 and bb['x'] >= 0 and bb['y'] >= 0, f"menu clamped in viewport {bb}")
    check(bb['y'] + bb['height'] <= 826.5, "menu flips upward near bottom")
    key("Escape")
    row = pg.query_selector('.cl-sw'); rb = row.bounding_box(); rclick(1392, rb['y'] + 4)
    if menu() is None:
        row = pg.query_selector('.lp-slot:not(.is-empty)'); rb = row.bounding_box(); rclick(rb['x'] + rb['width'] - 4, rb['y'] + 4)
    bb = menu().bounding_box()
    check(bb['x'] + bb['width'] <= 1400 and bb['x'] < 1392, f"menu flips left at right edge {bb}")
    key("Escape")
    pg.set_viewport_size({"width": 1400, "height": 300}); pg.wait_for_timeout(150)
    cb = pg.query_selector('.canvas-svg').bounding_box(); rclick(cb['x'] + 40, cb['y'] + cb['height'] - 5)
    pg.screenshot(path="shot_short.png"); bb = menu().bounding_box()
    check(bb['y'] >= 0 and bb['y'] + bb['height'] <= 300, f"short viewport clamped {bb}")
    key("Escape"); pg.set_viewport_size({"width": 1400, "height": 860}); pg.wait_for_timeout(100)

    # --- 20 object limit
    for _ in range(17): add("Basic 3")
    check(count().startswith("20"), f"at limit {count()}")
    c = by_id(circle['id']); rclick(c['cx'], c['cy'])
    check(item("Duplicate")['dis'], "Duplicate disabled at limit")
    click_item("Copy"); c = by_id(circle['id']); rclick(c['cx'], c['cy'])
    check(item("Paste")['dis'], "Paste disabled at limit")
    tip = pg.get_attribute('.ctx-item:has(.ctx-label:text-is("Paste"))', 'data-tip'); check("20" in (tip or ""), f"disabled reason {tip}")
    pg.click('.ctx-item:has(.ctx-label:text-is("Paste"))', force=True); pg.wait_for_timeout(50)
    check(count().startswith("20") and menu() is not None, "clicking disabled does nothing")
    key("Escape"); ctrl("v"); check(count().startswith("20"), "keyboard paste still enforces limit")
    # delete one then duplicate allowed
    c = by_id(circle['id']); rclick(c['cx'], c['cy']); click_item("Delete")
    sq = by_id(square['id']); rclick(sq['cx'], sq['cy']); check(not item("Duplicate")['dis'], "duplicate enabled at 19")
    click_item("Duplicate"); check(count().startswith("20"), "duplicate to 20")
    pg.screenshot(path="shot_final.png")

    check(not logs, f"no console errors {logs}")
    b.close()
print("\nFAILURES:", errors if errors else "none")
