// Build-time converter: turns the user's SVG library into sanitized, normalized vector geometry.
// Output: shapes.json  [{id, name, cat, aspect, fillRule, subpaths:[{s:[x,y], g:[[x,y]|[x1,y1,x2,y2,x,y]...]}]}]
const fs = require("fs"),
  path = require("path");
const ROOT = process.argv[2],
  OUT = process.argv[3];
const CATS = [
  ["01 - Main", "basic", "Basic"],
  ["02 - Basic", "geometry", "Geometry"],
  ["03 - Stars", "stars", "Stars"],
  ["04 - Edges", "edges", "Edges"],
  ["05 - Complex", "complex", "Complex"],
  ["06 - Organic", "organic", "Organic"],
  ["07 - Repeats", "repeats", "Repeats"],
  ["08 - Extra", "extra", "Extra"],
];
const K = 0.5522847498;

function parseAttrs(s) {
  const o = {};
  for (const m of s.matchAll(/([a-zA-Z_:][-a-zA-Z0-9_:.]*)\s*=\s*("([^"]*)"|'([^']*)')/g)) o[m[1]] = m[3] ?? m[4];
  return o;
}
function parseDecls(s) {
  const o = {};
  for (const part of s.split(";")) {
    const i = part.indexOf(":");
    if (i > 0) o[part.slice(0, i).trim().toLowerCase()] = part.slice(i + 1).trim();
  }
  return o;
}
function parseStyles(svg) {
  const map = {};
  for (const m of svg.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)) {
    const css = m[1].replace(/\/\*[\s\S]*?\*\//g, "");
    for (const r of css.matchAll(/([^{}]+)\{([^}]*)\}/g)) {
      const decl = parseDecls(r[2]);
      for (const sel of r[1].split(",")) {
        const k = sel.trim();
        if (/^\.[\w-]+$/.test(k)) map[k.slice(1)] = { ...(map[k.slice(1)] || {}), ...decl };
      }
    }
  }
  return map;
}
const num = (v, d = 0) => (v === undefined || v === "" ? d : parseFloat(v));

// ---- path data parser -> subpaths of absolute segments ----
function arcToCubics(x1, y1, rx, ry, phi, fa, fs, x2, y2) {
  if (rx === 0 || ry === 0) return [[x1, y1, x2, y2, x2, y2]];
  const sin = Math.sin((phi * Math.PI) / 180),
    cos = Math.cos((phi * Math.PI) / 180);
  const dx = (x1 - x2) / 2,
    dy = (y1 - y2) / 2,
    x1p = cos * dx + sin * dy,
    y1p = -sin * dx + cos * dy;
  rx = Math.abs(rx);
  ry = Math.abs(ry);
  const lam = (x1p * x1p) / (rx * rx) + (y1p * y1p) / (ry * ry);
  if (lam > 1) ((rx *= Math.sqrt(lam)), (ry *= Math.sqrt(lam)));
  const sign = fa === fs ? -1 : 1,
    num_ = rx * rx * ry * ry - rx * rx * y1p * y1p - ry * ry * x1p * x1p,
    den = rx * rx * y1p * y1p + ry * ry * x1p * x1p,
    co = sign * Math.sqrt(Math.max(0, num_ / den)),
    cxp = (co * rx * y1p) / ry,
    cyp = (-co * ry * x1p) / rx,
    cx = cos * cxp - sin * cyp + (x1 + x2) / 2,
    cy = sin * cxp + cos * cyp + (y1 + y2) / 2;
  const ang = (ux, uy, vx, vy) => {
    const a = Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy);
    return a;
  };
  let t1 = ang(1, 0, (x1p - cxp) / rx, (y1p - cyp) / ry),
    dt = ang((x1p - cxp) / rx, (y1p - cyp) / ry, (-x1p - cxp) / rx, (-y1p - cyp) / ry);
  if (!fs && dt > 0) dt -= 2 * Math.PI;
  if (fs && dt < 0) dt += 2 * Math.PI;
  const n = Math.ceil(Math.abs(dt) / (Math.PI / 2)),
    d = dt / n,
    out = [];
  const pt = (t) => [cx + rx * Math.cos(t) * cos - ry * Math.sin(t) * sin, cy + rx * Math.cos(t) * sin + ry * Math.sin(t) * cos];
  const der = (t) => [-rx * Math.sin(t) * cos - ry * Math.cos(t) * sin, -rx * Math.sin(t) * sin + ry * Math.cos(t) * cos];
  const k = (4 / 3) * Math.tan(d / 4);
  for (let i = 0; i < n; i++) {
    const a = t1 + i * d,
      b = a + d,
      p0 = pt(a),
      p3 = pt(b),
      d0 = der(a),
      d3 = der(b);
    out.push([p0[0] + k * d0[0], p0[1] + k * d0[1], p3[0] - k * d3[0], p3[1] - k * d3[1], p3[0], p3[1]]);
  }
  out.length && ((out.at(-1)[4] = x2), (out.at(-1)[5] = y2));
  return out;
}
function parsePath(d) {
  const toks = d.match(/[MmLlHhVvCcSsQqTtAaZz]|[-+]?(?:\d*\.\d+|\d+\.?)(?:[eE][-+]?\d+)?/g) || [];
  const subs = [];
  let i = 0,
    cmd = "",
    cx = 0,
    cy = 0,
    sx = 0,
    sy = 0,
    lc = null,
    lq = null,
    cur = null;
  const isCmd = (t) => /^[A-Za-z]$/.test(t);
  const n = () => parseFloat(toks[i++]);
  const flag = () => {
    // arc flags may be packed ("011")
    const t = toks[i];
    if (t.length > 1 && /^[01]/.test(t)) {
      toks[i] = t.slice(1);
      return +t[0];
    }
    i++;
    return +t;
  };
  const start = (x, y) => {
    cur = { s: [x, y], g: [], closed: false };
    subs.push(cur);
  };
  while (i < toks.length) {
    if (isCmd(toks[i])) cmd = toks[i++];
    else if (!cmd) {
      i++;
      continue;
    }
    const rel = cmd === cmd.toLowerCase() && cmd !== "z" ? 1 : 0,
      C = cmd.toUpperCase();
    if (C === "Z") {
      if (cur) {
        cur.closed = true;
        ((cx = sx), (cy = sy));
      }
      cmd = "";
      lc = lq = null;
      continue;
    }
    if (C === "M") {
      let x = n(),
        y = n();
      rel && ((x += cx), (y += cy));
      start(x, y);
      ((cx = sx = x), (cy = sy = y));
      cmd = rel ? "l" : "L";
      lc = lq = null;
      continue;
    }
    if (!cur) start(cx, cy);
    if (C === "L" || C === "H" || C === "V") {
      let x = cx,
        y = cy;
      if (C === "L") ((x = n()), (y = n()), rel && ((x += cx), (y += cy)));
      else if (C === "H") ((x = n()), rel && (x += cx));
      else ((y = n()), rel && (y += cy));
      cur.g.push([x, y]);
      ((cx = x), (cy = y), (lc = lq = null));
    } else if (C === "C" || C === "S") {
      let x1, y1;
      if (C === "C") ((x1 = n()), (y1 = n()), rel && ((x1 += cx), (y1 += cy)));
      else ((x1 = lc ? 2 * cx - lc[0] : cx), (y1 = lc ? 2 * cy - lc[1] : cy));
      let x2 = n(),
        y2 = n(),
        x = n(),
        y = n();
      rel && ((x2 += cx), (y2 += cy), (x += cx), (y += cy));
      cur.g.push([x1, y1, x2, y2, x, y]);
      lc = [x2, y2];
      lq = null;
      ((cx = x), (cy = y));
    } else if (C === "Q" || C === "T") {
      let qx, qy;
      if (C === "Q") ((qx = n()), (qy = n()), rel && ((qx += cx), (qy += cy)));
      else ((qx = lq ? 2 * cx - lq[0] : cx), (qy = lq ? 2 * cy - lq[1] : cy));
      let x = n(),
        y = n();
      rel && ((x += cx), (y += cy));
      cur.g.push([cx + (2 / 3) * (qx - cx), cy + (2 / 3) * (qy - cy), x + (2 / 3) * (qx - x), y + (2 / 3) * (qy - y), x, y]);
      lq = [qx, qy];
      lc = null;
      ((cx = x), (cy = y));
    } else if (C === "A") {
      const rx = n(),
        ry = n(),
        ph = n(),
        fa = flag(),
        fs = flag();
      let x = n(),
        y = n();
      rel && ((x += cx), (y += cy));
      for (const c of arcToCubics(cx, cy, rx, ry, ph, fa, fs, x, y)) cur.g.push(c);
      ((cx = x), (cy = y), (lc = lq = null));
    } else i++;
  }
  return subs.filter((s) => s.g.length);
}
function ellipse(cx, cy, rx, ry) {
  const kx = rx * K,
    ky = ry * K;
  return {
    s: [cx + rx, cy],
    closed: true,
    g: [
      [cx + rx, cy + ky, cx + kx, cy + ry, cx, cy + ry],
      [cx - kx, cy + ry, cx - rx, cy + ky, cx - rx, cy],
      [cx - rx, cy - ky, cx - kx, cy - ry, cx, cy - ry],
      [cx + kx, cy - ry, cx + rx, cy - ky, cx + rx, cy],
    ],
  };
}
function rect(x, y, w, h, rx, ry) {
  if (!(rx > 0) && !(ry > 0)) return { s: [x, y], closed: true, g: [[x + w, y], [x + w, y + h], [x, y + h], [x, y]] };
  rx = Math.min(rx || ry, w / 2);
  ry = Math.min(ry || rx, h / 2);
  const kx = rx * K,
    ky = ry * K;
  return {
    s: [x + rx, y],
    closed: true,
    g: [
      [x + w - rx, y],
      [x + w - rx + kx, y, x + w, y + ry - ky, x + w, y + ry],
      [x + w, y + h - ry],
      [x + w, y + h - ry + ky, x + w - rx + kx, y + h, x + w - rx, y + h],
      [x + rx, y + h],
      [x + rx - kx, y + h, x, y + h - ry + ky, x, y + h - ry],
      [x, y + ry],
      [x, y + ry - ky, x + rx - kx, y, x + rx, y],
    ],
  };
}
function pointsSub(pts, closed) {
  const v = (pts.match(/[-+]?(?:\d*\.\d+|\d+\.?)(?:[eE][-+]?\d+)?/g) || []).map(Number),
    p = [];
  for (let i = 0; i + 1 < v.length; i += 2) p.push([v[i], v[i + 1]]);
  if (p.length < 2) return null;
  return { s: p[0], closed, g: p.slice(1) };
}
const end = (s, i) => (i < 0 ? s.s : s.g[i].slice(-2));

// ---- flattening & stroke expansion ----
function flatten(sub, tol) {
  const pts = [sub.s.slice()];
  let p = sub.s;
  for (const g of sub.g) {
    if (g.length === 2) pts.push(g.slice());
    else {
      const len = Math.hypot(g[0] - p[0], g[1] - p[1]) + Math.hypot(g[2] - g[0], g[3] - g[1]) + Math.hypot(g[4] - g[2], g[5] - g[3]),
        n = Math.max(6, Math.ceil(len / tol));
      for (let k = 1; k <= n; k++) {
        const t = k / n,
          u = 1 - t;
        pts.push([
          u * u * u * p[0] + 3 * u * u * t * g[0] + 3 * u * t * t * g[2] + t * t * t * g[4],
          u * u * u * p[1] + 3 * u * u * t * g[1] + 3 * u * t * t * g[3] + t * t * t * g[5],
        ]);
      }
    }
    p = g.slice(-2);
  }
  const out = [];
  for (const q of pts) if (!out.length || Math.hypot(q[0] - out.at(-1)[0], q[1] - out.at(-1)[1]) > 1e-6) out.push(q);
  if (sub.closed && out.length > 2 && Math.hypot(out[0][0] - out.at(-1)[0], out[0][1] - out.at(-1)[1]) < 1e-6) out.pop();
  return out;
}
function offsetSide(P, h, closed, miter) {
  const n = P.length,
    segN = (i) => {
      const a = P[i],
        b = P[(i + 1) % n],
        dx = b[0] - a[0],
        dy = b[1] - a[1],
        l = Math.hypot(dx, dy) || 1;
      return [-dy / l, dx / l];
    },
    out = [],
    segs = closed ? n : n - 1;
  for (let j = 0; j < n; j++) {
    const hasPrev = closed || j > 0,
      hasNext = closed || j < n - 1;
    if (!hasPrev) {
      const N = segN(0);
      out.push([P[0][0] + N[0] * h, P[0][1] + N[1] * h]);
      continue;
    }
    if (!hasNext) {
      const N = segN(segs - 1);
      out.push([P[j][0] + N[0] * h, P[j][1] + N[1] * h]);
      continue;
    }
    const N0 = segN((j - 1 + n) % n),
      N1 = segN(j),
      mx = N0[0] + N1[0],
      my = N0[1] + N1[1],
      ml = Math.hypot(mx, my);
    if (ml < 1e-6) {
      out.push([P[j][0] + N0[0] * h, P[j][1] + N0[1] * h], [P[j][0] + N1[0] * h, P[j][1] + N1[1] * h]);
      continue;
    }
    const m = [mx / ml, my / ml],
      cosv = m[0] * N1[0] + m[1] * N1[1],
      ratio = 1 / Math.max(cosv, 1e-6),
      // turning toward this side means this side is the inner side
      a = P[(j - 1 + n) % n],
      b = P[j],
      c = P[(j + 1) % n],
      cross = (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]),
      inner = h > 0 ? cross > 0 : cross < 0;
    if (!inner && ratio > miter)
      out.push([P[j][0] + N0[0] * h, P[j][1] + N0[1] * h], [P[j][0] + N1[0] * h, P[j][1] + N1[1] * h]);
    else out.push([P[j][0] + m[0] * h * ratio, P[j][1] + m[1] * h * ratio]);
  }
  return out;
}
function strokeOutline(sub, w, miter, tol) {
  const P = flatten(sub, tol);
  if (P.length < 2) return [];
  const h = w / 2;
  if (sub.closed) {
    const L = offsetSide(P, h, !0, miter),
      R = offsetSide(P, -h, !0, miter).reverse();
    return [L, R].map((r) => ({ s: r[0], closed: !0, g: r.slice(1) }));
  }
  const L = offsetSide(P, h, !1, miter),
    R = offsetSide(P, -h, !1, miter).reverse(),
    ring = [...L, ...R];
  return [{ s: ring[0], closed: !0, g: ring.slice(1) }];
}

// ---- orientation (so separate elements union under nonzero) ----
function signedArea(sub) {
  const P = flatten(sub, 2);
  let a = 0;
  for (let i = 0; i < P.length; i++) {
    const p = P[i],
      q = P[(i + 1) % P.length];
    a += p[0] * q[1] - q[0] * p[1];
  }
  return a / 2;
}
function reverseSub(sub) {
  const nodes = [sub.s, ...sub.g.map((g) => g.slice(-2))],
    out = { s: nodes.at(-1), closed: sub.closed, g: [] };
  for (let i = sub.g.length - 1; i >= 0; i--) {
    const g = sub.g[i],
      to = nodes[i];
    out.g.push(g.length === 2 ? to.slice() : [g[2], g[3], g[0], g[1], to[0], to[1]]);
  }
  return out;
}
function pointIn(pt, poly) {
  let c = !1;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i],
      b = poly[j];
    a[1] > pt[1] !== b[1] > pt[1] && pt[0] < ((b[0] - a[0]) * (pt[1] - a[1])) / (b[1] - a[1]) + a[0] && (c = !c);
  }
  return c;
}
function orientElement(subs, rule) {
  if (rule === "evenodd") {
    // convert even-odd semantics into nonzero by orienting each contour by its nesting depth
    const flats = subs.map((s) => flatten(s, 2));
    return subs.map((s, i) => {
      const f = flats[i],
        probe = [(f[0][0] + f[1][0]) / 2, (f[0][1] + f[1][1]) / 2];
      let depth = 0;
      flats.forEach((o, k) => k !== i && pointIn(probe, o) && depth++);
      const want = depth % 2 === 0 ? 1 : -1;
      return Math.sign(signedArea(s)) === want ? s : reverseSub(s);
    });
  }
  const total = subs.reduce((a, s) => a + signedArea(s), 0);
  return total < 0 ? subs.map(reverseSub) : subs;
}

// ---- main ----
const lib = [];
const report = [];
for (const [dir, cat, catName] of CATS) {
  const files = fs
    .readdirSync(path.join(ROOT, dir))
    .filter((f) => f.toLowerCase().endsWith(".svg") && !f.startsWith("._") && !f.startsWith("."))
    .sort((a, b) => (parseInt(a.match(/\d+/)?.[0] ?? 0) - parseInt(b.match(/\d+/)?.[0] ?? 0)) || a.localeCompare(b));
  files.forEach((f, idx) => {
    let svg = fs.readFileSync(path.join(ROOT, dir, f), "utf8");
    // sanitize: drop anything that could execute or reference external content
    svg = svg
      .replace(/<!--[\s\S]*?-->/g, "")
      .replace(/<script[\s\S]*?<\/script>/gi, "")
      .replace(/<foreignObject[\s\S]*?<\/foreignObject>/gi, "");
    const vb = (svg.match(/viewBox="([^"]+)"/) || [])[1]?.trim().split(/[\s,]+/).map(Number);
    const styles = parseStyles(svg);
    const elements = [];
    for (const m of svg.matchAll(/<(path|polygon|polyline|rect|circle|ellipse|line)\b([^>]*?)\/?>/g)) {
      const tag = m[1],
        at = parseAttrs(m[2]);
      if (at.transform) throw new Error(`${f}: transform attribute not supported`);
      let st = {};
      for (const c of (at.class || "").split(/\s+/)) c && Object.assign(st, styles[c] || {});
      for (const k of ["fill", "stroke", "stroke-width", "fill-rule", "stroke-miterlimit", "stroke-linecap", "stroke-linejoin", "display", "visibility", "opacity"])
        at[k] !== undefined && (st[k] = at[k]);
      at.style && Object.assign(st, parseDecls(at.style));
      if (st.display === "none" || st.visibility === "hidden" || st.opacity === "0") continue;
      let subs = [];
      if (tag === "path") subs = parsePath(at.d || "");
      else if (tag === "polygon" || tag === "polyline") {
        const s = pointsSub(at.points || "", tag === "polygon");
        s && subs.push(s);
      } else if (tag === "rect")
        subs.push(rect(num(at.x), num(at.y), num(at.width), num(at.height), num(at.rx, NaN), num(at.ry, NaN)));
      else if (tag === "circle") subs.push(ellipse(num(at.cx), num(at.cy), num(at.r), num(at.r)));
      else if (tag === "ellipse") subs.push(ellipse(num(at.cx), num(at.cy), num(at.rx), num(at.ry)));
      else if (tag === "line") subs.push({ s: [num(at.x1), num(at.y1)], closed: !1, g: [[num(at.x2), num(at.y2)]] });
      const fill = (st.fill ?? "#000").trim(),
        stroke = (st.stroke ?? "none").trim(),
        sw = parseFloat(st["stroke-width"] ?? "1"),
        rule = st["fill-rule"] === "evenodd" ? "evenodd" : "nonzero";
      if (fill !== "none" && fill !== "transparent") {
        const closedSubs = subs.map((s) => ({ ...s, closed: !0 }));
        elements.push(orientElement(closedSubs, rule));
      }
      if (stroke !== "none" && sw > 0) {
        const size = vb ? Math.max(vb[2], vb[3]) : 300;
        for (const s of subs) {
          const o = strokeOutline(s, sw, parseFloat(st["stroke-miterlimit"] ?? "4"), size / 400);
          o.length && elements.push(orientElement(o, "nonzero"));
        }
      }
    }
    const all = elements.flat().filter((s) => s.g.length >= 1);
    // bounds from exact curve sampling
    let x0 = 1 / 0,
      y0 = 1 / 0,
      x1 = -1 / 0,
      y1 = -1 / 0;
    for (const s of all) for (const p of flatten(s, 0.5)) ((x0 = Math.min(x0, p[0])), (y0 = Math.min(y0, p[1])), (x1 = Math.max(x1, p[0])), (y1 = Math.max(y1, p[1])));
    const w = x1 - x0,
      h = y1 - y0,
      R = (v) => Math.round(v * 1e5) / 1e5,
      nx = (x) => R((x - x0) / w),
      ny = (y) => R((y - y0) / h);
    const subpaths = all.map((s) => ({
      s: [nx(s.s[0]), ny(s.s[1])],
      g: s.g.map((g) => (g.length === 2 ? [nx(g[0]), ny(g[1])] : [nx(g[0]), ny(g[1]), nx(g[2]), ny(g[3]), nx(g[4]), ny(g[5])])),
    }));
    const base = f.replace(/\.svg$/i, "");
    lib.push({ id: `v-${cat}-${idx + 1}`, file: `${dir}/${f}`, name: `${catName} ${idx + 1}`, cat, aspect: R(w / h), subpaths });
    report.push([`${dir}/${f}`, subpaths.length, subpaths.reduce((a, s) => a + s.g.length, 0), vb && vb.join(" "), [x0, y0, w, h].map((v) => +v.toFixed(2)).join(" ")]);
  });
}
fs.writeFileSync(OUT, JSON.stringify(lib));
fs.writeFileSync(OUT.replace(/\.json$/, ".report.txt"), report.map((r) => r.join("\t")).join("\n"));
console.log("shapes", lib.length, "bytes", fs.statSync(OUT).size);
