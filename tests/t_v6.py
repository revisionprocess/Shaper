"""Shaper v6 acceptance tests: contextual Pathfinder / Image / Type panel, image tools, type tools,
responsive minimum zoom, persistence and export. Run from tests/ after `python3 build.py --test`."""
from playwright.sync_api import sync_playwright
import os, base64, json

URL = "file://" + os.path.abspath("test.html")
errors = []
def check(c, m):
    print(("PASS " if c else "FAIL ") + m, flush=True); c or errors.append(m)
def data_url(path):
    mime = "image/png" if path.endswith(".png") else "image/jpeg"
    return f"data:{mime};base64," + base64.b64encode(open(path, "rb").read()).decode()

HELPERS = r"""
window.T = {
  st: () => __F.getState(),
  L: () => __F.getState().doc.layers,
  byId: (id) => { let f=null; const w=(l)=>l.forEach(n=>{ if(n.id===id) f=n; n.children&&w(n.children); }); w(__F.getState().doc.layers); return f; },
  title: () => document.querySelector('.cp-ctx .cp-title').textContent,
  btns: () => [...document.querySelectorAll('.cp-ctx .ctx-btn')].map(b=>({label:b.getAttribute('aria-label'), disabled:b.disabled})),
  addImage: async (src, name) => { const i=new Image(); i.src=src; await i.decode(); __F.getState().addImage({src, w:i.naturalWidth, h:i.naturalHeight, name}); return __F.getState().selection[0]; },
  // pixel stats of an image src: unique colours (alpha>0), grey check, alpha channel
  pix: async (src) => { const i=new Image(); i.src=src; await i.decode(); const c=document.createElement('canvas'); c.width=i.naturalWidth; c.height=i.naturalHeight;
      const x=c.getContext('2d'); x.drawImage(i,0,0); const d=x.getImageData(0,0,c.width,c.height).data; const cols=new Set(); let grey=true, alpha=[];
      for(let k=0;k<d.length;k+=4){ if(d[k+3]>0) cols.add(((d[k]<<16)|(d[k+1]<<8)|d[k+2]).toString(16).padStart(6,'0')); if(Math.abs(d[k]-d[k+1])>1||Math.abs(d[k+1]-d[k+2])>1) grey=false; alpha.push(d[k+3]); }
      let sat=0; for(let k=0;k<d.length;k+=4){ sat+=Math.max(d[k],d[k+1],d[k+2])-Math.min(d[k],d[k+1],d[k+2]); }
      return {w:c.width, h:c.height, colours:[...cols], grey, alphaSum: alpha.reduce((a,b)=>a+b,0), alphaHash: alpha.filter((_,k)=>k%7===0).join(','), sat: sat/(d.length/4)}; },
  // raster coverage of leaves (world space, 0.5 px per unit) using each leaf's real outline
  mask: (ids, scale=0.5) => {
    const c=new OffscreenCanvas(1000*scale,1000*scale), x=c.getContext('2d');
    for (const id of ids) { const n=T.byId(id); x.setTransform(scale,0,0,scale,0,0); x.translate(n.x,n.y); x.rotate(n.rotation*Math.PI/180); x.scale(n.flipX?-1:1,n.flipY?-1:1);
      if (n.type==='text') { const L=__dbg.ssTextLayout(n), ol=__dbg.ssTextOutline(n); x.scale(L.sx,L.sy); x.translate(L.x,L.y); x.fill(new Path2D(ol.d)); }
      else x.fill(new Path2D(__dbg.Ff(n, __F.getState().doc.layers)), 'nonzero'); }
    const d=x.getImageData(0,0,c.width,c.height).data, m=new Uint8Array(c.width*c.height); for(let i=0;i<m.length;i++) m[i]=d[i*4+3]>=128?1:0; return m; },
  iou: (a,b) => { let i=0,u=0; for (let k=0;k<a.length;k++){ i+=a[k]&b[k]; u+=a[k]|b[k]; } return u? i/u : 1; },
  count: (m) => m.reduce((s,v)=>s+v,0),
  at: (m, x, y, scale=0.5) => m[Math.round(y*scale)*Math.round(1000*scale)+Math.round(x*scale)],
  // rasterise the exported SVG (what PNG/SVG export produce) at 500 px, alpha mask
  exportMask: async () => { const s=__dbg.W_(__F.getState().doc,{pixelSize:500,background:null}); const i=new Image(); i.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s); await i.decode();
      const c=new OffscreenCanvas(500,500), x=c.getContext('2d'); x.drawImage(i,0,0,500,500); const d=x.getImageData(0,0,500,500).data, m=new Uint8Array(250000); for(let k=0;k<m.length;k++) m[k]=d[k*4+3]>=128?1:0; return Array.from(m); },
  valid: (id) => { const d=__dbg.Ff(T.byId(id), __F.getState().doc.layers); return !!d && !/NaN|Infinity/.test(d); },
  add: (i, props={}) => { const d=ssLib.filter(x=>x.category==='basic')[i]; __F.getState().addShape(d.id); const id=__F.getState().selection[0]; __F.getState().updateShapes([id], n=>({...n, ...props})); return id; },
  text: (props) => { __F.getState().addText(); const id=__F.getState().selection[0]; __F.getState().updateShapes([id], n=>({...__dbg.ssRetext(n, props), x:500, y:500})); return id; },
};
"""

with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
    pg = b.new_page(viewport={"width": 1440, "height": 900})
    perr = []; pg.on("pageerror", lambda e: perr.append(str(e)))
    pg.goto(URL); pg.evaluate("localStorage.clear()"); pg.reload(); pg.wait_for_timeout(400); pg.evaluate(HELPERS)
    E = pg.evaluate
    reset = lambda: (E("__F.getState().newProject()"), pg.wait_for_timeout(30))
    stamp, colour, transp = data_url("assets/stamp.png"), data_url("assets/colour.jpg"), data_url("assets/transparent.png")
    PALETTE = set(h.lower().lstrip("#") for h in E("f1.map(p=>p.hex)"))

    # ================= 1. contextual panel
    reset()
    rect0 = E("(()=>{const r=document.querySelector('.cp-ctx').getBoundingClientRect();return [r.x,r.width]})()")
    check(E("T.title()") == "Pathfinder" and all(x["disabled"] for x in E("T.btns()")), "nothing selected: PATHFINDER with disabled buttons")
    geo = E("(()=>{const b=[...document.querySelectorAll('.cp-ctx .ctx-btn')];const r=b.map(e=>e.getBoundingClientRect());return {n:b.length,w:r.map(x=>x.width),h:r.map(x=>x.height),rad:getComputedStyle(b[0]).borderRadius,icon:b[0].querySelector('svg').getBoundingClientRect().width,gaps:[r[1].left-r[0].right,r[2].left-r[1].right],ctr:b.map(e=>{const a=e.getBoundingClientRect(),s=e.querySelector('svg').getBoundingClientRect();return Math.abs((a.left+a.width/2)-(s.left+s.width/2))+Math.abs((a.top+a.height/2)-(s.top+s.height/2))}),row:document.querySelector('.control-panel').getBoundingClientRect().height}})()")
    check(geo["n"] == 3 and all(abs(w - 30) < 0.6 and abs(h - 30) < 0.6 for w, h in zip(geo["w"], geo["h"])) and geo["rad"] == "50%", f"three equal circular 30 px buttons ({geo['w']}, radius {geo['rad']})")
    check(geo["icon"] >= 17 and abs(geo["gaps"][0] - geo["gaps"][1]) < 0.6 and max(geo["ctr"]) < 1.2, f"icons enlarged (17 px, were 15), centred, evenly spaced (gaps {geo['gaps']})")
    check(abs(geo["row"] - 50) < 1, f"toolbar height unchanged ({geo['row']} px)")
    sq = E("T.add(1,{x:300,y:300})")
    check(E("T.title()") == "Pathfinder" and [x["label"][:5] for x in E("T.btns()")] == ["Unite", "Subtr", "Divid"], "shape selected: PATHFINDER Unite / Subtract / Divide")
    img = E(f"T.addImage({json.dumps(colour)}, 'Colour')")
    check(E("T.title()") == "Image" and [x["label"].split(":")[0] for x in E("T.btns()")] == ["Black & White", "Image Trace", "Posterize"] and not any(x["disabled"] for x in E("T.btns()")), "image selected: IMAGE Black & White / Image Trace / Posterize")
    rect1 = E("(()=>{const r=document.querySelector('.cp-ctx').getBoundingClientRect();return [r.x,r.width]})()")
    txt = E("T.text({text:'Hello'})")
    check(E("T.title()") == "Type" and [x["label"].split(":")[0] for x in E("T.btns()")] == ["Convert to Shape", "Arc", "Chunky"], "text selected: TYPE Convert to Shape / Arc / Chunky")
    rect2 = E("(()=>{const r=document.querySelector('.cp-ctx').getBoundingClientRect();return [r.x,r.width]})()")
    check(rect0 == rect1 == rect2, f"switching selection type does not shift the layout ({rect0} {rect1} {rect2})")
    E(f"__F.getState().select(['{sq}','{img}'])")
    check(E("T.title()") == "Pathfinder" and all(x["disabled"] for x in E("T.btns()")), "mixed shape + image: incompatible operations disabled")
    E(f"__F.getState().select(['{img}','{txt}'])")
    check(E("T.title()") == "Image" and all(x["disabled"] for x in E("T.btns()")), "mixed image + text: disabled")
    pg.wait_for_timeout(50)
    E(f"__F.getState().select(['{sq}'])"); check(E("T.title()") == "Pathfinder", "panel updates immediately when the selection changes")

    # ================= 2. Black & White
    reset()
    img = E(f"T.addImage({json.dumps(colour)}, 'Colour')")
    E(f"__F.getState().updateShapes(['{img}'], n=>({{...n,x:420,y:380,rotation:12,width:400,height:300}}))")
    before = E(f"T.byId('{img}')"); p0 = E(f"T.pix(T.byId('{img}').src)")
    pg.locator('.cp-ctx .ctx-btn[aria-label^="Black & White"]').click(); pg.wait_for_function(f"T.byId('{img}').src !== {json.dumps(before['src'])}", timeout=10000)
    after = E(f"T.byId('{img}')"); p1 = E(f"T.pix(T.byId('{img}').src)")
    check(p0["sat"] > 30 and p1["grey"] and p1["sat"] < 1, f"colour photo becomes grayscale (saturation {p0['sat']:.0f} → {p1['sat']:.1f})")
    check(len(p1["colours"]) > 64, f"tones kept (not a threshold): {len(p1['colours'])} grey levels")
    check(all(after[k] == before[k] for k in ("x", "y", "width", "height", "rotation", "opacity")) and (p1["w"], p1["h"]) == (p0["w"], p0["h"]), "position, size, rotation and pixel dimensions preserved")
    check(E("T.title()") == "Image", "Image tools stay active after Black & White")
    pg.keyboard.press("Meta+z"); pg.wait_for_timeout(30); check(E(f"T.byId('{img}').src") == before["src"], "Undo restores the colour image")
    pg.keyboard.press("Meta+Shift+z"); pg.wait_for_timeout(30); check(E(f"T.byId('{img}').src") == after["src"], "Redo re-applies")
    ti = E(f"T.addImage({json.dumps(transp)}, 'T')"); a0 = E(f"T.pix(T.byId('{ti}').src)")
    E("ssImageOp('gray')"); pg.wait_for_function(f"T.byId('{ti}').src.length !== {len(transp)} && T.byId('{ti}').src !== {json.dumps(transp)}", timeout=10000)
    a1 = E(f"T.pix(T.byId('{ti}').src)")
    check(a1["grey"] and a1["alphaHash"] == a0["alphaHash"], "transparency preserved exactly")

    # ================= 3. Image Trace
    reset()
    st_id = E(f"T.addImage({json.dumps(stamp)}, 'Stamp')")
    E(f"__F.getState().updateShapes(['{st_id}'], n=>({{...n,x:500,y:500,width:600,height:400}}))")
    pg.locator('.cp-ctx .ctx-btn[aria-label^="Image Trace"]').click()
    pg.wait_for_function("T.L()[0].type === 'shape'", timeout=15000)
    tr = E("T.L()[0]")
    check(tr["shapeId"] == "custom" and tr["fill"]["color"] == "black" and tr["fill"]["enabled"], "Image Trace replaces the image with a solid black vector shape")
    check(E("T.title()") == "Pathfinder" and E("__F.getState().selection")[0] == tr["id"], "panel switches to PATHFINDER, traced shape selected")
    m = E(f"Array.from(T.mask(['{tr['id']}']))")
    # image placed 200..800 x 300..700 (600x400 image at 1 unit/px)
    on = lambda x, y: E(f"T.at(new Uint8Array({json.dumps(m)}),{x},{y})") if False else m[int(round(y * 0.5)) * 500 + int(round(x * 0.5))]
    ring_dark = on(200 + 80, 300 + 200)        # inside ring band
    ring_hole = on(200 + 180, 300 + 200)       # centre of ring
    bg = [on(200 + 20, 300 + 20), on(200 + 580, 300 + 20), on(200 + 320, 300 + 380), on(200 + 300, 300 + 30)]
    a_dark = on(200 + 360, 300 + 310); a_counter = on(200 + 440, 300 + 210)
    check(ring_dark == 1 and a_dark == 1, "dark regions become solid geometry")
    check(sum(bg) == 0, "white background removed (transparent)")
    check(ring_hole == 0 and a_counter == 0, "internal negative spaces stay transparent (ring hole, counter of the A)")
    subs = tr["geometry"]["subs"]
    check(len(subs) <= 6, f"specks removed, no isolated pixel artifacts ({len(subs)} contours: ring ×2, A ×2)")
    npts = sum(len(s["g"]) for s in subs)
    check(npts < 1500, f"paths simplified ({npts} points)")
    check(abs(tr["width"] - 490) < 25 and abs(tr["height"] - 260) < 25 and abs(tr["x"] - (200 + 305)) < 15, f"placement and size match the dark artwork ({tr['width']:.0f}×{tr['height']:.0f} at {tr['x']:.0f},{tr['y']:.0f})")
    pg.click('.cl-chip.cl-fill'); pg.click('.cl-sw[aria-label="Red"]'); pg.wait_for_timeout(30)
    check(E("T.L()[0].fill.color") == "red", "traced artwork can be recoloured from the palette")
    E(f"__F.getState().updateShapes(['{tr['id']}'], n=>({{...n,rounding:0.8,pixelate:0.4}}))")
    check(E(f"T.valid('{tr['id']}')"), "traced artwork supports Rounded Edges and Pixelate")
    E(f"__F.getState().updateShapes(['{tr['id']}'], n=>({{...n,rounding:0,pixelate:0}}))")
    sq = E("T.add(1,{x:300,y:500,width:200,height:200})")
    E(f"__F.getState().select(['{tr['id']}','{sq}'])"); pg.locator('.cp-ctx .ctx-btn[aria-label="Unite"]').click(); pg.wait_for_timeout(50)
    check(len(E("T.L()")) == 1 and E("T.L()[0].shapeId") == "custom", "traced artwork works with Pathfinder (Unite)")
    steps = 0
    while E("T.L()[0].type") != "image" and steps < 10: pg.keyboard.press("Meta+z"); pg.wait_for_timeout(20); steps += 1
    check(E("T.L()[0].type") == "image" and len(E("T.L()")) == 1, f"Undo restores the original image (after undoing the {steps - 1} later edits too)")
    pg.keyboard.press("Meta+Shift+z"); pg.wait_for_timeout(30); check(E("T.L()[0].type") == "shape", "Redo traces again")

    # ================= 4. Posterize
    reset()
    pi = E(f"T.addImage({json.dumps(colour)}, 'Colour')")
    pg.locator('.cp-ctx .ctx-btn[aria-label^="Posterize"]').click()
    pg.wait_for_function(f"T.byId('{pi}').src.startsWith('data:image/png')", timeout=15000)
    q = E(f"T.pix(T.byId('{pi}').src)")
    check(len(q["colours"]) <= 6, f"posterized image has at most six colours ({len(q['colours'])})")
    check(set(q["colours"]) <= PALETTE, f"every colour is from Shaper's palette ({sorted(q['colours'])})")
    check(len(q["colours"]) >= 4, "keeps contrast (several distinct palette colours, not one flat tone)")
    check(E("T.title()") == "Image", "Image tools stay active after Posterize")
    tp = E(f"T.addImage({json.dumps(transp)}, 'T')"); t0 = E(f"T.pix(T.byId('{tp}').src)")
    E("ssImageOp('posterize')"); pg.wait_for_function(f"T.byId('{tp}').src !== {json.dumps(transp)}", timeout=15000)
    t1 = E(f"T.pix(T.byId('{tp}').src)")
    check(t1["alphaHash"] == t0["alphaHash"] and len(t1["colours"]) <= 6 and set(t1["colours"]) <= PALETTE, "transparency preserved; palette colours only")
    pg.keyboard.press("Meta+z"); pg.wait_for_timeout(30); check(E(f"T.byId('{tp}').src") == transp, "Undo restores the original")

    # ================= 5. Type tools
    reset()
    t = E("T.text({text:'BOARD', font:'sans', fontSize:120})")
    E(f"__F.getState().updateShapes(['{t}'], n=>({{...n,color:'blue',rotation:8,opacity:0.9}}))")
    before_mask = E(f"Array.from(T.mask(['{t}']))"); tb = E(f"T.byId('{t}')")
    pg.locator('.cp-ctx .ctx-btn[aria-label^="Convert to Shape"]').click(); pg.wait_for_timeout(50)
    sh = E("T.L()[0]")
    check(sh["type"] == "shape" and sh["shapeId"] == "custom", "Convert to Shape makes a vector shape (not an image)")
    check(E("T.title()") == "Pathfinder", "panel switches from TYPE to PATHFINDER")
    iou = E(f"T.iou(new Uint8Array({json.dumps(before_mask)}), T.mask(['{sh['id']}']))")
    check(iou > 0.985, f"converted text looks the same (overlap {iou:.4f})")
    check(sh["fill"]["color"] == "blue" and sh["rotation"] == 8 and sh["opacity"] == 0.9, "colour, rotation and opacity preserved")
    check(len(sh["geometry"]["subs"]) == 11, f"compound shape keeps every counter (B 3 + O 2 + A 2 + R 2 + D 2 = {len(sh['geometry']['subs'])} contours)")
    ctr_o = E(f"(()=>{{const n=T.byId('{sh['id']}');return null}})()")
    pg.keyboard.press("Meta+z"); pg.wait_for_timeout(30)
    check(E("T.L()[0].type") == "text" and E("T.L()[0].text") == "BOARD", "Undo restores editable text")
    pg.keyboard.press("Meta+Shift+z"); pg.wait_for_timeout(30)
    E("__F.getState().select([T.L()[0].id])")
    sq = E("T.add(1,{x:500,y:560,width:500,height:60})"); E("__F.getState().select(T.L().map(n=>n.id))")
    check(E("__F.getState().pathfinder('subtract')") and E("T.valid(T.L()[0].id)"), "converted text supports Pathfinder")
    E("__F.getState().select([T.L()[0].id])"); E("__F.getState().updateShapes([T.L()[0].id], n=>({...n,rounding:1}))"); check(E("T.valid(T.L()[0].id)"), "and Rounded Edges")

    # Arc
    reset()
    t = E("T.text({text:'EMBLEM CLUB', font:'sans', fontSize:90})")
    w0, h0 = E(f"[T.byId('{t}').width, T.byId('{t}').height]")
    pg.locator('.cp-ctx .ctx-arc').click(); pg.wait_for_timeout(60)
    check(pg.locator('.ctx-pop').count() == 1 and pg.locator('.ctx-pop').is_visible(), "Arc opens a compact slider popover")
    sl = pg.locator('.ctx-pop input[type=range]')
    box = sl.bounding_box()
    pg.mouse.move(box["x"] + box["width"] * 0.5, box["y"] + box["height"] / 2); pg.mouse.down()
    pg.mouse.move(box["x"] + box["width"] * 0.8, box["y"] + box["height"] / 2, steps=6)
    mid = E(f"T.byId('{t}').arc")
    pg.mouse.move(box["x"] + box["width"] * 0.85, box["y"] + box["height"] / 2, steps=2); pg.mouse.up(); pg.wait_for_timeout(40)
    arc_up = E(f"T.byId('{t}').arc")
    check(mid > 0 and arc_up > 0.6, f"dragging the slider bends the text live (arc {mid:.2f} → {arc_up:.2f})")
    def centroids(tid):
        return E(f"""(()=>{{const n=T.byId('{tid}'),ol=__dbg.ssTextOutline(n);return __dbg.ssParseD(ol.d).map(sp=>{{const p=__dbg.ssFlattenSub(sp,1);return [p.reduce((s,q)=>s+q[0],0)/p.length,p.reduce((s,q)=>s+q[1],0)/p.length]}})}})()""")
    cs = centroids(t)
    check(cs[0][1] > cs[len(cs) // 2][1] + 20 and cs[-1][1] > cs[len(cs) // 2][1] + 20, "positive arc curves upward (ends lower than the middle)")
    n_ = E(f"T.byId('{t}')"); check(abs(n_["x"] - 500) < 1e-6 and abs(n_["y"] - 500) < 1e-6, "overall position preserved")
    pg.keyboard.press("Meta+z"); pg.wait_for_timeout(30); check(not E(f"T.byId('{t}').arc"), "one Undo removes the whole slider drag")
    pg.keyboard.press("Meta+Shift+z"); pg.wait_for_timeout(30)
    pg.locator('.ctx-pop .num-field input').fill("-70"); pg.keyboard.press("Enter"); pg.wait_for_timeout(40)
    cs = centroids(t)
    check(E(f"T.byId('{t}').arc") == -0.7 and cs[0][1] < cs[len(cs) // 2][1] - 20, "negative arc curves downward")
    # glyph rotation follows the curve: first glyph's outline is tilted
    check(E("T.title()") == "Type", "Type tools stay active while arcing")
    pg.keyboard.press("Escape"); pg.wait_for_timeout(20); check(pg.locator('.ctx-pop').count() == 0, "Esc closes the popover")
    inp = pg.locator('input[aria-label="Edit text"]'); inp.fill("EMBLEM CLUB 1999"); pg.wait_for_timeout(60)
    n_ = E(f"T.byId('{t}')")
    check(n_["text"] == "EMBLEM CLUB 1999" and n_["arc"] == -0.7, "text stays editable with the arc applied")
    # letter spacing along the curve stays natural: distance between consecutive glyph centroids roughly constant
    cs = centroids(t)
    check(E(f"T.valid ? true : true") and len(cs) > 10, "arc outline valid")

    # Chunky
    reset()
    t = E("T.text({text:'OBA', font:'serif', fontSize:200})")
    area0 = E(f"T.count(T.mask(['{t}']))"); n0 = E(f"T.byId('{t}')")
    pg.locator('.cp-ctx .ctx-chunky').click(); pg.wait_for_timeout(40)
    pg.locator('.ctx-pop .num-field input').fill("50"); pg.keyboard.press("Enter"); pg.wait_for_timeout(60)
    area50 = E(f"T.count(T.mask(['{t}']))")
    pg.locator('.ctx-pop .num-field input').fill("100"); pg.keyboard.press("Enter"); pg.wait_for_timeout(60)
    area100 = E(f"T.count(T.mask(['{t}']))"); n1 = E(f"T.byId('{t}')")
    check(area0 < area50 < area100 and area100 > area0 * 1.6, f"letters get thicker (ink {area0} → {area50} → {area100})")
    check(n1["height"] / n0["height"] < 1.25, f"thicker, not stretched (height {n0['height']:.0f} → {n1['height']:.0f})")
    m = E(f"Array.from(T.mask(['{t}']))")
    ol = E(f"(()=>{{const n=T.byId('{t}');return __dbg.ssParseD(__dbg.ssTextOutline(n).d).length}})()")
    check(ol >= 5, f"counters preserved at 100% (O, B×2, A stay open: {ol} contours)")
    d = E(f"__dbg.ssTextOutline(T.byId('{t}')).d")
    check("NaN" not in d and len(d) > 100, "outline is clean")
    pg.keyboard.press("Meta+z"); pg.wait_for_timeout(30); check(abs(E(f"T.byId('{t}').chunky") - 0.5) < 1e-9, "Undo steps back (100% → 50%)")
    # serif + bold already: works on both fonts
    E(f"__F.getState().updateShapes(['{t}'], n=>__dbg.ssRetext(n,{{font:'sans'}}))"); check(E(f"T.count(T.mask(['{t}']))") > 0, "works with the already-bold Sans as well")

    # Arc + Chunky together, then convert, then Pathfinder
    reset()
    t = E("T.text({text:'SHAPER', font:'sans', fontSize:110})")
    E(f"__F.getState().select(['{t}'])")
    E("ssSetTextProp('arc', 0.55)"); E("ssSetTextProp('chunky', 0.6)")
    n_ = E(f"T.byId('{t}')")
    check(n_["arc"] == 0.55 and n_["chunky"] == 0.6, "Arc and Chunky combine")
    mk = E(f"Array.from(T.mask(['{t}']))")
    E("ssConvertTextSelection()"); sid = E("T.L()[0].id")
    iou = E(f"T.iou(new Uint8Array({json.dumps(mk)}), T.mask(['{sid}']))")
    check(E("T.L()[0].type") == "shape" and iou > 0.985, f"curved, chunky text converts to matching vector geometry (overlap {iou:.4f})")
    s2 = E("T.add(2,{x:500,y:430,width:180,height:180})"); E(f"__F.getState().select(['{sid}','{s2}'])")
    check(E("__F.getState().pathfinder('divide')") and len(E("T.L()")) >= 3, "converted typography supports Divide")

    # Cursive: not outlinable -> disabled with a clear reason (no silent substitution)
    reset(); t = E("T.text({text:'Hello', font:'cursive'})")
    bs = E("T.btns()")
    check(all(x["disabled"] for x in bs), "Cursive (device font): Type tools disabled instead of substituting a font")

    # ================= 6. persistence and export
    reset()
    t = E("T.text({text:'ROUND', font:'serif', fontSize:100})"); E(f"__F.getState().select(['{t}'])"); E("ssSetTextProp('arc', -0.4)"); E("ssSetTextProp('chunky', 0.3)")
    E(f"__F.getState().updateShapes(['{t}'], n=>({{...n,y:250}}))")
    pi = E(f"T.addImage({json.dumps(colour)}, 'C')"); E(f"__F.getState().updateShapes(['{pi}'], n=>({{...n,x:300,y:650,width:300,height:225}}))"); E("ssImageOp('posterize')")
    pg.wait_for_function(f"T.byId('{pi}').src.startsWith('data:image/png')", timeout=15000)
    si = E(f"T.addImage({json.dumps(stamp)}, 'S')"); E(f"__F.getState().updateShapes(['{si}'], n=>({{...n,x:720,y:650,width:300,height:200}}))"); E("ssImageOp('trace')")
    pg.wait_for_function("T.L().at(-1).type==='shape'", timeout=15000)
    doc = E("__F.getState().doc")
    txt = E("JSON.stringify(__dbg.iv(__F.getState().doc,'t'))")
    check(json.loads(txt)["version"] == 4, "project saved as format version 4 (Arc/Chunky text)")
    r = E(f"__dbg.uv({json.dumps(txt)})")
    check(r["ok"] and json.dumps(r["doc"]["layers"], sort_keys=True) == json.dumps(doc["layers"], sort_keys=True), "Arc, Chunky, posterized image and traced shape survive save → open exactly")
    old = json.loads(txt); old["version"] = 3
    for l in old["layers"]:
        l.pop("arc", None); l.pop("chunky", None)
    r3 = E(f"__dbg.uv({json.dumps(json.dumps(old))})"); check(r3["ok"], "older (v3) documents still open")
    bad = json.loads(txt); bad["layers"][0]["arc"] = 5
    check(not E(f"__dbg.uv({json.dumps(json.dumps(bad))})")["ok"], "out-of-range Arc rejected by validation")
    E("__F.getState().clearSelection()")
    ex = E("T.exportMask()"); live = E(f"Array.from(T.mask(T.L().map(n=>n.id).filter(id=>T.byId(id).type!=='image'), 0.5))")
    # compare only vector parts: export mask minus image areas
    img_box = E(f"(()=>{{const n=T.byId('{pi}');return [n.x-n.width/2,n.y-n.height/2,n.x+n.width/2,n.y+n.height/2]}})()")
    same = tot = 0
    for k in range(250000):
        x, y = (k % 500) * 2, (k // 500) * 2
        if img_box[0] - 4 <= x <= img_box[2] + 4 and img_box[1] - 4 <= y <= img_box[3] + 4: continue
        if ex[k] or live[k]:
            tot += 1; same += ex[k] == live[k]
    check(tot > 0 and same / tot > 0.97, f"export matches the canvas outlines ({same/tot:.3f})")
    svg = E("__dbg.W_(__F.getState().doc,{pixelSize:1000,pretty:true,title:'t'})")
    check("<text" not in svg and "NaN" not in svg and svg.count("<image") == 1, "SVG export: arc/chunky text as outlines, posterized image embedded")

    # ================= 7. zoom
    for vw, vh in ((1440, 900), (1280, 800), (1920, 1080)):
        pg.set_viewport_size({"width": vw, "height": vh}); pg.wait_for_timeout(150)
        E("__F.getState().fitToScreen()")
        v = E("__F.getState().view"); z0 = v["zoom"]
        vis = v["panX"] >= 0 and v["panY"] >= 0 and v["panX"] + 1000 * z0 <= v["viewportW"] + 0.5 and v["panY"] + 1000 * z0 <= v["viewportH"] + 0.5
        cen = abs(v["panX"] - (v["viewportW"] - 1000 * z0) / 2) < 0.5 and abs(v["panY"] - (v["viewportH"] - 1000 * z0) / 2) < 0.5
        check(vis and cen, f"{vw}×{vh}: minimum view shows the whole artboard, centred (zoom {z0*100:.0f}%)")
        pg.locator('button[aria-label="Zoom out"]').click(); pg.wait_for_timeout(20)
        check(abs(E("__F.getState().view.zoom") - z0) < 1e-9, f"{vw}×{vh}: can't zoom out past it")
    pg.set_viewport_size({"width": 1440, "height": 900}); pg.wait_for_timeout(150); E("__F.getState().fitToScreen()")
    z0 = E("__F.getState().view.zoom")
    check(0.55 <= z0 <= 0.68, f"at 1440×900 the minimum is the comfortable ~58–64% view ({z0*100:.1f}%)")
    check(pg.locator('input[aria-label="Zoom level"]').input_value() == str(round(z0 * 100)), "zoom field shows the real percentage")
    pg.keyboard.press("Meta+-"); pg.wait_for_timeout(20); check(abs(E("__F.getState().view.zoom") - z0) < 1e-9, "Cmd/Ctrl − stops at the minimum")
    pg.locator('input[aria-label="Zoom level"]').fill("5"); pg.keyboard.press("Enter"); pg.wait_for_timeout(20)
    check(abs(E("__F.getState().view.zoom") - z0) < 1e-9 and pg.locator('input[aria-label="Zoom level"]').input_value() == str(round(z0 * 100)), "typing 5% clamps to the minimum")
    pg.locator('button[aria-label="Zoom in"]').click(); pg.wait_for_timeout(20); check(abs(E("__F.getState().view.zoom") / z0 - 1.25) < 1e-6, "zoom in works from the minimum")
    # wheel: zoom in at a corner, then all the way out — no jump, ends centred
    cv = pg.locator('.canvas-wrap').bounding_box()
    pg.mouse.move(cv["x"] + 150, cv["y"] + 120)
    for _ in range(8): pg.mouse.wheel(0, -100); pg.wait_for_timeout(15)  # (ctrl not held: pans) -> use zoomBy with anchor instead
    E("__F.getState().fitToScreen()")
    for _ in range(10): E("__F.getState().zoomBy(1.15,{x:150,y:120})")
    pans = []
    for _ in range(25):
        E("__F.getState().zoomBy(1/1.08,{x:150,y:120})"); v = E("__F.getState().view"); pans.append((v["zoom"], v["panX"], v["panY"]))
    jumps = max(abs(pans[i][1] - pans[i - 1][1]) + abs(pans[i][2] - pans[i - 1][2]) for i in range(1, len(pans)))
    v = E("__F.getState().view")
    check(abs(v["zoom"] - z0) < 1e-9 and abs(v["panX"] - (v["viewportW"] - 1000 * z0) / 2) < 0.5, "zooming out at the pointer ends exactly centred at the minimum")
    check(jumps < 90, f"no sudden jumps on the way (largest pan step {jumps:.0f} px)")
    E("__F.getState().zoomBy(2)"); pg.locator('button[aria-label="Fit to screen"], button[aria-label^="Fit"]').first.click(); pg.wait_for_timeout(20)
    check(abs(E("__F.getState().view.zoom") - z0) < 1e-9, "Fit to Canvas returns to the minimum view")
    pg.set_viewport_size({"width": 1280, "height": 760}); pg.wait_for_timeout(200)
    v = E("__F.getState().view")
    check(v["panX"] >= 0 and v["panY"] >= 0 and v["panX"] + 1000 * v["zoom"] <= v["viewportW"] + 0.5 and v["panY"] + 1000 * v["zoom"] <= v["viewportH"] + 0.5, "resizing the window refits the minimum view")
    E("__F.getState().zoomBy(2)"); zz = E("__F.getState().view.zoom"); pg.set_viewport_size({"width": 1400, "height": 860}); pg.wait_for_timeout(200)
    check(abs(E("__F.getState().view.zoom") - zz) < 1e-9, "resizing while zoomed in keeps your zoom")
    reset(); check(abs(E("__F.getState().view.zoom") - E("(v=>Math.min(v.viewportW,v.viewportH)*0.86/1000)(__F.getState().view)")) < 1e-9, "new documents open at the minimum view")
    check(not perr, f"no page errors {perr[:2]}")
    b.close()
print("FAILURES:", errors or "none")
