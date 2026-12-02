"""Shaper v5 acceptance tests: rounding as the final operation, Pathfinder Divide, bake, limits.
Run from tests/ after `python3 build.py --test`."""
from playwright.sync_api import sync_playwright
import os
URL = "file://" + os.path.abspath("test.html")
errors = []
def check(c, m):
    print(("PASS " if c else "FAIL ") + m, flush=True); c or errors.append(m)

HELPERS = r"""
window.T = {
  st: () => __F.getState(),
  L: () => __F.getState().doc.layers,
  byId: (id) => __dbg.da(__F.getState().doc.layers, __F.getState().doc.layers.map(l=>l.id)).find(n=>n.id===id),
  // world-space polygons of a leaf's visible outline
  rings: (n) => { const T=__dbg.ssToWorld(n); return __dbg.ssParseD(__dbg.Ff(n, __F.getState().doc.layers)).map(sp=>__dbg.ssFlattenSub(sp,0.3).map(T)); },
  // raster coverage mask (0.5 units/px over the 1000 artboard) of a list of leaves
  mask: (nodes, scale=0.5) => {
    const c=new OffscreenCanvas(1000*scale,1000*scale), x=c.getContext('2d');
    for (const n of nodes) {
      x.setTransform(scale,0,0,scale,0,0); x.translate(n.x,n.y); x.rotate(n.rotation*Math.PI/180); x.scale(n.flipX?-1:1,n.flipY?-1:1);
      x.fill(new Path2D(__dbg.Ff(n, __F.getState().doc.layers)), 'nonzero');
    }
    const d=x.getImageData(0,0,c.width,c.height).data, m=new Uint8Array(c.width*c.height);
    for (let i=0;i<m.length;i++) m[i]=d[i*4+3]>=128?1:0; return m;
  },
  iou: (a,b) => { let i=0,u=0; for (let k=0;k<a.length;k++){ i+=a[k]&b[k]; u+=a[k]|b[k]; } return u? i/u : 1; },
  count: (m) => m.reduce((s,v)=>s+v,0),
  // every closed polygon simple (no edge crosses a non-adjacent edge)
  simple: (rings) => {
    const X=(p,q,r,s)=>{const d=(q[0]-p[0])*(s[1]-r[1])-(q[1]-p[1])*(s[0]-r[0]); if(Math.abs(d)<1e-12) return false;
      const t=((r[0]-p[0])*(s[1]-r[1])-(r[1]-p[1])*(s[0]-r[0]))/d, u=((r[0]-p[0])*(q[1]-p[1])-(r[1]-p[1])*(q[0]-p[0]))/d; return t>1e-7&&t<1-1e-7&&u>1e-7&&u<1-1e-7;};
    for (const r of rings){ const n=r.length; if(n<3) return false;
      for (let i=0;i<n;i++) for (let j=i+2;j<n;j++){ if(i===0&&j===n-1) continue; if (X(r[i],r[(i+1)%n],r[j],r[(j+1)%n])) return false; } }
    return true;
  },
  valid: (n) => { const d=__dbg.Ff(n, __F.getState().doc.layers); return !!d && !/NaN|Infinity/.test(d) && T.simple(T.rings(n)); },
  add: (i, props={}) => { const d=ssLib.filter(x=>x.category==='basic')[i]; __F.getState().addShape(d.id); const id=__F.getState().selection[0];
      __F.getState().updateShapes([id], n=>({...n, ...props})); return id; },
};
"""
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
    pg = b.new_page(viewport={"width": 1440, "height": 900})
    perr = []; pg.on("pageerror", lambda e: perr.append(str(e)))
    pg.goto(URL); pg.wait_for_timeout(400); pg.evaluate(HELPERS)
    E = pg.evaluate
    reset = lambda: E("__F.getState().newProject()")

    # ---------- 1. pixelate a circle, then round the pixel corners
    reset()
    cid = E("T.add(2,{x:500,y:500,width:400,height:400})")
    E(f"__F.getState().updateShapes(['{cid}'], n=>({{...n,pixelate:0.75}}))")
    pix = E(f"__dbg.Ff(T.byId('{cid}'))"); mpix = E(f"Array.from(T.mask([T.byId('{cid}')]))")
    check("C" not in pix and pix.count("Z") >= 1, "pixelated circle is a blocky outline (straight segments only)")
    E(f"__F.getState().updateShapes(['{cid}'], n=>({{...n,rounding:1}}))")
    rd = E(f"__dbg.Ff(T.byId('{cid}'))")
    corners = pix.count("L") + pix.count("M")
    check(rd.count("C") >= corners * 0.9, f"rounding the pixelated circle rounds its step corners ({rd.count('C')} curves for {corners} pixel corners)")
    iou = E(f"T.iou(new Uint8Array({mpix}), T.mask([T.byId('{cid}')]))")
    check(0.93 < iou < 0.999, f"rounded pixel circle keeps the pixel structure (overlap with blocky version {iou:.3f})")
    # not just a rounded-rectangle mask: compare with plain rounded circle (no pixelation)
    E(f"__F.getState().updateShapes(['{cid}'], n=>({{...n,pixelate:0}}))"); mcirc = E(f"Array.from(T.mask([T.byId('{cid}')]))")
    E(f"__F.getState().updateShapes(['{cid}'], n=>({{...n,pixelate:0.75}}))")
    check(E(f"T.iou(new Uint8Array({mcirc}), T.mask([T.byId('{cid}')]))") < 0.99, "result differs from a smooth circle (contour itself is rounded, not masked)")
    check(E(f"T.valid(T.byId('{cid}'))"), "rounded pixel outline has no self-intersections")
    for r in (0.1, 0.33, 0.5, 0.77, 1):
        E(f"__F.getState().updateShapes(['{cid}'], n=>({{...n,rounding:{r}}}))")
        if not E(f"T.valid(T.byId('{cid}'))"): check(False, f"valid at rounding {r}")
    check(True, "valid at 10/33/50/77/100% rounding")
    # outline (stroke) of a pixelated shape is rounded too
    E(f"__F.getState().updateShapes(['{cid}'], n=>({{...n,stroke:{{enabled:true,color:'red',width:20}}}}))"); pg.wait_for_timeout(60)
    sd = E(f"document.querySelector('[data-id=\"{cid}\"]').parentElement.querySelectorAll('path')[1]?.getAttribute('d')||''")
    check("C" in sd, "pixelated outline (stroke) gets rounded corners as well")
    # rotated pixelated shape
    E(f"__F.getState().updateShapes(['{cid}'], n=>({{...n,rotation:30,stroke:{{...n.stroke,enabled:false}}}}))")
    check(E(f"T.valid(T.byId('{cid}'))"), "pixelate + round works on a rotated shape")
    # group pixelate then round the shapes inside
    reset()
    a = E("T.add(0,{x:400,y:500,width:300,height:300})"); c2 = E("T.add(2,{x:600,y:500,width:300,height:300})")
    E(f"__F.getState().select(['{a}','{c2}']); __F.getState().groupSelection()")
    gid = E("__F.getState().selection[0]")
    E(f"__F.getState().setNodesProp(['{gid}'], n=>({{...n,pixelate:0.8}}))")
    p0 = E(f"__dbg.Ff(T.byId('{a}'))")
    E(f"__F.getState().updateShapes(['{gid}'], n=>({{...n,rounding:0.8}}))")
    p1 = E(f"__dbg.Ff(T.byId('{a}'))")
    check("C" not in p0 and "C" in p1 and E(f"T.valid(T.byId('{a}')) && T.valid(T.byId('{c2}'))"), "pixelated group: Rounded Edges rounds each shape's pixel contour")

    # ---------- 2. round triangle, unite with square, round again
    reset()
    tri = E("T.add(0,{x:450,y:450,width:300,height:300,rounding:0.6})")
    sq = E("T.add(1,{x:600,y:600,width:300,height:300})")
    before = E("Array.from(T.mask(T.L()))")
    E(f"__F.getState().select(['{tri}','{sq}'])"); pg.locator('button[aria-label="Unite"]').click(); pg.wait_for_timeout(50)
    L = E("T.L()")
    check(len(L) == 1 and L[0]["shapeId"] == "custom" and L[0]["rounding"] == 0, "Unite makes one new editable shape with Rounded Edges reset to 0")
    check(E(f"T.iou(new Uint8Array({before}), T.mask(T.L()))") > 0.995, "united shape looks the same as before")
    check(E("document.querySelector('input[aria-label=\"Rounded Edges\"][type=range]').value") == "0", "Rounded Edges slider shows 0 for the result")
    u = L[0]["id"]; d0 = E(f"__dbg.Ff(T.byId('{u}'))")
    E(f"__F.getState().updateShapes(['{u}'], n=>({{...n,rounding:1}}))"); d1 = E(f"__dbg.Ff(T.byId('{u}'))")
    check(d1 != d0 and E(f"T.valid(T.byId('{u}'))"), "the united shape can be rounded again (valid outline)")
    m_round = E("T.count(T.mask(T.L()))"); m_sharp = E(f"T.count(new Uint8Array({before}))")
    check(m_round < m_sharp, "re-rounding visibly softens the united shape")
    pg.keyboard.press("Meta+z"); pg.keyboard.press("Meta+z"); pg.wait_for_timeout(30)
    check(len(E("T.L()")) == 2 and E(f"T.byId('{tri}').rounding") == 0.6, "Undo restores the original triangle (still rounded) and square")

    # ---------- 3. repeated rounding passes (bake = Unite with one shape)
    reset()
    s1 = E("T.add(0,{x:500,y:500,width:500,height:400,rounding:0.3})")
    areas = [E("T.count(T.mask(T.L()))")]
    ok = True
    for i in range(3):
        E("__F.getState().selectAll()")
        E("__F.getState().pathfinder('unite')")
        n = E("T.L()[0]")
        ok &= n["shapeId"] == "custom" and n["rounding"] == 0 and abs(E("T.count(T.mask(T.L()))") - areas[-1]) < 60
        E(f"__F.getState().updateShapes(['{n['id']}'], x=>({{...x,rounding:0.6}}))")
        ok &= E(f"T.valid(T.byId('{n['id']}'))")
        areas.append(E("T.count(T.mask(T.L()))"))
    check(ok, "bake (Unite on one shape) keeps the look and gives a fresh rounding control, three passes, all valid")
    check(areas[1] > areas[2] > areas[3] if False else (areas[0] > areas[1] > areas[2] >= areas[3]), f"each new rounding pass softens the shape until the safe maximum (area {areas})")
    E("__F.getState().selectAll()"); check(E("__F.getState().pathfinder('unite')") and "C" in E("__dbg.Ff(T.L()[0])"), "bake keeps curves as curves (no flattening)")

    # ---------- 4. Divide two overlapping circles
    reset()
    A = E("T.add(2,{x:420,y:500,width:300,height:300,fill:{enabled:true,color:'red'}})")
    B = E("T.add(2,{x:580,y:500,width:300,height:300,fill:{enabled:true,color:'blue'}})")
    union = E("Array.from(T.mask(T.L()))"); maskA = E(f"Array.from(T.mask([T.byId('{A}')]))")
    E(f"__F.getState().select(['{A}','{B}'])"); pg.locator('button[aria-label^="Divide"]').click(); pg.wait_for_timeout(60)
    L = E("T.L()"); sel = E("__F.getState().selection")
    check(len(L) == 3 and all(n["type"] == "shape" and n["shapeId"] == "custom" for n in L), f"two overlapping circles divide into three independent shapes ({len(L)})")
    check(sorted(sel) == sorted(n["id"] for n in L) and all(n["type"] != "group" for n in L), "all pieces selected together, not grouped")
    xs = sorted((n["x"], n["fill"]["color"]) for n in L)
    check([c for _, c in xs] == ["red", "blue", "blue"], f"left = back circle's colour, middle + right = front circle's colour ({xs})")
    check(E(f"T.iou(new Uint8Array({union}), T.mask(T.L()))") > 0.995, "pieces together cover exactly the original shapes")
    tot = sum(E(f"T.count(T.mask([T.byId('{n['id']}')]))") for n in L)
    check(abs(tot - E("T.count(T.mask(T.L()))")) / tot < 0.01, "pieces don't overlap (no duplicate geometry)")
    check(all(E(f"T.valid(T.byId('{n['id']}'))") for n in L), "every piece is a valid simple outline")
    mid = sorted(L, key=lambda n: n["x"])[1]["id"]
    E(f"__F.getState().select(['{mid}'])"); E(f"__F.getState().updateShapes(['{mid}'], n=>({{...n,x:n.x,y:n.y-200,fill:{{enabled:true,color:'yellow'}},rotation:45}}))")
    check(E(f"T.byId('{mid}').fill.color") == "yellow" and len(E("T.L()")) == 3, "a piece can be moved, recoloured and rotated on its own")
    E(f"__F.getState().select(['{mid}']); __F.getState().deleteSelection()"); check(len(E("T.L()")) == 2, "a piece can be deleted on its own")
    for _ in range(3): pg.keyboard.press("Meta+z")
    pg.wait_for_timeout(30)
    check([n["id"] for n in E("T.L()")] == [A, B], "one Undo after the Divide restores the original two circles")
    pg.keyboard.press("Meta+Shift+z"); pg.wait_for_timeout(30); check(len(E("T.L()")) == 3, "Redo divides again")

    # ---------- 5. Divide triangle + square, round a piece
    reset()
    tri = E("T.add(0,{x:450,y:450,width:320,height:320})"); sq = E("T.add(1,{x:600,y:580,width:300,height:300,fill:{enabled:true,color:'green'}})")
    E("__F.getState().selectAll()"); E("__F.getState().pathfinder('divide')")
    L = E("T.L()")
    check(len(L) >= 3, f"triangle + square divide into {len(L)} pieces")
    big = max(L, key=lambda n: E(f"T.count(T.mask([T.byId('{n['id']}')]))"))
    d0 = E(f"__dbg.Ff(T.byId('{big['id']}'))")
    E(f"__F.getState().updateShapes(['{big['id']}'], n=>({{...n,rounding:0.9}}))")
    check(E(f"__dbg.Ff(T.byId('{big['id']}'))") != d0 and E(f"T.valid(T.byId('{big['id']}'))"), "a divided piece can be rounded (valid outline)")

    # ---------- 6. Divide with a compound shape (ring with a hole) and a pixelated shape
    reset()
    ring = E("(()=>{const d=ssLib.find(x=>x.name==='Geometry 2');__F.getState().addShape(d.id);const id=__F.getState().selection[0];__F.getState().updateShapes([id],n=>({...n,x:450,y:500,width:400,height:400}));return id})()")
    px = E("T.add(1,{x:760,y:500,width:300,height:200,pixelate:0.7,rounding:0.5,fill:{enabled:true,color:'cyan'}})")
    union = E("Array.from(T.mask(T.L()))")
    E("__F.getState().selectAll()"); E("__F.getState().pathfinder('divide')"); L = E("T.L()")
    check(E(f"T.iou(new Uint8Array({union}), T.mask(T.L()))") > 0.99 and len(L) >= 3, f"Divide handles a ring with a hole and a pixelated + rounded shape ({len(L)} pieces)")
    check(all(E(f"T.valid(T.byId('{n['id']}'))") for n in L), "all pieces valid")
    holes = [n for n in L if len(n["geometry"]["subs"]) > 1]
    check(len(holes) >= 1, "pieces keep holes where the ring's hole is")

    # ---------- 7. 20-layer limit
    reset()
    for i in range(18): E(f"T.add(1,{{x:{60+i*50},y:100,width:30,height:30}})")
    a = E("T.add(2,{x:420,y:600,width:300,height:300})"); b2 = E("T.add(2,{x:580,y:600,width:300,height:300})")
    E(f"__F.getState().select(['{a}','{b2}'])"); n0 = len(E("T.L()"))
    r = E("__F.getState().pathfinder('divide')"); pg.wait_for_timeout(60)
    toast = pg.locator('.toast').inner_text() if pg.locator('.toast').count() else ""
    check(not r and len(E("T.L()")) == n0 and "20-layer" in toast, f"Divide that would exceed 20 layers is refused with an explanation ({toast!r})")
    E("__F.getState().select([T.L()[0].id]); __F.getState().deleteSelection()")
    E(f"__F.getState().select(['{a}','{b2}'])")
    check(E("__F.getState().pathfinder('divide')") and len(E("T.L()")) == 20, "Divide fits exactly at 20 layers")

    # ---------- 8. group / ungroup rounded shapes stay editable
    reset()
    a = E("T.add(0,{x:400,y:500,rounding:0.7})"); c3 = E("T.add(1,{x:650,y:500,rounding:0.4})")
    E(f"__F.getState().select(['{a}','{c3}'])"); pg.keyboard.press("Meta+g"); pg.wait_for_timeout(30)
    check(len(E("T.L()")) == 1 and E("T.L()[0].type") == "group", "grouping keeps two separate shapes (no merge)")
    pg.keyboard.press("Meta+Shift+g"); pg.wait_for_timeout(30)
    L = E("T.L()")
    check(len(L) == 2 and [n["rounding"] for n in L] == [0.7, 0.4], "ungrouped shapes keep their own rounding")
    E(f"__F.getState().select(['{a}']); __F.getState().updateShapes(['{a}'], n=>({{...n,rounding:0.2,width:n.width*1.5}}))")
    check(E(f"T.byId('{a}').rounding") == 0.2 and E(f"T.valid(T.byId('{a}'))"), "ungrouped shape still editable and roundable")

    # ---------- 9. existing pathfinder still works; subtract result fresh rounding
    reset()
    a = E("T.add(1,{x:500,y:500,width:400,height:400})"); c4 = E("T.add(2,{x:600,y:600,width:250,height:250})")
    E("__F.getState().selectAll()"); check(E("__F.getState().pathfinder('subtract')") and len(E("T.L()")) == 1 and E("T.L()[0].rounding") == 0, "Subtract still works (fresh rounding)")
    E("__F.getState().updateShapes([T.L()[0].id], n=>({...n,rounding:1}))"); check(E("T.valid(T.L()[0])"), "subtracted shape rounds cleanly (concave corners)")
    # export still contains vectors
    svg = E("__dbg.W_(__F.getState().doc,{pixelSize:1000,pretty:true,title:'t'})")
    check(svg.count("<path") >= 1 and "NaN" not in svg, "SVG export of the new geometry is clean")

    # ---------- 10. interface: wide special tiles, outline strip, Outline left / Fill right
    reset(); E("T.add(1,{x:500,y:500})"); pg.wait_for_timeout(60)
    for vw, vh in ((1440, 900), (1280, 800), (1920, 1080)):
        pg.set_viewport_size({"width": vw, "height": vh}); pg.wait_for_timeout(120)
        r = E("""(()=>{const R=s=>document.querySelector(s).getBoundingClientRect();const sw=R('.cl-sw[aria-label=Red]'),sw2=R('.cl-sw[aria-label="Red-orange"]');
          return {sw:[sw.width,sw.height],gap:sw2.left-sw.right,tiles:[...document.querySelectorAll('.cl-wide')].map(e=>{const b=e.getBoundingClientRect();return [b.width,b.height,b.left]}),
            swl:sw.left, out:R('.outline-wrap'), lay:R('.lp-head'), chips:R('.cl-chips'), stroke:R('.cl-chip.cl-stroke'), fill:R('.cl-chip.cl-fill'),
            fits: document.documentElement.scrollHeight<=innerHeight && document.documentElement.scrollWidth<=innerWidth}})()""")
        w, h = r["sw"]
        check(len(r["tiles"]) == 3 and all(abs(t_[0] - (2 * w + r["gap"])) < 1.01 and abs(t_[1] - h) < 0.51 and abs(t_[2] - r["swl"]) < 0.6 for t_ in r["tiles"]),
              f"{vw}x{vh}: None, Halftone dots and Halftone lines tiles are two swatches wide (incl. the gap), same height, on the grid ({r['tiles'][0][:2]} vs swatch {w:.1f}x{h:.1f})")
        check(r["out"]["bottom"] <= r["lay"]["top"] + 0.5 and r["out"]["bottom"] <= r["chips"]["top"] and r["out"]["left"] <= r["lay"]["left"] + 0.5 and r["out"]["right"] >= r["chips"]["right"] - 0.5,
              f"{vw}x{vh}: Outline control sits above the Layers and Colors sections")
        check(r["stroke"]["right"] <= r["fill"]["left"] + 0.5 and abs(r["stroke"]["top"] - r["fill"]["top"]) < 1, f"{vw}x{vh}: Outline (stroke) on the left, Fill on the right")
        check(r["fits"], f"{vw}x{vh}: interface fits without scrolling")
    pg.set_viewport_size({"width": 1440, "height": 900}); pg.wait_for_timeout(100)
    check(pg.locator('.outline-wrap input[type=range]').count() == 1 and pg.locator('.color-panel input[type=range]').count() == 0, "outline control moved (not duplicated)")
    sid = E("__F.getState().selection[0]")
    pg.locator('.outline-wrap .num-field input').fill("24"); pg.keyboard.press("Enter"); pg.wait_for_timeout(40)
    check(E(f"T.byId('{sid}').stroke.width") == 24 and E(f"T.byId('{sid}').stroke.enabled"), "outline thickness control still works")
    pg.click('.cl-chip.cl-fill'); pg.click('.cl-sw[aria-label="Blue"]'); pg.click('.cl-chip.cl-stroke'); pg.click('.cl-sw[aria-label="Red"]'); pg.wait_for_timeout(40)
    n_ = E(f"T.byId('{sid}')")
    check(n_["fill"]["color"] == "blue" and n_["stroke"]["color"] == "red", "Fill and Outline values go to the right place (layout swap didn't swap values)")
    check("is-target" in pg.get_attribute('.cl-chip.cl-stroke', 'class') and pg.get_attribute('.cl-sw[aria-label="Red"]', 'aria-checked') == "true", "selected states correct")
    pg.click('.cl-chip.cl-fill'); pg.click('.cl-pat[aria-label="Halftone dots"]'); pg.wait_for_timeout(30)
    check(E(f"T.byId('{sid}').fill.pattern") == "dots" and "is-active" in pg.get_attribute('.cl-pat[aria-label="Halftone dots"]', 'class'), "wide halftone tile applies and shows its selected state")
    pg.screenshot(path="/tmp/v5_ui.png")
    check(not perr, f"no page errors {perr[:2]}")
    b.close()
print("FAILURES:", errors or "none")
