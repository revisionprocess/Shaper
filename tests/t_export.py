import json, base64, subprocess, re
from playwright.sync_api import sync_playwright
from PIL import Image, ImageChops
errors=[]
def check(c,m):
    print(("PASS " if c else "FAIL ")+m, flush=True); c or errors.append(m)
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"]); pg=b.new_page(viewport={"width":1600,"height":1300})
    logs=[]; pg.on("pageerror",lambda e:logs.append(str(e)))
    pg.goto("file:///home/claude/v4/repo/tests/test.html"); pg.evaluate("localStorage.clear()"); pg.reload(); pg.wait_for_timeout(300)
    S="__F.getState()"; E=pg.evaluate
    def add(sid, **kw):
        E(f"{S}.addShape('{sid}')"); i=E(f"{S}.doc.layers.at(-1).id")
        E(f"{S}.updateShapes(['{i}'],q=>({{...q,...{json.dumps(kw)}}}))"); return i
    add('v-complex-1',x=500,y=480,width=800,height=800,fill={"enabled":True,"color":"black"},rounding=0.3)
    add('v-basic-2',x=250,y=250,width=200,height=200,fill={"enabled":True,"color":"blue","pattern":"dots"},opacity=0.8)
    add('v-stars-2',x=700,y=260,width=220,height=220,rotation=15,fill={"enabled":True,"color":"red","pattern":"lines"},stroke={"enabled":True,"color":"white","width":10})
    a=add('v-basic-3',x=380,y=560,width=200,height=200,fill={"enabled":True,"color":"orange"}); c=add('v-stars-11',x=520,y=560,width=200,height=200,rotation=20,fill={"enabled":True,"color":"purple"},stroke={"enabled":True,"color":"white","width":8})
    E(f"{S}.select(['{a}','{c}'])"); E(f"{S}.groupSelection()"); g=E(f"{S}.selection[0]"); E(f"{S}.setNodesProp(['{g}'],n=>({{...n,pixelate:0.7}}))")
    u1=add('v-basic-3',x=760,y=600,width=160,height=160,fill={"enabled":True,"color":"teal"}); u2=add('v-basic-2',x=840,y=680,width=130,height=130,rotation=30)
    E(f"{S}.select(['{u1}','{u2}'])"); E(f"{S}.pathfinder('unite')")
    s1=add('v-geometry-9',x=200,y=820,width=220,height=220,fill={"enabled":True,"color":"yellow"}); s2=add('v-basic-3',x=200,y=820,width=110,height=110)
    E(f"{S}.select(['{s1}','{s2}'])"); E(f"{S}.pathfinder('subtract')")
    E(f"{S}.addText()"); pg.wait_for_timeout(60); pg.keyboard.press("Escape")
    t=E(f"{S}.doc.layers.at(-1).id"); E(f"{S}.updateShapes(['{t}'],q=>({{...__dbg.ssRetext(q,{{text:'SHAPER Ops',font:'sans'}}),y:120,color:'white'}}))")
    E(f"{S}.addText()"); pg.wait_for_timeout(60); pg.keyboard.press("Escape")
    t2=E(f"{S}.doc.layers.at(-1).id"); E(f"{S}.updateShapes(['{t2}'],q=>({{...__dbg.ssRetext(q,{{text:'Serif Title',font:'serif',fontSize:70}}),x:650,y:900,color:'green'}}))")
    with pg.expect_file_chooser() as fc: pg.click('button:has-text("Add Image")')
    fc.value.set_files("assets/transparent.png"); pg.wait_for_timeout(300)
    im=E(f"{S}.doc.layers.at(-1).id"); E(f"{S}.updateShapes(['{im}'],q=>({{...q,x:820,y:860,width:220,height:110,rotation:-10,opacity:.9}}))")
    check(pg.inner_text('.lp-head .layer-count')=="9/20", f"scene built {pg.inner_text('.lp-head .layer-count')}")
    E(f"{S}.clearSelection()"); 
    if E(f"{S}.grid"): E(f"{S}.toggle('grid')")
    pg.mouse.move(2,2); pg.wait_for_timeout(300)
    svg=E(f"__dbg.W_({S}.doc,{{pixelSize:1000,background:{S}.doc.background,pretty:true,title:'Test'}})")
    open("export_test.svg","w").write(svg)
    # structure checks
    check("<image" in svg and "data:image/png;base64," in svg and "http" not in re.sub(r'xmlns(:xlink)?="[^"]+"','',svg), "image embedded as data, no external URLs")
    check(svg.count("<pattern")==2, "halftone fills exported as SVG patterns")
    check('<g id="group-A"' in svg, "group preserved as <g>")
    check("<text" not in svg, "serif/sans text exported as outlines (no <text>)")
    check(not re.search(r'NaN|Infinity|undefined', svg), "no invalid numbers")
    # live canvas vs exported SVG (both in Chrome), at the same pixel size
    art=pg.locator('.canvas-svg rect[width="1000"]').first.bounding_box()
    pg.screenshot(path="live.png", clip=art)
    W=int(round(art['width']))
    url=E(f"""(async()=>{{const s=__dbg.W_({S}.doc,{{pixelSize:{W},background:{S}.doc.background}});const i=new Image();i.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(s);await i.decode();const c=document.createElement('canvas');c.width=c.height={W};c.getContext('2d').drawImage(i,0,0,{W},{W});return c.toDataURL()}})()""")
    open("svg_chrome.png","wb").write(base64.b64decode(url.split(",")[1]))
    A=Image.open("live.png").convert("RGB").resize((W,W)); B=Image.open("svg_chrome.png").convert("RGB")
    diff=ImageChops.difference(A,B).convert("L").point(lambda v:255 if v>60 else 0)
    frac=sum(1 for v in diff.getdata() if v)/ (W*W)
    check(frac<0.01, f"exported SVG matches the live canvas in Chrome ({frac*100:.2f}% pixels differ)")
    # librsvg (independent renderer)
    subprocess.run(["rsvg-convert","-w",str(W),"-h",str(W),"export_test.svg","-o","svg_rsvg.png"],check=True)
    C=Image.open("svg_rsvg.png").convert("RGBA"); bg=Image.new("RGBA",C.size,(255,255,255,255)); bg.alpha_composite(C); C=bg.convert("RGB")
    diff2=ImageChops.difference(C,B).convert("L").point(lambda v:255 if v>60 else 0)
    frac2=sum(1 for v in diff2.getdata() if v)/(W*W)
    check(frac2<0.02, f"same SVG rendered by librsvg matches Chrome ({frac2*100:.2f}% pixels differ)")
    # PNG export sizes / JPG / transparency
    for size in (512,1024,2048,4096):
        r=E(f"(async()=>{{const c=await __dbg.fv({S}.doc,{{size:{size},format:'png',transparent:true}});return [c.width,c.height]}})()")
        check(r==[size,size], f"PNG export {size}×{size}")
    alpha=E(f"(async()=>{{const c=await __dbg.fv({S}.doc,{{size:512,format:'png',transparent:true}});const d=c.getContext('2d').getImageData(2,2,1,1).data;return d[3]}})()")
    check(alpha==0, "transparent PNG background")
    jpg=E(f"(async()=>{{const c=await __dbg.fv({S}.doc,{{size:512,format:'jpg',transparent:false}});const d=c.getContext('2d').getImageData(2,2,1,1).data;return [d[0],d[1],d[2],d[3]]}})()")
    check(jpg[3]==255, "JPG background filled")
    # .shaper round trip
    proj=E(f"JSON.stringify(__dbg.iv({S}.doc,'Test'))")
    pj=json.loads(proj); check(pj['format']=="shaper-project" and pj['version']==3 and pj['app']=="Shaper", f"project format/version {pj['format']} v{pj['version']}")
    back=E(f"(()=>{{const r=__dbg.uv({json.dumps(proj)});return r.ok?JSON.stringify(r.doc):r.error}})()")
    canon=lambda x: json.dumps(json.loads(x),sort_keys=True)
    check(canon(back)==canon(E(f"JSON.stringify({S}.doc)")), ".shaper saves and reopens identically (geometry, pixelate, patterns, text, image, groups+letters)")
    bad=dict(pj); bad['layers']=[{"type":"shape","id":"x","name":"x","shapeId":"custom","x":1,"y":1,"width":1,"height":1,"rotation":0,"flipX":False,"flipY":False,"fill":{"enabled":True,"color":"red"},"stroke":{"enabled":False,"color":"red","width":1},"opacity":1,"visible":True,"locked":False}]
    r=E(f"(()=>{{const r=__dbg.uv({json.dumps(json.dumps(bad))});return r.ok?'ok':r.error}})()")
    check(r!='ok', f"malformed project rejected ({r[:60]})")
    check(not logs, f"no errors {logs[:2]}")
    b.close()
print("FAILURES:", errors or "none")
