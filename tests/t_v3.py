import json, re, math
from playwright.sync_api import sync_playwright

errors = []
def check(c, m):
    print(("PASS " if c else "FAIL ") + m, flush=True)
    c or errors.append(m)

S = "__F.getState()"
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])

    # ================= Layout at the three required sizes =================
    for (w, h) in [(1280, 800), (1440, 900), (1920, 1080)]:
        pg = b.new_page(viewport={"width": w, "height": h})
        pg.goto("file:///home/claude/v4/repo/tests/test.html"); pg.evaluate("localStorage.clear()"); pg.reload(); pg.wait_for_timeout(300)
        for i in range(20): pg.evaluate(f"{S}.addShape('v-basic-2')")
        r = pg.evaluate("""() => {
          const R = s => { const e = document.querySelector(s); if (!e) return null; const b = e.getBoundingClientRect(); return {x:b.x,y:b.y,r:b.right,b:b.bottom,w:b.width,h:b.height}; };
          const panels = {top: R('.topbar'), ctrl: R('.control-panel'), type: R('.type-bar'), left: R('.shape-panel'), work: R('.workspace'), layers: R('.layer-panel'), colors: R('.color-panel'), bottom: R('.bottombar')};
          const slots = [...document.querySelectorAll('.lp-slot')].map(e => e.getBoundingClientRect());
          const sw = [...document.querySelectorAll('.cl-sw')].map(e => e.getBoundingClientRect());
          const cp = document.querySelector('.control-panel');
          const art = document.querySelector('.canvas-svg rect[width="1000"]').getBoundingClientRect();
          return {panels, slots: slots.map(s=>({t:s.top,b:s.bottom,h:s.height})), sw: sw.map(s=>({t:s.top,b:s.bottom})), cpOver: cp.scrollWidth - cp.clientWidth,
                  lpSlots: R('.lp-slots'), clGrid: R('.cl-grid'), art: {cx:(art.left+art.right)/2, cy:(art.top+art.bottom)/2}, vh: innerHeight, vw: innerWidth };
        }""")
        P = r['panels']
        ov = []
        names = list(P)
        for i in range(len(names)):
            for j in range(i + 1, len(names)):
                a, c = P[names[i]], P[names[j]]
                if a['x'] < c['r'] - 0.5 and c['x'] < a['r'] - 0.5 and a['y'] < c['b'] - 0.5 and c['y'] < a['b'] - 0.5: ov.append((names[i], names[j]))
        check(not ov, f"{w}x{h}: no panel overlaps {ov}")
        check(P['ctrl']['y'] < P['work']['y'] and P['ctrl']['w'] >= w - 1, f"{w}x{h}: control panel spans the top")
        tb = pg.evaluate("(()=>{const b=document.querySelector('.type-bar').getBoundingClientRect(),c=document.querySelector('.control-panel').getBoundingClientRect(),t=document.querySelector('.cp-text').getBoundingClientRect();return [b.top>=c.bottom-0.5, b.width, t.width]})()")
        check(tb[0] and tb[1] >= w - 1 and tb[2] > 500, f"{w}x{h}: Type has its own full-width line below the controls (text field {tb[2]:.0f}px)")
        check(P['left']['r'] <= P['work']['x'] + 0.5 and P['work']['r'] <= P['layers']['x'] + 0.5 and P['layers']['r'] <= P['colors']['x'] + 0.5, f"{w}x{h}: left | canvas | layers | colors order")
        check(r['cpOver'] <= 0, f"{w}x{h}: control panel fits without scrolling (overflow {r['cpOver']})")
        check(len(r['slots']) == 20 and all(s['b'] <= r['lpSlots']['b'] + 0.5 and s['t'] >= r['lpSlots']['y'] - 0.5 and s['h'] >= 14 for s in r['slots']) and r['lpSlots']['b'] <= r['vh'], f"{w}x{h}: all 20 layer positions visible (min slot {min(s['h'] for s in r['slots']):.1f}px)")
        check(len(r['sw']) == 23 and all(s['b'] <= r['vh'] - 28 for s in r['sw']), f"{w}x{h}: all 20 colours + none + 2 halftones visible without scrolling")
        wc = (P['work']['x'] + P['work']['r']) / 2; hc = (P['work']['y'] + P['work']['b']) / 2
        check(abs(r['art']['cx'] - wc) < 2 and abs(r['art']['cy'] - hc) < 2, f"{w}x{h}: canvas centred in workspace")
        check(pg.inner_text('.lp-head .layer-count') == "20/20", f"{w}x{h}: layer count prominent 20/20")
        pg.screenshot(path=f"acc_{w}.png")
        pg.close()

    pg = b.new_page(viewport={"width": 1440, "height": 900})
    pg.set_default_timeout(8000)
    logs = []
    pg.on("pageerror", lambda e: logs.append(str(e)))
    pg.on("console", lambda m: m.type == "error" and logs.append(m.text))
    pg.goto("file:///home/claude/v4/repo/tests/test.html"); pg.evaluate("localStorage.clear()"); pg.reload(); pg.wait_for_timeout(400)
    E = pg.evaluate
    def reset(): E(f"{S}.newProject()"); pg.wait_for_timeout(30)
    top = lambda: E(f"{S}.doc.layers.map(n=>n.id)")
    count = lambda: pg.inner_text('.lp-head .layer-count')
    def node(i): return E(f"(()=>{{const f=(l)=>{{for(const n of l){{if(n.id==='{i}')return n;if(n.children){{const r=f(n.children);if(r)return r}}}}}};return f({S}.doc.layers)}})()")
    def vb(ids): return E(f"__dbg.ssVisibleBounds({S}.doc.layers, {json.dumps(ids)})")

    # ================= Shape panel & library =================
    cats = E("[...document.querySelectorAll('.lib-header')].map(h=>[h.childNodes[1].textContent, +h.querySelector('.muted').textContent])")
    check(cats == [["Basic", 3], ["Geometry", 14], ["Stars", 11], ["Edges", 10], ["Complex", 30], ["Organic", 10], ["Repeats", 6], ["Extra", 84]], f"categories & counts {cats}")
    for hdr in pg.query_selector_all('.lib-header[aria-expanded="false"]'): hdr.click()
    n_items = E("document.querySelectorAll('.lib-item').length")
    check(n_items == 168, f"all shapes listed (165 supplied + 3 added Geometry) = {n_items}")
    empty = E("[...document.querySelectorAll('.lib-item path')].filter(p=>!p.getAttribute('d')||p.getBBox().width<1).length")
    check(empty == 0, "every library thumbnail renders")
    sp_text = E("document.querySelector('.shape-panel').innerText")
    check("Add Type" in sp_text and "Add Image" in sp_text and not pg.query_selector('.shape-panel input, .shape-panel .num-field, .shape-panel .swatch'), "shape panel only adds objects (no modification controls)")
    basics = E("[...document.querySelectorAll('.lib-section')][0].querySelectorAll('.lib-item').length")
    check(basics == 3, "Basic has exactly 3 shapes")
    order = E("ssLib.filter(d=>d.category==='extra').slice(0,12).map(d=>d.name)") if False else None

    # every supplied shape: add, recolour, round, 0% exact, holes kept
    ids_all = E("ssLib.map(d=>d.id)")
    bad_render, bad_color, not_round, bad_zero = [], [], [], []
    for k in range(0, len(ids_all), 18):
        reset()
        chunk = ids_all[k:k + 18]
        E(f"{json.dumps(chunk)}.forEach(id=>{S}.addShape(id))")
        pg.wait_for_timeout(30)
        before = E(f"""{S}.doc.layers.map(n=>{{const el=document.querySelector('[data-id="'+n.id+'"]');const bb=el.getBBox();return [n.id,n.shapeId,el.getAttribute('d'),bb.width>1&&bb.height>1]}})""")
        E(f"""{S}.updateShapes({S}.doc.layers.map(n=>n.id),q=>({{...q,fill:{{enabled:true,color:'red'}},rounding:0.6}}))"""); pg.wait_for_timeout(40)
        mid = E(f"""{S}.doc.layers.map(n=>{{const el=document.querySelector('[data-id="'+n.id+'"]');return [el.getAttribute('fill'),el.getAttribute('d')]}})""")
        E(f"""{S}.updateShapes({S}.doc.layers.map(n=>n.id),q=>({{...q,rounding:0}}))"""); pg.wait_for_timeout(40)
        after = E(f"""{S}.doc.layers.map(n=>document.querySelector('[data-id="'+n.id+'"]').getAttribute('d'))""")
        res = [[b0[1], b0[3], m0[0], m0[1] != b0[2], a0 == b0[2], bool(re.search('NaN|Infinity', m0[1]))] for b0, m0, a0 in zip(before, mid, after)]
        for sid, ok, fill, changed, zero, nan in res:
            ok or bad_render.append(sid)
            fill.upper() == E("ssLibData && f1.find(c=>c.key==='red').hex").upper() or bad_color.append(sid)
            (changed and not nan) or not_round.append(sid)
            zero or bad_zero.append(sid)
    check(not bad_render, f"all 168 shapes render as native vectors {bad_render[:5]}")
    check(not bad_color, f"every shape can be recoloured {bad_color[:5]}")
    smooth_ok = E("['v-basic-3','v-geometry-2','v-complex-4','v-complex-17','v-complex-19','v-complex-29','v-organic-1','v-organic-2','v-organic-5','v-organic-6','v-organic-7','v-extra-2','v-extra-8','v-extra-11','v-extra-12','v-extra-52','v-extra-79','v-extra-80','v-extra-81']")
    unexpected = [x for x in not_round if x not in smooth_ok]
    check(not unexpected, f"every shape with corners responds to Rounded Edges (unchanged: {len(not_round)} already-smooth; unexpected {unexpected})")
    check(not bad_zero, f"0% restores the exact original geometry for every shape {bad_zero[:5]}")
    # holes kept: ring & camera (Extra 32) keep inner hole at 100%
    reset(); E(f"{S}.addShape('v-extra-32')"); i = top()[0]
    E(f"{S}.updateShapes(['{i}'],q=>({{...q,rounding:1,x:500,y:500}}))")
    hole = E(f"(()=>{{const el=document.querySelector('[data-id=\"{i}\"]');const m=el.getScreenCTM();const s=el.ownerSVGElement;let pt=s.createSVGPoint();const d=el.getAttribute('d');return d.split('M').length-1}})()")
    check(hole >= 2, f"compound shape keeps its hole contour at 100% ({hole} subpaths)")

    # ================= Rounded Edges control =================
    reset(); E(f"{S}.addShape('v-stars-11')"); E(f"{S}.addShape('v-geometry-9')")
    a, c = top()
    E(f"{S}.updateShapes(['{a}'],q=>({{...q,rounding:0.2}}))")
    E(f"{S}.select(['{a}','{c}'])")
    rng = pg.locator('.cp-round input[type=range]')
    check(not rng.is_disabled(), "Rounded Edges slider enabled for shapes")
    rng.fill("70"); pg.mouse.move(5, 5)
    check(abs(node(a)['rounding'] - .7) < 1e-9 and abs(node(c)['rounding'] - .7) < 1e-9, "slider applies to each selected shape")
    E(f"{S}.undo()"); check(abs(node(a)['rounding'] - .2) < 1e-9 and node(c).get('rounding', 0) == 0, "one undo restores each shape's own value")
    E(f"{S}.redo()")
    E(f"{S}.groupSelection()"); g = E(f"{S}.selection[0]")
    rng.fill("40"); pg.mouse.move(5, 5)
    check(abs(node(a)['rounding'] - .4) < 1e-9 and 'rounding' not in node(g), "group: rounds its shapes, not the group box")
    pg.click('button[aria-label="Add Type"]') if False else None
    # disabled for text/images
    E(f"{S}.addText()"); pg.wait_for_timeout(60); pg.keyboard.press("Enter")
    check(rng.is_disabled(), "Rounded Edges disabled for text")
    # export uses rounded geometry
    E(f"{S}.select(['{g}'])")
    svg = E(f"__dbg.W_({S}.doc,{{pixelSize:300,background:null}})")
    dcan = pg.get_attribute(f'[data-id="{a}"]', 'd')
    check(dcan in svg, "SVG export contains the exact rounded path")
    proj = E(f"JSON.stringify(__dbg.iv({S}.doc,'T'))")
    back = E(f"(()=>{{const r=__dbg.uv({json.dumps(proj)});return r.ok?r.doc.layers.find(n=>n.type==='group').children.find(n=>n.id==='{a}').rounding:r.error}})()")
    check(abs(back - .4) < 1e-9, "rounding survives save and reopen")

    # ================= Grid =================
    reset()
    check(pg.locator('.grid-toggle').count() == 1, "grid toggle in canvas workspace")
    tb = pg.locator('.grid-toggle').bounding_box(); wb = pg.locator('.workspace').bounding_box()
    check(tb['x'] + tb['width'] > wb['x'] + wb['width'] - 20 and tb['y'] < wb['y'] + 20, "toggle sits in the upper-right corner")
    on = E(f"{S}.grid")
    if not on: pg.click('.grid-toggle')
    d = pg.get_attribute('.artboard-grid', 'd')
    vs = re.findall(r'M([\d.]+) 0V1000', d); hs = re.findall(r'M0 ([\d.]+)H1000', d)
    check(len(vs) == 31 and len(hs) == 31 and all(abs(float(v) - 1000 * (k + 1) / 32) < 0.01 for k, v in enumerate(vs)), "32 × 32 equal cells (31 interior lines each way + canvas edge)")
    order_ok = E("(()=>{const g=document.querySelector('.artboard-grid');const art=[...document.querySelectorAll('.canvas-svg [data-id]')];return g.getAttribute('pointer-events')==='none'})()")
    check(order_ok, "grid is non-interactive")
    E(f"{S}.addShape('v-basic-2')"); sq = top()[0]
    E(f"{S}.updateShapes(['{sq}'],q=>({{...q,width:600,height:600,fill:{{enabled:true,color:'black'}}}}))")
    check(E("(()=>{const g=document.querySelector('.artboard-grid'),s=document.querySelector('.canvas-svg [data-id]');return !!(s.compareDocumentPosition(g)&Node.DOCUMENT_POSITION_FOLLOWING)})()"), "grid drawn above the artwork")
    # pixel check: grid line visible on white and on black
    pg.mouse.move(5, 5); pg.wait_for_timeout(80)
    shot = pg.screenshot(path="grid_check.png")
    vis = E("""(async()=>{const s=document.querySelector('.canvas-svg');const g=document.querySelector('.artboard-grid');const m=g.getScreenCTM();
       const P=(x,y)=>{const p=new DOMPoint(x,y).matrixTransform(m);return [p.x,p.y]};return {line:P(1000*4/32,50),off:P(1000*4/32+12,50),lineB:P(1000*16/32,505),offB:P(1000*16/32+12,505)}})()""")
    from PIL import Image
    im = Image.open("grid_check.png").convert("RGB")
    px = lambda p: im.getpixel((int(p[0]), int(p[1])))
    def ldiff(a, o):
        ref = px(o)
        return max(sum(abs(x - y) for x, y in zip(im.getpixel((int(a[0]) + k, int(a[1]))), ref)) for k in (-1, 0, 1))
    dw = ldiff(vis['line'], vis['off']); db = ldiff(vis['lineB'], vis['offB'])
    check(dw > 20 and db > 20, f"grid lines actually visible on white ({dw}) and over a black shape ({db})")
    check(dw < 200, f"grid stays subtle on white ({dw})")
    # click through grid selects the shape
    E(f"{S}.clearSelection()"); bbx = pg.locator(f'[data-id="{sq}"]').bounding_box()
    pg.mouse.click(bbx['x'] + bbx['width'] / 2, bbx['y'] + bbx['height'] / 2)
    check(E(f"{S}.selection") == [sq], "selecting through the grid works")
    svg = E(f"__dbg.W_({S}.doc,{{pixelSize:100,background:'white'}})")
    check("artboard-grid" not in svg and svg.count('<path') == 1, "grid never exported")
    check(count() == "1/20", "grid not a layer")
    pg.click('.grid-toggle'); check(pg.locator('.artboard-grid').count() == 0 and "off" in pg.inner_text('.grid-toggle').lower(), "toggle hides the grid immediately")
    pg.click('.grid-toggle'); check(pg.locator('.artboard-grid').count() == 1, "toggle shows the grid again")

    # ================= Align =================
    reset()
    E(f"{S}.addShape('v-basic-1')"); E(f"{S}.addShape('v-basic-2')"); E(f"{S}.addShape('v-stars-2')")
    t, s_, st = top()
    E(f"{S}.updateShapes(['{t}'],q=>({{...q,x:300,y:250,rotation:30}}))")
    E(f"{S}.updateShapes(['{s_}'],q=>({{...q,x:650,y:700,width:100,height:150,rotation:45}}))")
    E(f"{S}.updateShapes(['{st}'],q=>({{...q,x:500,y:450,rotation:10}}))")
    E(f"{S}.select(['{s_}'])"); pg.wait_for_timeout(30)
    check(pg.get_attribute('.cp-seg button[aria-checked="true"]', 'data-tip').startswith("Align to the canvas"), "single object defaults to Align to Canvas")
    pg.click('button[aria-label="Align left"]'); check(abs(vb([s_])['x']) < .05, "single rotated object aligns its visible edge to canvas left")
    E(f"{S}.select(['{t}','{s_}','{st}'])"); pg.wait_for_timeout(30)
    check("selection" in pg.get_attribute('.cp-seg button[aria-checked="true"]', 'data-tip'), "multiple objects default to Align to Selection")
    U = vb([t, s_, st])
    pg.click('button[aria-label="Align bottom"]')
    check(all(abs(vb([i])['y'] + vb([i])['h'] - (U['y'] + U['h'])) < .05 for i in (t, s_, st)), "multi align bottom to selection bounds")
    rot = [node(i)['rotation'] for i in (t, s_, st)]; wh = [(node(i)['width'], node(i)['height']) for i in (t, s_, st)]
    check(rot == [30, 45, 10] and top() == [t, s_, st], "alignment keeps size, rotation and order")
    pg.click('.cp-seg button:text-is("Canvas")'); pg.click('button[aria-label="Align right"]')
    check(all(abs(vb([i])['x'] + vb([i])['w'] - 1000) < .05 for i in (t, s_, st)), "multi + Align to Canvas aligns each object to the canvas")
    E(f"{S}.select(['{t}','{st}'])"); E(f"{S}.groupSelection()"); grp = E(f"{S}.selection[0]")
    rel = (node(t)['x'] - node(st)['x'])
    E(f"{S}.select(['{grp}','{s_}'])"); pg.wait_for_timeout(30); pg.click('button[aria-label="Align horizontal centres"]')
    gb, sb = vb([grp]), vb([s_])
    check(abs((gb['x'] + gb['w'] / 2) - (sb['x'] + sb['w'] / 2)) < .05 and abs(node(t)['x'] - node(st)['x'] - rel) < 1e-9, "group aligns as one unit")
    E(f"{S}.select(['{s_}'])"); pg.wait_for_timeout(30); pg.click('.cp-seg button:text-is("Selection")')
    check(pg.locator('button[aria-label="Align left"]').is_disabled(), "Align to Selection with one object is disabled (nothing to align to)")

    # ================= Rotation snapping =================
    reset(); E(f"{S}.addShape('v-basic-2')"); sq = top()[0]; pg.wait_for_timeout(50)
    hnd = pg.locator('[data-handle="rotate"], [data-handle="rot"]').first
    hb = hnd.bounding_box() if hnd.count() else None
    if hb:
        bb = pg.locator(f'[data-id="{sq}"]').bounding_box(); cx, cy = bb['x'] + bb['width'] / 2, bb['y'] + bb['height'] / 2
        def drag_to(ang, alt=False):
            r = 150
            pg.mouse.move(hb['x'] + hb['width'] / 2, hb['y'] + hb['height'] / 2); pg.mouse.down()
            if alt: pg.keyboard.down("Alt")
            for k in range(1, 6):
                a2 = math.radians(-90 + ang * k / 5); pg.mouse.move(cx + r * math.cos(a2), cy + r * math.sin(a2))
            pg.mouse.up()
            if alt: pg.keyboard.up("Alt")
        drag_to(31); r1 = node(sq)['rotation']
        check(abs(r1 % 22.5) < 1e-6 or abs(r1 % 22.5 - 22.5) < 1e-6, f"rotation snaps to 22.5° ({r1})")
        E(f"{S}.updateShapes(['{sq}'],q=>({{...q,rotation:0}}))"); pg.wait_for_timeout(30); hb = hnd.bounding_box()
        drag_to(31, alt=True); r2 = node(sq)['rotation']
        check(abs(r2 % 22.5) > 0.5, f"Alt/Option gives free rotation ({r2:.2f})")
    else:
        check(False, "rotate handle found")

    # ================= Groups: letters & counting =================
    reset()
    for k in range(6): E(f"{S}.addShape('v-basic-2')")
    ids = top()
    E(f"{S}.select({json.dumps(ids[:2])})"); E(f"{S}.groupSelection()")
    E(f"{S}.select({json.dumps(ids[2:4])})"); E(f"{S}.groupSelection()")
    tags = E(f"{S}.doc.layers.filter(n=>n.type==='group').map(n=>n.tag)")
    check(sorted(tags) == ["A", "B"] and count() == "4/20", f"groups get A, B and count as one layer each ({tags}, {count()})")
    ui_tags = E("[...document.querySelectorAll('.lp-tag')].map(e=>e.textContent)")
    check(sorted(ui_tags) == ["A", "B"], f"letters shown on group thumbnails {ui_tags}")
    gA = E(f"{S}.doc.layers.find(n=>n.tag==='A').id")
    E(f"{S}.select([{S}.doc.layers.find(n=>n.tag==='B').id])"); E(f"{S}.duplicateSelection()")
    tags = E(f"{S}.doc.layers.filter(n=>n.type==='group').map(n=>n.tag)")
    check(sorted(tags) == ["A", "B", "C"], f"duplicate group receives the next letter ({tags})")
    E(f"{S}.select([{S}.doc.layers.find(n=>n.tag==='B').id])"); E(f"{S}.deleteSelection()")
    check(E(f"{S}.doc.layers.find(n=>n.id==='{gA}').tag") == "A" and sorted(E(f"{S}.doc.layers.filter(n=>n.type==='group').map(n=>n.tag)")) == ["A", "C"], "letters stay consistent while groups exist")
    thumbs_ok = E("(()=>{const g=[...document.querySelectorAll('.lp-slot')].find(s=>s.querySelector('.lp-tag'));return g.querySelectorAll('.lt-svg path').length})()")
    check(thumbs_ok == 2, f"group thumbnail is a composite of its contents ({thumbs_ok} shapes)")
    names = E("document.querySelector('.layer-panel').innerText")
    check("Square" not in names and not pg.query_selector('.layer-panel input'), "no layer names or renaming in the layer panel")
    # 2 → group → 1 ; 5 → group all → 1
    reset(); E(f"{S}.addShape('v-basic-1')"); E(f"{S}.addShape('v-basic-1')"); check(count() == "2/20", "two objects 2/20")
    E(f"{S}.selectAll()"); E(f"{S}.groupSelection()"); check(count() == "1/20", "grouped 1/20")
    reset(); [E(f"{S}.addShape('v-basic-1')") for _ in range(5)]; check(count() == "5/20", "five 5/20")
    E(f"{S}.selectAll()"); E(f"{S}.groupSelection()"); check(count() == "1/20", "group all five 1/20")
    # ungroup over limit
    reset()
    for k in range(19): E(f"{S}.addShape('v-basic-1')")
    E(f"{S}.select({S}.doc.layers.slice(-3).map(n=>n.id))"); E(f"{S}.groupSelection()")
    for k in range(3): E(f"{S}.addShape('v-basic-1')")
    check(count() == "20/20", "filled to 20/20")
    E(f"{S}.select([{S}.doc.layers.find(n=>n.type==='group').id])"); E(f"{S}.ungroupSelection()")
    check(count() == "20/20" and "Can't ungroup" in (E(f"{S}.toast?.message") or ""), "ungroup over limit blocked with explanation")
    # layer panel interactions: select, multi-select, drag reorder, visibility
    reset(); [E(f"{S}.addShape('{sid}')") for sid in ('v-basic-1', 'v-basic-2', 'v-basic-3')]
    L = top()
    slots = pg.locator('.lp-slot:not(.is-empty)')
    slots.nth(0).click(); check(E(f"{S}.selection") == [L[2]], "click selects (top slot = front layer)")
    slots.nth(2).click(modifiers=["Shift"]); check(sorted(E(f"{S}.selection")) == sorted(L), "shift-click range multi-select")
    slots.nth(1).click(modifiers=["Control"]); check(len(E(f"{S}.selection")) == 2, "ctrl-click toggles")
    check(pg.locator('.lp-slot.is-selected').count() == 2, "selected layers highlighted")
    slots.nth(0).drag_to(slots.nth(2), target_position={"x": 20, "y": slots.nth(2).bounding_box()['height'] - 2})
    check(top()[0] == L[2], f"drag-and-drop reorders (front → back) {top()}")
    pg.locator('.lp-slot:not(.is-empty)').nth(0).hover(); pg.locator('.lp-slot:not(.is-empty)').nth(0).locator('.lp-btn').first.click()
    check(E(f"{S}.doc.layers.filter(n=>!n.visible).length") == 1, "visibility toggle in layer panel")

    # ================= Color panel =================
    reset(); E(f"{S}.addShape('v-basic-2')"); sq = top()[0]; E(f"{S}.select(['{sq}'])")
    pg.click('.cl-chip.cl-fill'); pg.click('.cl-sw[aria-label="Blue"]')
    check(node(sq)['fill'] == {"enabled": True, "color": "blue"}, "fill colour applied")
    check(pg.get_attribute('.cl-sw[aria-label="Blue"]', 'class').count('is-active') == 1, "active colour indicated")
    pg.click('.cl-chip.cl-stroke'); check('is-target' in pg.get_attribute('.cl-chip.cl-stroke', 'class'), "outline target indicated")
    pg.click('.cl-sw[aria-label="Red"]'); n = node(sq)
    check(n['stroke']['enabled'] and n['stroke']['color'] == 'red' and n['fill']['color'] == 'blue', "outline colour applied separately")
    wf = pg.locator('.outline-bar .num-field input'); wf.fill("20"); wf.press("Enter")
    check(node(sq)['stroke']['width'] == 20, "outline thickness")
    pg.click('.cl-sw.cl-none'); check(not node(sq)['stroke']['enabled'], "no outline")
    pg.click('.cl-chip.cl-fill'); pg.click('.cl-sw.cl-none'); check(not node(sq)['fill']['enabled'], "no fill")
    E(f"{S}.clearSelection()"); pg.wait_for_timeout(30)
    check("Canvas" in pg.inner_text('.color-panel'), "nothing selected → colours apply to canvas")
    pg.click('.cl-sw[aria-label="Black"]'); check(E(f"{S}.doc.background") == 'black', "canvas background colour")
    E(f"{S}.undo()")

    # ================= Type controls =================
    reset(); pg.click('button:has-text("Add Type")'); pg.wait_for_timeout(120)
    check(E("document.activeElement.classList.contains('cp-text')"), "Add Type focuses the text field in the control panel")
    pg.keyboard.type("Black Ops"); pg.keyboard.press("Enter")
    tx = top()[0]; check(node(tx)['text'] == "Black Ops", "text edited")
    pg.select_option('.cp-font', 'cursive'); check(node(tx)['font'] == 'cursive', "font choice")
    check(E("[...document.querySelectorAll('.cp-font option:not([disabled])')].map(o=>o.textContent)") == ["Serif", "Sans Serif", "Cursive"], "exactly three fonts")
    sz = pg.locator('.cp-size input'); sz.fill("120"); sz.press("Enter"); check(node(tx)['fontSize'] == 120, "font size")
    pg.click('.caps-toggle'); check(pg.get_attribute('.canvas-svg [data-text]','data-text') == "BLACK OPS" and node(tx)['text'] == "Black Ops", "All Caps keeps original")
    pg.click('.caps-toggle'); check(pg.get_attribute('.canvas-svg [data-text]','data-text') == "Black Ops", "All Caps reversible")
    pg.click('.cl-sw[aria-label="Red"]'); check(node(tx)['color'] == 'red', "text colour from colour panel")
    r = pg.locator(f'rect[data-id="{tx}"]').bounding_box(); E(f"{S}.clearSelection()")
    pg.mouse.dblclick(r['x'] + r['width'] / 2, r['y'] + r['height'] / 2); pg.wait_for_timeout(60)
    check(E("document.activeElement.classList.contains('cp-text')"), "double-click text edits it")
    pg.keyboard.press("Escape")
    proj = E(f"JSON.stringify(__dbg.iv({S}.doc,'T'))")
    back = E(f"(()=>{{const r=__dbg.uv({json.dumps(proj)});return r.ok?r.doc.layers[0]:r.error}})()")
    check(back['text'] == "Black Ops" and back['font'] == 'cursive', "text editable after save/reopen")

    # ================= Opacity across types =================
    reset(); E(f"{S}.addShape('v-basic-2')"); E(f"{S}.addText()"); pg.wait_for_timeout(50); pg.keyboard.press("Enter")
    with pg.expect_file_chooser() as fc: pg.click('button:has-text("Add Image")')
    fc.value.set_files("assets/transparent.png"); pg.wait_for_timeout(300)
    E(f"{S}.select({S}.doc.layers.slice(0,2).map(n=>n.id))"); E(f"{S}.groupSelection()")
    E(f"{S}.selectAll()"); pg.locator('.cp-opacity input[type=range]').fill("40"); pg.mouse.move(5, 5)
    ops = E(f"(()=>{{const o=[];const f=l=>l.forEach(n=>n.children?f(n.children):o.push(n.opacity));f({S}.doc.layers);return o}})()")
    check(ops == [0.4, 0.4, 0.4], f"opacity applies to group (shape + text) and image {ops}")
    check(pg.locator('.cp-round input[type=range]').is_disabled() is False, "rounding available when a shape is in the selection")

    # ================= Context menu commands =================
    reset(); E(f"{S}.addShape('v-stars-2')"); i = top()[0]; pg.wait_for_timeout(30)
    bb = pg.locator(f'[data-id="{i}"]').bounding_box()
    w0 = node(i)['width']
    pg.mouse.click(bb['x'] + bb['width'] / 2, bb['y'] + bb['height'] / 2, button="right")
    labels = E("[...document.querySelectorAll('.ctx-item .ctx-label')].map(e=>e.textContent)")
    need = ["Copy", "Paste", "Cut", "Duplicate", "Group", "Ungroup", "Shrink 50%", "Grow 50%", "Delete"]
    check(all(x in labels for x in need), "context menu has all required commands")
    pg.click('.ctx-item:has(.ctx-label:text-is("Shrink 50%"))'); check(abs(node(i)['width'] - w0 / 2) < 1e-9, "Shrink 50%")

    # ================= Legacy project compatibility =================
    legacy = {"format": "shapesmith-project", "version": 1, "name": "Old", "artboard": {"size": 1000, "background": "white"},
              "layers": [{"type": "shape", "id": "a", "name": "Star", "shapeId": "star-5", "x": 500, "y": 500, "width": 300, "height": 300, "rotation": 0, "flipX": False, "flipY": False,
                          "fill": {"enabled": True, "color": "black"}, "stroke": {"enabled": False, "color": "black", "width": 8}, "opacity": 1, "cornerRadius": 0, "visible": True, "locked": False},
                         {"type": "group", "id": "g", "name": "G", "visible": True, "locked": False, "children": [
                             {"type": "shape", "id": "b", "name": "Sq", "shapeId": "square", "x": 200, "y": 200, "width": 100, "height": 100, "rotation": 0, "flipX": False, "flipY": False,
                              "fill": {"enabled": True, "color": "red"}, "stroke": {"enabled": False, "color": "black", "width": 8}, "opacity": 1, "cornerRadius": 25, "visible": True, "locked": False}]}]}
    r = E(f"(()=>{{const r=__dbg.uv({json.dumps(json.dumps(legacy))});if(!r.ok)return r.error;{S}.loadProject(r.doc,r.name);return 'ok'}})()")
    pg.wait_for_timeout(50)
    check(r == 'ok' and pg.locator('.canvas-svg [data-id="a"]').count() == 1 and pg.get_attribute('.canvas-svg [data-id="b"]', 'd').count('C') == 4, "older projects open; legacy shapes render and keep corner rounding")
    check(E(f"{S}.doc.layers[1].tag") == "A", "old groups receive a letter")

    check(not logs, f"no console errors {logs[:3]}")
    b.close()
print("\nFAILURES:", errors or "none")
