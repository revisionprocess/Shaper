var b_ = v_();
const Iy = (l) => {
    let a;
    const u = new Set(),
      o = (v, S) => {
        const b = typeof v == "function" ? v(a) : v;
        if (!Object.is(b, a)) {
          const x = a;
          ((a = (S ?? (typeof b != "object" || b === null)) ? b : Object.assign({}, a, b)),
            u.forEach((N) => N(a, x)));
        }
      },
      s = () => a,
      m = {
        setState: o,
        getState: s,
        getInitialState: () => y,
        subscribe: (v) => (u.add(v), () => u.delete(v)),
      },
      y = (a = l(o, s, m));
    return m;
  },
  __ = (l) => (l ? Iy(l) : Iy),
  S_ = (l) => l;
function z_(l, a = S_) {
  const u = ff.useSyncExternalStore(
    l.subscribe,
    ff.useCallback(() => a(l.getState()), [l, a]),
    () => a(l.getInitialState()),
  );
  return (ff.useDebugValue(u), u);
}
const Wy = (l) => {
    const a = __(l),
      u = (o) => z_(a, o);
    return (Object.assign(u, a), u);
  },
  Wg = (l) => (l ? Wy(l) : Wy),
  Cl = Math.PI / 180;
class Pg {
  segs = [];
  cur = null;
  start = null;
  moveTo(a, u) {
    return (this.segs.push({ t: "M", x: a, y: u }), (this.cur = [a, u]), (this.start = [a, u]), this);
  }
  lineTo(a, u) {
    return this.cur ? (this.segs.push({ t: "L", x: a, y: u }), (this.cur = [a, u]), this) : this.moveTo(a, u);
  }
  curveTo(a, u, o, s, f, d) {
    return (
      this.cur || this.moveTo(a, u),
      this.segs.push({ t: "C", x1: a, y1: u, x2: o, y2: s, x: f, y: d }),
      (this.cur = [f, d]),
      this
    );
  }
  quadTo(a, u, o, s) {
    const [f, d] = this.cur ?? [a, u];
    return this.curveTo(
      f + (2 / 3) * (a - f),
      d + (2 / 3) * (u - d),
      o + (2 / 3) * (a - o),
      s + (2 / 3) * (u - s),
      o,
      s,
    );
  }
  close() {
    return (this.segs.push({ t: "Z" }), (this.cur = this.start), this);
  }
  arc(a, u, o, s, f, d) {
    const m = a + o * Math.cos(f * Cl),
      y = u + s * Math.sin(f * Cl);
    this.cur ? Math.hypot(this.cur[0] - m, this.cur[1] - y) > 1e-9 && this.lineTo(m, y) : this.moveTo(m, y);
    const v = d - f,
      S = Math.max(1, Math.ceil(Math.abs(v) / 90 - 1e-9)),
      b = v / S,
      x = (4 / 3) * Math.tan((b * Cl) / 4);
    for (let N = 0; N < S; N++) {
      const H = (f + b * N) * Cl,
        L = (f + b * (N + 1)) * Cl,
        B = Math.cos(H),
        ie = Math.sin(H),
        G = Math.cos(L),
        P = Math.sin(L);
      this.curveTo(
        a + o * (B - x * ie),
        u + s * (ie + x * B),
        a + o * (G + x * P),
        u + s * (P - x * G),
        a + o * G,
        u + s * P,
      );
    }
    return this;
  }
  ellipse(a, u, o, s, f = !1) {
    return ((this.cur = null), this.arc(a, u, o, s, 0, f ? -360 : 360), this.close());
  }
  smoothClosed(a) {
    const u = a.length;
    ((this.cur = null), this.moveTo(a[0][0], a[0][1]));
    for (let o = 0; o < u; o++) {
      const s = a[(o - 1 + u) % u],
        f = a[o],
        d = a[(o + 1) % u],
        m = a[(o + 2) % u];
      this.curveTo(
        f[0] + (d[0] - s[0]) / 6,
        f[1] + (d[1] - s[1]) / 6,
        d[0] - (m[0] - f[0]) / 6,
        d[1] - (m[1] - f[1]) / 6,
        d[0],
        d[1],
      );
    }
    return this.close();
  }
  smoothOpen(a) {
    const u = a.length;
    this.lineTo(a[0][0], a[0][1]);
    for (let o = 0; o < u - 1; o++) {
      const s = a[Math.max(0, o - 1)],
        f = a[o],
        d = a[o + 1],
        m = a[Math.min(u - 1, o + 2)];
      this.curveTo(
        f[0] + (d[0] - s[0]) / 6,
        f[1] + (d[1] - s[1]) / 6,
        d[0] - (m[0] - f[0]) / 6,
        d[1] - (m[1] - f[1]) / 6,
        d[0],
        d[1],
      );
    }
    return this;
  }
  newSubpath() {
    return ((this.cur = null), this);
  }
}
function Py(l, a, u, o, s) {
  const f = 1 - s;
  return f * f * f * l + 3 * f * f * s * a + 3 * f * s * s * u + s * s * s * o;
}
function T_(l) {
  let a = 1 / 0,
    u = 1 / 0,
    o = -1 / 0,
    s = -1 / 0;
  const f = (y, v) => {
    (y < a && (a = y), v < u && (u = v), y > o && (o = y), v > s && (s = v));
  };
  let d = 0,
    m = 0;
  for (const y of l)
    if (y.t === "M" || y.t === "L") (f(y.x, y.y), (d = y.x), (m = y.y));
    else if (y.t === "C") {
      for (let v = 1; v <= 24; v++) {
        const S = v / 24;
        f(Py(d, y.x1, y.x2, y.x, S), Py(m, y.y1, y.y2, y.y, S));
      }
      ((d = y.x), (m = y.y));
    }
  return { minX: a, minY: u, w: o - a, h: s - u };
}
function e1(l) {
  const { minX: a, minY: u, w: o, h: s } = T_(l.segs),
    f = (y) => (y - a) / o,
    d = (y) => (y - u) / s;
  return {
    kind: "path",
    segs: l.segs.map((y) => {
      switch (y.t) {
        case "M":
        case "L":
          return { t: y.t, x: f(y.x), y: d(y.y) };
        case "C":
          return { t: "C", x1: f(y.x1), y1: d(y.y1), x2: f(y.x2), y2: d(y.y2), x: f(y.x), y: d(y.y) };
        default:
          return y;
      }
    }),
    aspect: o / s,
  };
}
function Ze(...l) {
  const a = l.flat(),
    u = a.map((y) => y[0]),
    o = a.map((y) => y[1]),
    s = Math.min(...u),
    f = Math.min(...o),
    d = Math.max(...u) - s,
    m = Math.max(...o) - f;
  return { kind: "poly", rings: l.map((y) => y.map(([v, S]) => [(v - s) / d, (S - f) / m])), aspect: d / m };
}
function gu(l, a = -90, u = 1) {
  return Array.from({ length: l }, (o, s) => {
    const f = (a + (360 / l) * s) * Cl;
    return [u * Math.cos(f), u * Math.sin(f)];
  });
}
function pu(l, a, u = -90) {
  const o = [];
  for (let s = 0; s < l * 2; s++) {
    const f = s % 2 === 0 ? 1 : a,
      d = (u + (180 / l) * s) * Cl;
    o.push([f * Math.cos(d), f * Math.sin(d)]);
  }
  return o;
}
function mc(l, a) {
  return Math.atan2(a[1] - l[1], a[0] - l[0]) / Cl;
}
function t1(l, a, u, o) {
  const s = u[0] - l[0],
    f = u[1] - l[1],
    d = Math.hypot(s, f);
  if (d > a + o || d < Math.abs(a - o) || d === 0) return [];
  const m = (a * a - o * o + d * d) / (2 * d),
    y = Math.sqrt(Math.max(0, a * a - m * m)),
    v = l[0] + (m * s) / d,
    S = l[1] + (m * f) / d;
  return [
    [v + (y * f) / d, S - (y * s) / d],
    [v - (y * f) / d, S + (y * s) / d],
  ];
}
function Of(l, a, u = 48) {
  const o = Array.from({ length: u + 1 }, (m, y) => l(y / u)),
    s = [],
    f = [];
  for (let m = 0; m <= u; m++) {
    const y = o[Math.max(0, m - 1)],
      v = o[Math.min(u, m + 1)],
      S = v[0] - y[0],
      b = v[1] - y[1],
      x = Math.hypot(S, b) || 1,
      N = -b / x,
      H = S / x,
      [L, B] = o[m];
    (s.push([L + (N * a) / 2, B + (H * a) / 2]), f.push([L - (N * a) / 2, B - (H * a) / 2]));
  }
  const d = new Pg();
  return (d.moveTo(s[0][0], s[0][1]), d.smoothOpen(s), d.smoothOpen(f.reverse()), d.close(), e1(d));
}
const ht = (l) => (Math.round(l * 100) / 100).toString();
function x_(l, a) {
  const u = l.length;
  if (a <= 0.01) return "M" + l.map((f) => `${ht(f[0])} ${ht(f[1])}`).join("L") + "Z";
  const o = 0.5523;
  let s = "";
  for (let f = 0; f < u; f++) {
    const d = l[(f - 1 + u) % u],
      m = l[f],
      y = l[(f + 1) % u],
      v = Math.hypot(d[0] - m[0], d[1] - m[1]),
      S = Math.hypot(y[0] - m[0], y[1] - m[1]),
      b = v < 1e-9 || S < 1e-9 ? 0 : Math.min(a, v / 2, S / 2),
      x = b ? [m[0] + ((d[0] - m[0]) / v) * b, m[1] + ((d[1] - m[1]) / v) * b] : m,
      N = b ? [m[0] + ((y[0] - m[0]) / S) * b, m[1] + ((y[1] - m[1]) / S) * b] : m;
    ((s += (f === 0 ? "M" : "L") + `${ht(x[0])} ${ht(x[1])}`),
      (s += `C${ht(x[0] + (m[0] - x[0]) * o)} ${ht(x[1] + (m[1] - x[1]) * o)} ${ht(N[0] + (m[0] - N[0]) * o)} ${ht(N[1] + (m[1] - N[1]) * o)} ${ht(N[0])} ${ht(N[1])}`));
  }
  return s + "Z";
}
function ssPolyMaxRadius(l, a, u) {
  if (l.kind !== "poly") return 0;
  let r = 0;
  for (const ring of l.rings) {
    const q = ring.map(([x, y]) => [(x - 0.5) * a, (y - 0.5) * u]),
      n = q.length;
    for (let i = 0; i < n; i++) {
      const d = q[(i - 1 + n) % n],
        m = q[i],
        y = q[(i + 1) % n];
      r = Math.max(r, Math.min(Math.hypot(d[0] - m[0], d[1] - m[1]), Math.hypot(y[0] - m[0], y[1] - m[1])) / 2);
    }
  }
  return r;
}
function ssRoundingFromRadius(shapeId, w, h, radius) {
  const g = Gf(shapeId)?.geometry,
    R = g ? ssPolyMaxRadius(g, w, h) : 0;
  return R > 0 && radius > 0 ? Math.min(1, radius / R) : 0;
}
function ssCanRound(n) {
  return !!n && n.type === "shape" && !!Gf(n.shapeId);
}
function ssFillRule(id) {
  return Gf(id)?.fillRule ?? "evenodd";
}
function n1(l, a, u, o = 0) {
  const s = (m) => (m - 0.5) * a,
    f = (m) => (m - 0.5) * u;
  if (l.kind === "poly")
    return l.rings
      .map((m) =>
        x_(
          m.map(([y, v]) => [s(y), f(v)]),
          o,
        ),
      )
      .join("");
  let d = "";
  for (const m of l.segs)
    m.t === "M" || m.t === "L"
      ? (d += `${m.t}${ht(s(m.x))} ${ht(f(m.y))}`)
      : m.t === "C"
        ? (d += `C${ht(s(m.x1))} ${ht(f(m.y1))} ${ht(s(m.x2))} ${ht(f(m.y2))} ${ht(s(m.x))} ${ht(f(m.y))}`)
        : (d += "Z");
  return d;
}
const E_ = [
    { id: "basic", name: "Basic Geometry" },
    { id: "construction", name: "Construction" },
    { id: "symbols", name: "Symbols" },
    { id: "organic", name: "Organic" },
  ],
  kl = Math.PI / 180,
  De = (l) => {
    const a = new Pg();
    return (l(a), e1(a));
  };
function eg(l, a, u, o, s, f) {
  const d = mc(a, o),
    y = (((mc(a, s) - d) % 360) + 360) % 360;
  for (const v of [y, y - 360]) {
    const S = (d + v / 2) * kl;
    if (f([a[0] + u * Math.cos(S), a[1] + u * Math.sin(S)])) {
      l.arc(a[0], a[1], u, u, d, d + v);
      return;
    }
  }
  l.arc(a[0], a[1], u, u, d, d + y);
}
const tg = (l, a) => (u) => Math.hypot(u[0] - l[0], u[1] - l[1]) < a,
  O_ = (l, a) => {
    for (; l <= a; ) l += 360;
    return l;
  },
  w_ = (l, a) => l.map(([u, o]) => [u * a, o]),
  vu = (l, a) => [
    [0, 0],
    [l, 0],
    [l, a],
    [0, a],
  ],
  N_ = De((l) => {
    const a = [0, 0],
      u = 1,
      o = [0.5, -0.3],
      s = 0.85,
      [f, d] = t1(a, u, o, s);
    (eg(l, a, u, f, d, (m) => !tg(o, s)(m)), eg(l, o, s, d, f, tg(a, u)), l.close());
  }),
  j_ = De((l) => {
    const a = [
        [[0.2, 0.7], 0.2],
        [[0.43, 0.45], 0.27],
        [[0.7, 0.5], 0.22],
        [[0.86, 0.76], 0.14],
      ],
      u = (f) => {
        const d = t1(a[f][0], a[f][1], a[f + 1][0], a[f + 1][1]);
        return d[0][1] < d[1][1] ? d[0] : d[1];
      },
      o = [u(0), u(1), u(2)];
    let s = 90;
    l.moveTo(a[0][0][0], a[0][0][1] + a[0][1]);
    for (let f = 0; f < a.length; f++) {
      const [d, m] = a[f];
      f > 0 && (s = mc(d, o[f - 1]));
      const y = f < a.length - 1 ? mc(d, o[f]) : 90;
      l.arc(d[0], d[1], m, m, s, O_(y, s));
    }
    l.close();
  }),
  A_ = De((l) => {
    const u = Math.acos(0.4347826086956522) / kl;
    (l.moveTo(0, -2.3), l.arc(0, 0, 1, 1, -90 + u, 270 - u), l.close());
  }),
  M_ = De((l) => {
    const a = [1, 0.86, 1.08, 0.92, 1.02, 0.8, 1.1, 0.9, 0.98, 0.84],
      u = [];
    (a.forEach((o, s) => {
      const f = ((360 / a.length) * s - 90) * kl,
        d = f + (180 / a.length) * kl;
      (u.push([o * Math.cos(f), o * Math.sin(f)]), u.push([0.58 * Math.cos(d), 0.58 * Math.sin(d)]));
    }),
      l.smoothClosed(u),
      l.ellipse(1.28, -0.55, 0.1, 0.1),
      l.ellipse(-1.15, 0.72, 0.13, 0.13),
      l.ellipse(0.35, 1.3, 0.07, 0.07));
  }),
  C_ = De((l) => {
    l.ellipse(0, 0, 0.55, 0.55);
    const a = 12;
    for (let u = 0; u < a; u++) {
      const o = (360 / a) * u - 90,
        s = (y, v) => [v * Math.cos(y * kl), v * Math.sin(y * kl)],
        f = s(o, 1),
        d = s(o - 8, 0.68),
        m = s(o + 8, 0.68);
      l.newSubpath().moveTo(d[0], d[1]).lineTo(f[0], f[1]).lineTo(m[0], m[1]).close();
    }
  }),
  D_ = Of(
    (l) => {
      if (l < 0.5) {
        const u = (-20 - 250 * (l / 0.5)) * kl;
        return [0.5 * Math.cos(u), -0.5 + 0.5 * Math.sin(u)];
      }
      const a = (-90 + 250 * ((l - 0.5) / 0.5)) * kl;
      return [0.5 * Math.cos(a), 0.5 + 0.5 * Math.sin(a)];
    },
    0.26,
    64,
  ),
  wf = [
    { id: "circle", name: "Circle", category: "basic", geometry: De((l) => l.ellipse(0, 0, 1, 1)) },
    { id: "ellipse", name: "Ellipse", category: "basic", geometry: De((l) => l.ellipse(0, 0, 1.5, 1)) },
    { id: "square", name: "Square", category: "basic", geometry: Ze(vu(1, 1)) },
    { id: "rectangle", name: "Rectangle", category: "basic", geometry: Ze(vu(1.6, 1)) },
    {
      id: "rounded-square",
      name: "Rounded Square",
      category: "basic",
      geometry: Ze(vu(1, 1)),
      defaultCornerRadius: 50,
    },
    {
      id: "rounded-rectangle",
      name: "Rounded Rectangle",
      category: "basic",
      geometry: Ze(vu(1.6, 1)),
      defaultCornerRadius: 40,
    },
    {
      id: "triangle",
      name: "Equilateral Triangle",
      category: "basic",
      geometry: Ze([
        [0.5, 0],
        [1, Math.sqrt(3) / 2],
        [0, Math.sqrt(3) / 2],
      ]),
    },
    {
      id: "right-triangle",
      name: "Right Triangle",
      category: "basic",
      geometry: Ze([
        [0, 0],
        [1, 1],
        [0, 1],
      ]),
    },
    {
      id: "diamond",
      name: "Diamond",
      category: "basic",
      geometry: Ze([
        [0.375, 0],
        [0.75, 0.5],
        [0.375, 1],
        [0, 0.5],
      ]),
    },
    {
      id: "parallelogram",
      name: "Parallelogram",
      category: "basic",
      geometry: Ze([
        [0.4, 0],
        [1.6, 0],
        [1.2, 1],
        [0, 1],
      ]),
    },
    {
      id: "trapezoid",
      name: "Trapezoid",
      category: "basic",
      geometry: Ze([
        [0.3, 0],
        [1.1, 0],
        [1.4, 1],
        [0, 1],
      ]),
    },
    { id: "pentagon", name: "Pentagon", category: "basic", geometry: Ze(gu(5)) },
    { id: "hexagon", name: "Hexagon", category: "basic", geometry: Ze(gu(6, 0)) },
    { id: "heptagon", name: "Heptagon", category: "basic", geometry: Ze(gu(7)) },
    { id: "octagon", name: "Octagon", category: "basic", geometry: Ze(gu(8, -90 + 22.5)) },
    { id: "nonagon", name: "Nonagon", category: "basic", geometry: Ze(gu(9)) },
    {
      id: "semicircle",
      name: "Semicircle",
      category: "construction",
      geometry: De((l) => l.arc(0, 0, 1, 1, 180, 360).close()),
    },
    {
      id: "quarter-circle",
      name: "Quarter Circle",
      category: "construction",
      geometry: De((l) => l.moveTo(0, 0).arc(0, 0, 1, 1, -90, 0).close()),
    },
    {
      id: "three-quarter-circle",
      name: "Three-Quarter Circle",
      category: "construction",
      geometry: De((l) => l.moveTo(0, 0).arc(0, 0, 1, 1, 0, 270).close()),
    },
    {
      id: "ring",
      name: "Ring",
      category: "construction",
      geometry: De((l) => l.ellipse(0, 0, 1, 1).ellipse(0, 0, 0.62, 0.62, !0)),
    },
    {
      id: "half-ring",
      name: "Half Ring",
      category: "construction",
      geometry: De((l) => l.arc(0, 0, 1, 1, 180, 360).arc(0, 0, 0.58, 0.58, 360, 180).close()),
    },
    {
      id: "crescent",
      name: "Crescent",
      category: "construction",
      geometry: De((l) => l.arc(0, 0, 1, 1, 270, 90).arc(0, 0, 0.45, 1, 90, 270).close()),
    },
    {
      id: "arch",
      name: "Arch",
      category: "construction",
      geometry: De((l) =>
        l
          .moveTo(-1, 1)
          .lineTo(-1, 0)
          .arc(0, 0, 1, 1, 180, 360)
          .lineTo(1, 1)
          .lineTo(0.5, 1)
          .lineTo(0.5, 0)
          .arc(0, 0, 0.5, 0.5, 360, 180)
          .lineTo(-0.5, 1)
          .close(),
      ),
    },
    {
      id: "curved-wedge",
      name: "Curved Wedge",
      category: "construction",
      geometry: De((l) => l.arc(0, 0, 1, 1, -125, -55).arc(0, 0, 0.42, 0.42, -55, -125).close()),
    },
    {
      id: "straight-wedge",
      name: "Straight Wedge",
      category: "construction",
      geometry: Ze([
        [0, 0],
        [2.4, 0.5],
        [0, 1],
      ]),
    },
    {
      id: "chevron",
      name: "Chevron",
      category: "construction",
      geometry: Ze(
        w_(
          [
            [0, 0.6],
            [0.5, 0],
            [1, 0.6],
            [1, 1],
            [0.5, 0.4],
            [0, 1],
          ],
          1.4,
        ),
      ),
    },
    {
      id: "l-shape",
      name: "L-Shape",
      category: "construction",
      geometry: Ze([
        [0, 0],
        [0.36, 0],
        [0.36, 0.64],
        [1, 0.64],
        [1, 1],
        [0, 1],
      ]),
    },
    {
      id: "u-shape",
      name: "U-Shape",
      category: "construction",
      geometry: Ze([
        [0, 0],
        [0.3, 0],
        [0.3, 0.7],
        [0.7, 0.7],
        [0.7, 0],
        [1, 0],
        [1, 1],
        [0, 1],
      ]),
    },
    {
      id: "capsule",
      name: "Capsule",
      category: "construction",
      geometry: De((l) =>
        l
          .moveTo(-0.75, -0.5)
          .lineTo(0.75, -0.5)
          .arc(0.75, 0, 0.5, 0.5, -90, 90)
          .lineTo(-0.75, 0.5)
          .arc(-0.75, 0, 0.5, 0.5, 90, 270)
          .close(),
      ),
    },
    {
      id: "curved-triangle",
      name: "Curved Triangle",
      category: "construction",
      geometry: De((l) => {
        const a = Math.sqrt(3) / 2;
        l.moveTo(0.5, 0).arc(0, a, 1, 1, -60, 0).arc(0.5, 0, 1, 1, 60, 120).arc(1, a, 1, 1, 180, 240).close();
      }),
    },
    {
      id: "tapered-rectangle",
      name: "Tapered Rectangle",
      category: "construction",
      geometry: Ze([
        [0, 0.22],
        [2.5, 0],
        [2.5, 1],
        [0, 0.78],
      ]),
    },
    {
      id: "curved-strip",
      name: "Curved Strip",
      category: "construction",
      geometry: Of((l) => [l * 2, -Math.sin(l * Math.PI) * 0.55], 0.28),
    },
    {
      id: "wave",
      name: "Wave",
      category: "construction",
      geometry: Of((l) => [l * 4, Math.sin(l * 4 * Math.PI) * 0.32], 0.28, 96),
    },
    { id: "s-curve", name: "S-Curve", category: "construction", geometry: D_ },
    { id: "star-4", name: "Four-Point Star", category: "symbols", geometry: Ze(pu(4, 0.36)) },
    { id: "star-5", name: "Five-Point Star", category: "symbols", geometry: Ze(pu(5, 0.4)) },
    { id: "star-6", name: "Six-Point Star", category: "symbols", geometry: Ze(pu(6, 0.58)) },
    { id: "star-8", name: "Eight-Point Star", category: "symbols", geometry: Ze(pu(8, 0.52)) },
    { id: "star-12", name: "Twelve-Point Star", category: "symbols", geometry: Ze(pu(12, 0.74)) },
    {
      id: "sparkle",
      name: "Sparkle",
      category: "symbols",
      geometry: De((l) =>
        l
          .moveTo(0, -1)
          .quadTo(0.1, -0.1, 1, 0)
          .quadTo(0.1, 0.1, 0, 1)
          .quadTo(-0.1, 0.1, -1, 0)
          .quadTo(-0.1, -0.1, 0, -1)
          .close(),
      ),
    },
    {
      id: "heart",
      name: "Heart",
      category: "symbols",
      geometry: De((l) =>
        l
          .moveTo(0.5, 0.24)
          .curveTo(0.5, 0.1, 0.37, 0, 0.23, 0)
          .curveTo(0.08, 0, 0, 0.13, 0, 0.29)
          .curveTo(0, 0.56, 0.28, 0.75, 0.5, 0.98)
          .curveTo(0.72, 0.75, 1, 0.56, 1, 0.29)
          .curveTo(1, 0.13, 0.92, 0, 0.77, 0)
          .curveTo(0.63, 0, 0.5, 0.1, 0.5, 0.24)
          .close(),
      ),
    },
    {
      id: "cross",
      name: "Cross",
      category: "symbols",
      geometry: Ze([
        [0.36, 0],
        [0.64, 0],
        [0.64, 0.3],
        [1, 0.3],
        [1, 0.56],
        [0.64, 0.56],
        [0.64, 1.35],
        [0.36, 1.35],
        [0.36, 0.56],
        [0, 0.56],
        [0, 0.3],
        [0.36, 0.3],
      ]),
    },
    {
      id: "plus",
      name: "Plus",
      category: "symbols",
      geometry: Ze([
        [1, 0],
        [2, 0],
        [2, 1],
        [3, 1],
        [3, 2],
        [2, 2],
        [2, 3],
        [1, 3],
        [1, 2],
        [0, 2],
        [0, 1],
        [1, 1],
      ]),
    },
    { id: "minus", name: "Minus", category: "symbols", geometry: Ze(vu(3, 1)) },
    {
      id: "arrow",
      name: "Arrow",
      category: "symbols",
      geometry: Ze([
        [0, 0.34],
        [1, 0.34],
        [1, 0],
        [1.6, 0.5],
        [1, 1],
        [1, 0.66],
        [0, 0.66],
      ]),
    },
    {
      id: "lightning",
      name: "Lightning Bolt",
      category: "symbols",
      geometry: Ze([
        [0.58, 0],
        [0.12, 0.56],
        [0.44, 0.56],
        [0.3, 1],
        [0.86, 0.4],
        [0.54, 0.4],
        [0.74, 0],
      ]),
    },
    { id: "sun", name: "Sun", category: "symbols", geometry: C_ },
    { id: "moon", name: "Moon", category: "symbols", geometry: N_ },
    {
      id: "shield",
      name: "Shield",
      category: "symbols",
      geometry: De((l) =>
        l
          .moveTo(0, 0.12)
          .lineTo(0.5, 0)
          .lineTo(1, 0.12)
          .lineTo(1, 0.5)
          .curveTo(1, 0.78, 0.76, 0.92, 0.5, 1.05)
          .curveTo(0.24, 0.92, 0, 0.78, 0, 0.5)
          .close(),
      ),
    },
    {
      id: "speech-bubble",
      name: "Speech Bubble",
      category: "symbols",
      geometry: De((l) => {
        l.moveTo(0.2, 0)
          .lineTo(1.4 - 0.2, 0)
          .arc(1.4 - 0.2, 0.2, 0.2, 0.2, -90, 0)
          .lineTo(1.4, 1 - 0.2)
          .arc(1.4 - 0.2, 1 - 0.2, 0.2, 0.2, 0, 90)
          .lineTo(0.62, 1)
          .lineTo(0.3, 1.32)
          .lineTo(0.38, 1)
          .lineTo(0.2, 1)
          .arc(0.2, 1 - 0.2, 0.2, 0.2, 90, 180)
          .lineTo(0, 0.2)
          .arc(0.2, 0.2, 0.2, 0.2, 180, 270)
          .close();
      }),
    },
    { id: "teardrop", name: "Teardrop", category: "organic", geometry: A_ },
    {
      id: "droplet",
      name: "Water Droplet",
      category: "organic",
      geometry: De((l) =>
        l
          .moveTo(0.5, 0)
          .curveTo(0.52, 0.25, 0.9, 0.42, 0.9, 0.68)
          .curveTo(0.9, 0.9, 0.72, 1, 0.5, 1)
          .curveTo(0.28, 1, 0.1, 0.9, 0.1, 0.68)
          .curveTo(0.1, 0.42, 0.48, 0.25, 0.5, 0)
          .close(),
      ),
    },
    {
      id: "leaf",
      name: "Leaf",
      category: "organic",
      geometry: De((l) =>
        l.moveTo(0.1, 1).curveTo(0, 0.55, 0.35, 0.08, 1, 0).curveTo(0.95, 0.62, 0.55, 1, 0.1, 1).close(),
      ),
    },
    {
      id: "flame",
      name: "Flame",
      category: "organic",
      geometry: De((l) =>
        l
          .moveTo(0.52, 0)
          .curveTo(0.6, 0.25, 0.95, 0.4, 0.95, 0.68)
          .curveTo(0.95, 0.88, 0.76, 1, 0.5, 1)
          .curveTo(0.24, 1, 0.05, 0.88, 0.05, 0.66)
          .curveTo(0.05, 0.5, 0.15, 0.38, 0.24, 0.26)
          .curveTo(0.27, 0.38, 0.32, 0.45, 0.4, 0.49)
          .curveTo(0.36, 0.3, 0.42, 0.14, 0.52, 0)
          .close(),
      ),
    },
    { id: "cloud", name: "Cloud", category: "organic", geometry: j_ },
    {
      id: "petal",
      name: "Petal",
      category: "organic",
      geometry: De((l) =>
        l
          .moveTo(0.5, 1)
          .curveTo(0.1, 0.7, 0, 0.35, 0.15, 0.15)
          .curveTo(0.3, -0.05, 0.7, -0.05, 0.85, 0.15)
          .curveTo(1, 0.35, 0.9, 0.7, 0.5, 1)
          .close(),
      ),
    },
    {
      id: "eye",
      name: "Eye",
      category: "organic",
      geometry: De((l) =>
        l
          .moveTo(0, 0.5)
          .curveTo(0.25, 0.05, 0.75, 0.05, 1, 0.5)
          .curveTo(0.75, 0.95, 0.25, 0.95, 0, 0.5)
          .close()
          .ellipse(0.5, 0.5, 0.16, 0.16, !0),
      ),
    },
    {
      id: "bean",
      name: "Bean",
      category: "organic",
      geometry: De((l) =>
        l.smoothClosed([
          [0.22, 0.06],
          [0.5, 0.24],
          [0.8, 0.08],
          [0.98, 0.34],
          [0.86, 0.74],
          [0.5, 0.94],
          [0.14, 0.82],
          [0.02, 0.4],
        ]),
      ),
    },
    {
      id: "egg",
      name: "Egg",
      category: "organic",
      geometry: De((l) =>
        l
          .moveTo(0.5, 0)
          .curveTo(0.8, 0, 1, 0.42, 1, 0.64)
          .curveTo(1, 0.87, 0.78, 1, 0.5, 1)
          .curveTo(0.22, 1, 0, 0.87, 0, 0.64)
          .curveTo(0, 0.42, 0.2, 0, 0.5, 0)
          .close(),
      ),
    },
    {
      id: "blob",
      name: "Organic Blob",
      category: "organic",
      geometry: De((l) =>
        l.smoothClosed(
          [1, 0.78, 0.96, 0.7, 1.04, 0.84, 0.9].map((a, u) => {
            const o = (u / 7) * Math.PI * 2;
            return [a * Math.cos(o), a * Math.sin(o)];
          }),
        ),
      ),
    },
    {
      id: "mushroom-cap",
      name: "Mushroom Cap",
      category: "organic",
      geometry: De((l) =>
        l
          .moveTo(0, 0.85)
          .curveTo(0, 0.3, 0.28, 0, 0.5, 0)
          .curveTo(0.72, 0, 1, 0.3, 1, 0.85)
          .curveTo(0.7, 0.7, 0.3, 0.7, 0, 0.85)
          .close(),
      ),
    },
    { id: "splat", name: "Splat", category: "organic", geometry: M_ },
  ],
  l1 = new Map(wf.map((l) => [l.id, l]));
function Gf(l) {
  return l1.get(l);
}
function k_(l) {
  return l1.get(l)?.geometry.kind === "poly";
}
let gf = 0;
function yc(l = "n") {
  return (
    (gf = (gf + 1) % 1e6),
    `${l}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}${gf.toString(36)}`
  );
}
function wu(l, a, u = null, o = 0) {
  for (const s of l) (a(s, u, o), s.type === "group" && wu(s.children, a, s, o + 1));
}
function ct(l, a) {
  for (const u of l) {
    if (u.id === a) return u;
    if (u.type === "group") {
      const o = ct(u.children, a);
      if (o) return o;
    }
  }
}
function gi(l, a, u = []) {
  for (const o of l) {
    if (o.id === a) return u;
    if (o.type === "group") {
      const s = gi(o.children, a, [...u, o]);
      if (s) return s;
    }
  }
  return null;
}
function Vf(l, a) {
  const u = l.findIndex((s) => s.id === a);
  if (u >= 0) return { parentId: null, siblings: l, index: u };
  let o = null;
  return (
    wu(l, (s) => {
      if (o || s.type !== "group") return;
      const f = s.children.findIndex((d) => d.id === a);
      f >= 0 && (o = { parentId: s.id, siblings: s.children, index: f });
    }),
    o
  );
}
function Dl(l) {
  let a = 0;
  return (
    wu(l, (u) => {
      u.type !== "group" && a++;
    }),
    a
  );
}
function ssKeepsAspect(L, ids) {
  const leaves = da(L, ids);
  return leaves.length > 0 && leaves.every((n) => n.type === "image" || n.type === "text");
}
function ssIsLeaf(n) {
  return !!n && n.type !== "group";
}
const ssMaxObjects = 200;
function ssTopCount(l) {
  return l.length;
}
function da(l, a) {
  const u = new Set(a),
    o = [],
    s = (f, d) => {
      for (const m of f) {
        const y = d || u.has(m.id);
        m.type !== "group" ? y && o.push(m) : s(m.children, y);
      }
    };
  return (s(l, !1), o);
}
function In(l, a) {
  const u = ct(l, a);
  return u ? u.locked || (gi(l, a) ?? []).some((o) => o.locked) : !1;
}
function R_(l) {
  const a = new Map();
  let u = 0;
  return (wu(l, (o) => a.set(o.id, u++)), a);
}
function Kn(l, a) {
  const u = new Set(a),
    o = R_(l);
  return a
    .filter((s, f) => a.indexOf(s) === f && o.has(s))
    .filter((s) => !(gi(l, s) ?? []).some((f) => u.has(f.id)))
    .sort((s, f) => o.get(s) - o.get(f));
}
function Xf(l, a) {
  return l.map((u) => (u.type === "group" ? a({ ...u, children: Xf(u.children, a) }) : a(u)));
}
function U_(l, a, u) {
  return Xf(l, (o) => (o.id === a ? u(o) : o));
}
function fi(l, a, u) {
  const o = new Set(a),
    s = (f, d) =>
      f.map((m) => {
        const y = d || o.has(m.id);
        return m.type !== "group" ? (y ? u(m) : m) : { ...m, children: s(m.children, y) };
      });
  return s(l, !1);
}
function xc(l) {
  return l
    .map((a) => (a.type === "group" ? { ...a, children: xc(a.children) } : a))
    .filter((a) => a.type !== "group" || a.children.length > 0);
}
function Z_(l, a) {
  const u = new Set(a),
    o = (s) =>
      s.filter((f) => !u.has(f.id)).map((f) => (f.type === "group" ? { ...f, children: o(f.children) } : f));
  return xc(o(l));
}
function gc(l, a, u, o) {
  if (a === null) {
    const s = [...l];
    return (s.splice(Math.max(0, Math.min(u, s.length)), 0, ...o), s);
  }
  return Xf(l, (s) => {
    if (s.id !== a || s.type !== "group") return s;
    const f = [...s.children];
    return (f.splice(Math.max(0, Math.min(u, f.length)), 0, ...o), { ...s, children: f });
  });
}
function Qf(l) {
  return l.type !== "group"
    ? { ...l, id: yc("s") }
    : l.tag !== void 0
      ? Qf({ ...l, tag: void 0 })
    : { ...l, id: yc("g"), children: l.children.map((a) => Qf(a)) };
}
function H_(l, a, u, o) {
  const s = Kn(l, a);
  if (s.length === 0) return null;
  const f = s[s.length - 1],
    d = Vf(l, f),
    m = s.map((N) => ct(l, N)),
    y = d.siblings.slice(0, d.index).filter((N) => s.includes(N.id)).length,
    v = { type: "group", id: u, name: o, children: m, visible: !0, locked: !1, collapsed: !1 },
    S = new Set(s),
    b = (N) =>
      N.filter((H) => !S.has(H.id)).map((H) => (H.type === "group" ? { ...H, children: b(H.children) } : H)),
    x = b(l);
  return xc(gc(x, d.parentId, d.index - y, [v]));
}
function $_(l, a) {
  const u = new Set(a),
    o = [],
    s = (f) =>
      f.flatMap((d) => {
        if (d.type !== "group") return [d];
        const m = s(d.children);
        return u.has(d.id) ? (o.push(...m.map((y) => y.id)), m) : [{ ...d, children: m }];
      });
  return { layers: s(l), released: o };
}
function B_(l, a, u) {
  const o = new Set(Kn(l, a)),
    s = (f) => {
      let d = f.map((m) => (m.type === "group" ? { ...m, children: s(m.children) } : m));
      if (!d.some((m) => o.has(m.id))) return d;
      if (u === "front") d = [...d.filter((m) => !o.has(m.id)), ...d.filter((m) => o.has(m.id))];
      else if (u === "back") d = [...d.filter((m) => o.has(m.id)), ...d.filter((m) => !o.has(m.id))];
      else if (u === "forward")
        for (let m = d.length - 2; m >= 0; m--)
          o.has(d[m].id) && !o.has(d[m + 1].id) && ([d[m], d[m + 1]] = [d[m + 1], d[m]]);
      else
        for (let m = 1; m < d.length; m++)
          o.has(d[m].id) && !o.has(d[m - 1].id) && ([d[m], d[m - 1]] = [d[m - 1], d[m]]);
      return d;
    };
  return s(l);
}
function L_(l, a, u, o) {
  const s = Kn(l, a).filter((b) => b !== u);
  if (s.length === 0 || (gi(l, u) ?? []).some((b) => s.includes(b.id))) return l;
  const d = s.map((b) => ct(l, b)),
    m = new Set(s),
    y = (b) =>
      b.filter((x) => !m.has(x.id)).map((x) => (x.type === "group" ? { ...x, children: y(x.children) } : x)),
    v = y(l);
  let S;
  if (o === "inside") {
    const b = ct(v, u);
    if (!b || b.type !== "group") return l;
    S = gc(v, u, b.children.length, d);
  } else {
    const b = Vf(v, u);
    if (!b) return l;
    S = gc(v, b.parentId, o === "above" ? b.index + 1 : b.index, d);
  }
  return xc(S);
}
const At = 1e3,
  Mt = 20,
  a1 = "shaper-project",
  ssLegacyFormats = ["shapesmith-project"],
  i1 = 4;
function ng() {
  return { background: "white", layers: [] };
}
const u1 = Math.PI / 180;
function di(l) {
  let a = l % 360;
  return (a > 180 && (a -= 360), a <= -180 && (a += 360), Math.round(a * 1e3) / 1e3);
}
function zu(l, a, u) {
  const o = u * u1,
    s = Math.cos(o),
    f = Math.sin(o),
    d = l.x - a.x,
    m = l.y - a.y;
  return { x: a.x + d * s - m * f, y: a.y + d * f + m * s };
}
function Y_(l) {
  const a = l.width / 2,
    u = l.height / 2,
    o = { x: l.x, y: l.y };
  return [
    { x: l.x - a, y: l.y - u },
    { x: l.x + a, y: l.y - u },
    { x: l.x + a, y: l.y + u },
    { x: l.x - a, y: l.y + u },
  ].map((s) => zu(s, o, l.rotation));
}
function Kf(l) {
  if (l.length === 0) return null;
  let a = 1 / 0,
    u = 1 / 0,
    o = -1 / 0,
    s = -1 / 0;
  for (const f of l)
    for (const d of Y_(f))
      ((a = Math.min(a, d.x)), (u = Math.min(u, d.y)), (o = Math.max(o, d.x)), (s = Math.max(s, d.y)));
  return { x: a, y: u, w: o - a, h: s - u };
}
function Wn(l, a) {
  return Kf(da(l, a));
}
function Nf(l, a, u) {
  return { ...l, x: l.x + a, y: l.y + u };
}
function q_(l, a, u) {
  const o = zu({ x: l.x, y: l.y }, a, u);
  return { ...l, x: o.x, y: o.y, rotation: di(l.rotation + u) };
}
function o1(l, a, u, o) {
  const s = l.rotation * u1,
    f = Math.abs(Math.cos(s)),
    d = Math.abs(Math.sin(s)),
    m = Math.hypot(u * f, o * d),
    y = Math.hypot(u * d, o * f);
  return {
    ...l,
    x: a.x + (l.x - a.x) * u,
    y: a.y + (l.y - a.y) * o,
    width: Math.max(1, l.width * m),
    height: Math.max(1, l.height * y),
  };
}
function G_(l, a, u) {
  return u === "x"
    ? { ...l, x: 2 * a.x - l.x, flipX: !l.flipX, rotation: di(-l.rotation) }
    : { ...l, y: 2 * a.y - l.y, flipY: !l.flipY, rotation: di(-l.rotation) };
}
function Rl(l, a, u, o) {
  return fi(l, a, (s) => Nf(s, u, o));
}
function c1(l) {
  return { x: l.x + l.w / 2, y: l.y + l.h / 2 };
}
function V_(l, a, u) {
  const o = Wn(l, a);
  if (!o) return l;
  const s = c1(o);
  return fi(l, a, (f) => G_(f, s, u));
}
function r1(l, a, u, o) {
  const s = Wn(l, a);
  if (!s) return l;
  const f = o ?? c1(s);
  return fi(l, a, (d) => q_(d, f, u));
}
function X_(l, a, u, ref) {
  if (a.length === 0) return l;
  const toCanvas = ref ? ref === "canvas" : a.length === 1,
    o = toCanvas ? { x: 0, y: 0, w: At, h: At } : ssVisibleBounds(l, a);
  if (!o) return l;
  let s = l;
  for (const f of a) {
    const d = ssVisibleBounds(s, [f]);
    if (!d) continue;
    let m = 0,
      y = 0;
    (u === "left" && (m = o.x - d.x),
      u === "right" && (m = o.x + o.w - (d.x + d.w)),
      u === "hcenter" && (m = o.x + o.w / 2 - (d.x + d.w / 2)),
      u === "top" && (y = o.y - d.y),
      u === "bottom" && (y = o.y + o.h - (d.y + d.h)),
      u === "vcenter" && (y = o.y + o.h / 2 - (d.y + d.h / 2)),
      (s = Rl(s, [f], m, y)));
  }
  return s;
}
function Q_(l, a, u) {
  if (a.length < 3) return l;
  const o = a.map((N) => ({ id: N, b: ssVisibleBounds(l, [N]) })).filter((N) => N.b),
    s = (N) => (u === "x" ? N.x : N.y),
    f = (N) => (u === "x" ? N.w : N.h);
  o.sort((N, H) => s(N.b) + f(N.b) / 2 - (s(H.b) + f(H.b) / 2));
  const d = o[0].b,
    m = o[o.length - 1].b,
    y = s(m) + f(m) - s(d),
    v = o.reduce((N, H) => N + f(H.b), 0),
    S = (y - v) / (o.length - 1);
  let b = s(d),
    x = l;
  for (const N of o) {
    const H = b - s(N.b);
    ((x = u === "x" ? Rl(x, [N.id], H, 0) : Rl(x, [N.id], 0, H)), (b += f(N.b) + S));
  }
  return x;
}
const lg = 0.05,
  ag = 16,
  // v6: the smallest zoom is the comfortable "whole artboard" view for the current workspace size
  // (artboard = 86% of the shorter workspace side, ~58% at a 1440 × 900 window), never a thumbnail.
  ssFitZoom = (v) => Math.max(0.02, Math.min(ag, (Math.min(v.viewportW, v.viewportH) * 0.86) / At)),
  ssCenteredPan = (v, z) => ({ panX: (v.viewportW - At * z) / 2, panY: (v.viewportH - At * z) / 2 }),
  ci = new WeakMap();
let K_ = 0;
function ic(l, a, leaves = 0) {
  const L = l().doc.layers,
    u = ssTopCount(L);
  if (a > 0 && u + a > Mt) {
    const o = Mt - u;
    return (
      l().showToast(
        o <= 0
          ? `Layer limit reached (${Mt}/${Mt}). Delete or group layers to add another.`
          : `Only ${o} more layer${o === 1 ? "" : "s"} can be added (limit ${Mt}); this needs ${a}.`,
      ),
      !1
    );
  }
  return leaves > 0 && Dl(L) + leaves > ssMaxObjects
    ? (l().showToast(`This would exceed ${ssMaxObjects} objects in total, the most the editor supports.`), !1)
    : !0;
}
function ssTopAdded(L, ids) {
  const top = new Set(L.map((n) => n.id));
  return ids.filter((i) => top.has(i)).length;
}
function gn(l) {
  return l.selection.filter((a) => !In(l.doc.layers, a));
}
function ig(l, a, u, o) {
  let s = l;
  const f = [];
  for (const d of [...a].reverse()) {
    const m = ct(s, d),
      y = Vf(s, d);
    if (!m || !y) continue;
    const v = Qf(m);
    ((v.name = m.name),
      (s = gc(s, y.parentId, y.index + 1, [v])),
      (s = Rl(s, [v.id], u, o)),
      f.unshift(v.id));
  }
  return { layers: s, ids: f };
}
function ug(l, a) {
  const u = new Set();
  if ((wu(l, (s) => u.add(s.name)), !u.has(a))) return a;
  let o = 2;
  for (; u.has(`${a} ${o}`); ) o++;
  return `${a} ${o}`;
}
const F = Wg()((l, a) => ({
    doc: ng(),
    projectName: "Untitled",
    selection: [],
    past: [],
    future: [],
    dirty: !1,
    gestureBase: null,
    clipboard: null,
    pasteCount: 0,
    newStyle: { fill: { enabled: !0, color: "black" }, stroke: { enabled: !1, color: "black", width: 8 } },
    snapping: !0,
    grid: !0,
    centerGuides: !1,
    view: { zoom: 0.6, panX: 0, panY: 0, viewportW: 800, viewportH: 600 },
    toast: null,
    commit: (u, o) => {
      const s = a();
      if (u === s.doc && !o) return;
      if (u !== s.doc) {
        const tl = ssAssignTags(u.layers);
        tl !== u.layers && (u = { ...u, layers: tl });
      }
      const f = Kn(u.layers, o ?? s.selection);
      if (u === s.doc) {
        l({ selection: f });
        return;
      }
      (ci.set(s.doc, s.selection),
        l({ doc: u, selection: f, past: [...s.past, s.doc].slice(-100), future: [], dirty: !0 }));
    },
    beginGesture: () => {
      a().gestureBase || (ci.set(a().doc, a().selection), l({ gestureBase: a().doc }));
    },
    updateGesture: (u) => l({ doc: u }),
    endGesture: () => {
      const { gestureBase: u, doc: o, past: s } = a();
      u &&
        l(
          u !== o
            ? { past: [...s, u].slice(-100), future: [], dirty: !0, gestureBase: null }
            : { gestureBase: null },
        );
    },
    undo: () => {
      a().endGesture();
      const { past: u, future: o, doc: s, selection: f } = a();
      if (u.length === 0) return;
      const d = u[u.length - 1];
      ci.set(s, f);
      const m = ci.get(d) ?? f;
      l({ doc: d, past: u.slice(0, -1), future: [s, ...o], dirty: !0, selection: Kn(d.layers, m) });
    },
    redo: () => {
      a().endGesture();
      const { past: u, future: o, doc: s, selection: f } = a();
      if (o.length === 0) return;
      const d = o[0];
      ci.set(s, f);
      const m = ci.get(d) ?? f;
      l({ doc: d, past: [...u, s].slice(-100), future: o.slice(1), dirty: !0, selection: Kn(d.layers, m) });
    },
    select: (u) => l({ selection: Kn(a().doc.layers, u) }),
    toggleSelect: (u) => {
      const { selection: o, doc: s } = a(),
        f = o.includes(u) ? o.filter((d) => d !== u) : [...o, u];
      l({ selection: Kn(s.layers, f) });
    },
    selectAll: () => {
      const { doc: u } = a();
      l({ selection: u.layers.filter((o) => o.visible && !o.locked).map((o) => o.id) });
    },
    clearSelection: () => l({ selection: [] }),
    addShape: (u) => {
      const o = Gf(u);
      if (!o || !ic(a, 1, 1)) return;
      const { doc: s, newStyle: f } = a(),
        d = 300,
        m = o.geometry.aspect,
        y = m >= 1 ? d : d * m,
        v = m >= 1 ? d / m : d,
        S = {
          type: "shape",
          id: yc("s"),
          name: ug(s.layers, o.name),
          shapeId: u,
          x: At / 2,
          y: At / 2,
          width: y,
          height: v,
          rotation: 0,
          flipX: !1,
          flipY: !1,
          fill: { ...f.fill },
          stroke: { ...f.stroke },
          opacity: 1,
          rounding: ssRoundingFromRadius(u, y, v, o.defaultCornerRadius ?? 0),
          visible: !0,
          locked: !1,
        };
      a().commit({ ...s, layers: [...s.layers, S] }, [S.id]);
    },
    addImage: ({ src: u, w: o, h: s, name: f }) => {
      if (!ic(a, 1, 1)) return;
      const d = a().doc,
        k = Math.min(1, 400 / Math.max(o, s)),
        m = {
          type: "image",
          id: yc("s"),
          name: ug(d.layers, f || "Image"),
          src: u,
          naturalWidth: o,
          naturalHeight: s,
          x: At / 2,
          y: At / 2,
          width: Math.max(1, o * k),
          height: Math.max(1, s * k),
          rotation: 0,
          flipX: !1,
          flipY: !1,
          opacity: 1,
          visible: !0,
          locked: !1,
        };
      a().commit({ ...d, layers: [...d.layers, m] }, [m.id]);
    },
    setNodesProp: (ids, fn, live = !1) => {
      const o = a(),
        L = o.doc.layers,
        set = new Set(Kn(L, ids).filter((i) => !In(L, i)));
      if (!set.size) return;
      const map = (l) => l.map((n) => (set.has(n.id) ? fn(n) : n.type === "group" ? { ...n, children: map(n.children) } : n)),
        m = { ...o.doc, layers: map(L) };
      live ? (o.beginGesture(), o.updateGesture(m)) : o.commit(m);
    },
    pathfinder: (op) => {
      const o = a();
      ssHoldEnd();
      const r = op === "divide" ? ssDivide(o.doc.layers, gn(o)) : ssPathfinder(o.doc.layers, gn(o), op);
      if (r.error) return (o.showToast(r.error), !1);
      return (o.commit({ ...o.doc, layers: r.layers }, r.ids ?? [r.id]), !0);
    },
    addText: () => {
      if (!ic(a, 1, 1)) return;
      const { doc: u, newStyle: o } = a(),
        s = {
          type: "text",
          id: yc("s"),
          name: "Your Title",
          text: "Your Title",
          font: "sans",
          fontSize: 96,
          color: o.fill.color,
          allCaps: !1,
          x: At / 2,
          y: At / 2,
          rotation: 0,
          flipX: !1,
          flipY: !1,
          opacity: 1,
          visible: !0,
          locked: !1,
        },
        f = ssMeasureText(s),
        d = { ...s, width: f.w, height: f.h };
      (a().commit({ ...u, layers: [...u.layers, d] }, [d.id]),
        setTimeout(() => window.dispatchEvent(new CustomEvent("ss-edit-text")), 30));
    },
    deleteSelection: () => {
      const u = a(),
        o = gn(u);
      o.length !== 0 && u.commit({ ...u.doc, layers: Z_(u.doc.layers, o) }, []);
    },
    duplicateSelection: (u = 20) => {
      const o = a(),
        s = gn(o);
      if (s.length === 0) return null;
      const f = Dl(s.map((m) => ct(o.doc.layers, m)).filter(Boolean));
      if (!ic(a, ssTopAdded(o.doc.layers, s), f)) return null;
      const d = ig(o.doc.layers, s, u, u);
      return (o.commit({ ...o.doc, layers: d.layers }, d.ids), d.ids);
    },
    duplicateForDrag: () => {
      const u = a(),
        o = gn(u);
      if (o.length === 0) return null;
      const s = Dl(o.map((d) => ct(u.doc.layers, d)).filter(Boolean));
      if (!ic(a, ssTopAdded(u.doc.layers, o), s)) return null;
      const f = ig(u.doc.layers, o, 0, 0);
      return (l({ doc: { ...u.doc, layers: f.layers }, selection: f.ids }), f.ids);
    },
    copySelection: () => {
      const u = a(),
        o = Kn(u.doc.layers, u.selection)
          .map((s) => ct(u.doc.layers, s))
          .filter(Boolean);
      o.length && l({ clipboard: structuredClone(o), pasteCount: 0 });
    },
    cutSelection: () => {
      (a().copySelection(), a().deleteSelection());
    },
    paste: () => {
      const u = a();
      if (!u.clipboard || u.clipboard.length === 0 || !ic(a, u.clipboard.length, Dl(u.clipboard))) return;
      const o = (u.pasteCount + 1) * 20,
        s = u.clipboard.map((m) => Qf(m)),
        f = s.map((m) => m.id),
        d = Rl([...u.doc.layers, ...s], f, o, o);
      (l({ pasteCount: u.pasteCount + 1 }), u.commit({ ...u.doc, layers: d }, f));
    },
    groupSelection: () => {
      const u = a(),
        o = gn(u);
      if (o.length < 1 || (o.length === 1 && ct(u.doc.layers, o[0])?.type === "group")) return;
      const s = yc("g"),
        f = H_(u.doc.layers, o, s, ug(u.doc.layers, "Group"));
      f && u.commit({ ...u.doc, layers: f }, [s]);
    },
    ungroupSelection: () => {
      const u = a(),
        o = gn(u).filter((d) => ct(u.doc.layers, d)?.type === "group");
      if (o.length === 0) return;
      const s = $_(u.doc.layers, o),
        f = u.selection.filter((d) => !o.includes(d)),
        add = ssTopCount(s.layers) - ssTopCount(u.doc.layers);
      if (add > 0 && ssTopCount(u.doc.layers) + add > Mt) {
        u.showToast(
          `Can't ungroup: this would make ${ssTopCount(u.doc.layers) + add} layers, over the ${Mt}-layer limit. Delete or group other layers first.`,
        );
        return;
      }
      u.commit({ ...u.doc, layers: s.layers }, [...f, ...s.released]);
    },
    scaleSelection: (u) => {
      const o = a(),
        s = gn(o);
      if (!s.length || !(u > 0)) return;
      const f = Wn(o.doc.layers, s);
      if (!f) return;
      const d = c1(f);
      o.commit({ ...o.doc, layers: fi(o.doc.layers, s, (m) => o1(m, d, u, u)) });
    },
    setSelectionLocked: (u) => {
      const o = a(),
        s = o.doc.layers,
        f = Kn(s, o.selection);
      if (!f.length) return;
      const d = new Set();
      if (u) for (const y of f) In(s, y) || d.add(y);
      else
        for (const y of f)
          if (In(s, y)) {
            ct(s, y)?.locked && d.add(y);
            for (const v of gi(s, y) ?? []) v.locked && d.add(v.id);
          }
      if (!d.size) return;
      const m = Xf(s, (y) => (d.has(y.id) ? { ...y, locked: !!u } : y));
      o.commit({ ...o.doc, layers: m }, u ? o.selection.filter((y) => !d.has(y)) : f);
    },
    nudge: (u, o) => {
      const s = a(),
        f = gn(s);
      f.length && s.commit({ ...s.doc, layers: Rl(s.doc.layers, f, u, o) });
    },
    flipSelection: (u) => {
      const o = a(),
        s = gn(o);
      s.length && o.commit({ ...o.doc, layers: V_(o.doc.layers, s, u) });
    },
    rotateSelectionBy: (u) => {
      const o = a(),
        s = gn(o);
      s.length && u && o.commit({ ...o.doc, layers: r1(o.doc.layers, s, u) });
    },
    align: (u, ref) => {
      const o = a(),
        s = gn(o);
      if (!s.length || (ref === "selection" && s.length < 2)) return;
      const f = X_(o.doc.layers, s, u, ref);
      ssOrderKey(f) === ssOrderKey(o.doc.layers) && JSON.stringify(f) !== JSON.stringify(o.doc.layers) && o.commit({ ...o.doc, layers: f });
    },
    distribute: (u) => {
      const o = a(),
        s = gn(o);
      s.length >= 3 && o.commit({ ...o.doc, layers: Q_(o.doc.layers, s, u) });
    },
    reorderSelection: (u) => {
      const o = a(),
        s = gn(o);
      s.length && o.commit({ ...o.doc, layers: B_(o.doc.layers, s, u) });
    },
    moveLayers: (u, o, s) => {
      const f = a(),
        d = L_(f.doc.layers, u, o, s);
      if (d !== f.doc.layers && ssTopCount(d) > Mt && ssTopCount(d) > ssTopCount(f.doc.layers)) {
        f.showToast(`Can't move out of the group: that would exceed the ${Mt}-layer limit.`);
        return;
      }
      d !== f.doc.layers && f.commit({ ...f.doc, layers: d });
    },
    updateShapes: (u, o, s = !1) => {
      const f = a(),
        d = u.filter((y) => !In(f.doc.layers, y));
      if (!d.length) return;
      const m = { ...f.doc, layers: fi(f.doc.layers, d, o) };
      s ? (f.beginGesture(), f.updateGesture(m)) : f.commit(m);
    },
    setNodeProps: (u, o, s = !0) => {
      const f = a(),
        d = U_(f.doc.layers, u, (y) => ({ ...y, ...o }));
      let m = f.selection;
      ((o.locked || o.visible === !1) && (m = m.filter((y) => y !== u)),
        s ? f.commit({ ...f.doc, layers: d }, m) : l({ doc: { ...f.doc, layers: d }, selection: m }));
    },
    setBackground: (u) => {
      const o = a();
      o.doc.background !== u && o.commit({ ...o.doc, background: u });
    },
    setNewStyle: (u) => l({ newStyle: { ...a().newStyle, ...u } }),
    newProject: () => {
      (l({
        doc: ng(),
        projectName: "Untitled",
        selection: [],
        past: [],
        future: [],
        dirty: !1,
        gestureBase: null,
      }),
        a().fitToScreen());
    },
    loadProject: (u, o) => {
      (l({ doc: u, projectName: o, selection: [], past: [], future: [], dirty: !1, gestureBase: null }),
        a().fitToScreen());
    },
    setProjectName: (u) => l({ projectName: u || "Untitled" }),
    markSaved: () => l({ dirty: !1 }),
    setView: (u) => {
      const old = a().view,
        v = { ...old, ...u };
      // window / panel resize: stay fitted when at the minimum, and never fall below the new minimum
      if ((u.viewportW !== void 0 && u.viewportW !== old.viewportW) || (u.viewportH !== void 0 && u.viewportH !== old.viewportH)) {
        const fit = ssFitZoom(v);
        (old.zoom <= ssFitZoom(old) * 1.001 || v.zoom < fit) && Object.assign(v, { zoom: fit }, ssCenteredPan(v, fit));
      }
      l({ view: v });
    },
    fitToScreen: () => {
      const { view: u } = a(),
        o = ssFitZoom(u);
      l({ view: { ...u, zoom: o, ...ssCenteredPan(u, o) } });
    },
    zoomBy: (u, o) => {
      const { view: s } = a();
      if ((a().setZoom(s.zoom * u), o)) {
        const d = a().view.zoom / s.zoom;
        l({ view: { ...a().view, panX: o.x - (o.x - s.panX) * d, panY: o.y - (o.y - s.panY) * d } });
      }
      u < 1 && a().ssEaseToCenter();
    },
    setZoom: (u) => {
      const { view: o } = a(),
        s = Math.max(ssFitZoom(o), Math.min(ag, u)),
        f = o.viewportW / 2,
        d = o.viewportH / 2,
        m = s / o.zoom;
      (l({ view: { ...o, zoom: s, panX: f - (f - o.panX) * m, panY: d - (d - o.panY) * m } }), s < o.zoom && a().ssEaseToCenter());
    },
    // While zooming out, glide the artboard back to the centre over the last 50% above the minimum,
    // so it arrives centred exactly at the minimum zoom without a jump.
    ssEaseToCenter: () => {
      const v = a().view,
        fit = ssFitZoom(v),
        t = Math.max(0, Math.min(1, (v.zoom - fit) / (fit * 0.5))),
        c = ssCenteredPan(v, v.zoom);
      l({ view: { ...v, panX: c.panX + (v.panX - c.panX) * t, panY: c.panY + (v.panY - c.panY) * t } });
    },
    toggle: (u) => l({ [u]: !a()[u] }),
    showToast: (u) => l({ toast: { id: ++K_, message: u } }),
  })),
  s1 = (l) => ssTopCount(l.doc.layers),
  f1 = [
    { key: "red", name: "Red", hex: "#D7322D", group: "hue" },
    { key: "red-orange", name: "Red-orange", hex: "#E85A2C", group: "hue" },
    { key: "orange", name: "Orange", hex: "#F28A24", group: "hue" },
    { key: "yellow", name: "Yellow", hex: "#F6C928", group: "hue" },
    { key: "yellow-green", name: "Yellow-green", hex: "#A4C639", group: "hue" },
    { key: "green", name: "Green", hex: "#3E9E4F", group: "hue" },
    { key: "teal", name: "Teal", hex: "#17918A", group: "hue" },
    { key: "cyan", name: "Cyan", hex: "#2AB3D6", group: "hue" },
    { key: "blue", name: "Blue", hex: "#2C6BD1", group: "hue" },
    { key: "indigo", name: "Indigo", hex: "#3F43A8", group: "hue" },
    { key: "purple", name: "Purple", hex: "#7A3DAE", group: "hue" },
    { key: "magenta", name: "Magenta", hex: "#C7378F", group: "hue" },
    { key: "white", name: "White", hex: "#FFFFFF", group: "neutral" },
    { key: "light-gray", name: "Light gray", hex: "#C9C9C9", group: "neutral" },
    { key: "medium-gray", name: "Medium gray", hex: "#8E8E8E", group: "neutral" },
    { key: "dark-gray", name: "Dark gray", hex: "#4A4A4A", group: "neutral" },
    { key: "black", name: "Black", hex: "#151515", group: "neutral" },
    { key: "light-brown", name: "Light brown", hex: "#C59B6D", group: "brown" },
    { key: "medium-brown", name: "Medium brown", hex: "#8A5A36", group: "brown" },
    { key: "dark-brown", name: "Dark brown", hex: "#4B3122", group: "brown" },
  ],
  Jf = new Map(f1.map((l) => [l.key, l])),
  J_ = "#FF00FF";
function pc(l) {
  return Jf.get(l)?.hex ?? J_;
}
function og(l) {
  return Jf.get(l)?.name ?? l;
}
function F_(l) {
  return Jf.has(l);
}
const uc = new Map();
// Vector outline of a shape in its own (centred) coordinates. Order (v5): original geometry ->
// Pixelate (if the shape or one of its groups is pixelated) -> Rounded Edges, so rounding is always
// the final operation and works on the visible (pixelated) contour. Always derived from the
// original data; Unite/Subtract/Divide bake the visible outline into fresh geometry.
function ssBaseD(l) {
  const r = Math.max(0, Math.min(1, l.rounding ?? 0)),
    g = ssGeomOf(l),
    a = `${l.geometry ? ssGeomKey(l.geometry) : l.shapeId}|${l.width.toFixed(2)}|${l.height.toFixed(2)}|${r.toFixed(4)}`;
  let u = uc.get(a);
  if (u === void 0)
    ((u = g ? ssRoundedD(ssGeomSubs(g), l.width, l.height, r, l.shapeId === "custom" ? { soft: !0 } : void 0) : ""), uc.size > 4e3 && uc.clear(), uc.set(a, u));
  return u;
}
function ssPixFor(l, layers) {
  const grid = ssPixGridFor(l, layers === void 0 ? F.getState().doc.layers : layers);
  if (!grid) return null;
  const r = Math.max(0, Math.min(1, l.rounding ?? 0)),
    px = ssPixelPaths(l, ssBaseD(r > 0 ? { ...l, rounding: 0 } : l), grid);
  return r > 0 ? ssRoundPixel(px, l, r) : px;
}
// Round the corners of a pixelated outline (fill and outline paths, in the shape's own coordinates)
const ssPixRoundCache = new Map();
function ssRoundPixel(px, l, r) {
  const W = l.width || 1,
    H = l.height || 1,
    key = `${r.toFixed(4)}|${W}|${H}|${px.fill.length}|${px.fill}|${px.stroke}`;
  let out = ssPixRoundCache.get(key);
  if (out) return out;
  const round = (d) =>
    d
      ? ssRoundedD(
          ssParseD(d).map((sp) => ({ s: [sp.s[0] / W + 0.5, sp.s[1] / H + 0.5], g: sp.g.map((g) => [g[0] / W + 0.5, g[1] / H + 0.5]) })),
          W,
          H,
          r,
          { rect: !0 },
        )
      : d;
  out = { fill: round(px.fill), stroke: round(px.stroke) };
  return (ssPixRoundCache.size > 300 && ssPixRoundCache.clear(), ssPixRoundCache.set(key, out), out);
}
function Ff(l, layers) {
  const px = l.type === "shape" ? ssPixFor(l, layers) : null;
  return px ? px.fill : ssBaseD(l);
}
function If(l) {
  const a = l.flipX ? -1 : 1,
    u = l.flipY ? -1 : 1;
  return `translate(${l.x} ${l.y}) rotate(${l.rotation}) scale(${a} ${u})`;
}
function Wf(l) {
  return {
    fill: l.fill.enabled ? pc(l.fill.color) : "none",
    stroke: l.stroke.enabled && l.stroke.width > 0 ? pc(l.stroke.color) : "none",
    strokeWidth: l.stroke.enabled ? l.stroke.width : 0,
    opacity: l.opacity,
  };
}
function I_(l, layers, ctx = "x") {
  const a = Wf(l);
  if (a.fill === "none" && a.stroke === "none") return "";
  const pat = ssFillPattern(l),
    pid = pat ? ssPatternId(ctx, l) : null,
    fill = pat ? `url(#${pid})` : a.fill,
    defs = pat ? `<defs>${ssPatternSvg(pid, pat, a.fill)}</defs>` : "",
    px = ssPixFor(l, layers),
    op = a.opacity < 1 ? ` opacity="${a.opacity}"` : "";
  if (px)
    return `<g transform="${If(l)}"${op}>${defs}${px.fill && a.fill !== "none" ? `<path d="${px.fill}" fill="${fill}"/>` : ""}${px.stroke ? `<path d="${px.stroke}" fill="${a.stroke}"/>` : ""}</g>`;
  const strokeAttrs = a.stroke !== "none" ? ` stroke="${a.stroke}" stroke-width="${ssFmt(a.strokeWidth)}" stroke-linejoin="round" stroke-linecap="round"` : "";
  return pat
    ? `<g transform="${If(l)}"${op}>${defs}<path d="${Ff(l, layers)}" fill="${fill}" fill-rule="${ssFillRule(l.shapeId)}"${strokeAttrs}/></g>`
    : `<path d="${Ff(l, layers)}" transform="${If(l)}" fill="${fill}" fill-rule="${ssFillRule(l.shapeId)}"${strokeAttrs}${op}/>`;
}
// Serialise visible artwork as SVG. Groups become <g> elements, shapes stay as editable paths
// (with Rounded Edges / Pixelate / Unite results baked into the path data), patterns become
// <pattern> definitions, serif/sans text becomes outlines and images are embedded as data URLs.
function d1(l, all = l, pretty = !1, depth = 1) {
  const ind = pretty ? "\n" + "  ".repeat(depth) : "";
  let n = 0;
  return l
    .filter((a) => a.visible)
    .map((a) => {
      n++;
      if (a.type === "group") {
        const inner = d1(a.children, all, pretty, depth + 1);
        return inner ? `${ind}<g id="group-${ssEscape(a.tag ?? n)}" data-name="Group ${ssEscape(a.tag ?? "")}">${inner}${ind}</g>` : "";
      }
      const body = a.type === "shape" ? I_(a, all) : ssLeafSvgString(a);
      return body ? ind + body : "";
    })
    .join("");
}
function W_(l, a) {
  const u = At,
    o = a.background ? `<rect id="canvas-background" x="0" y="0" width="${u}" height="${u}" fill="${pc(a.background)}"/>` : "",
    pretty = !!a.pretty,
    nl = pretty ? "\n" : "",
    size = a.pixelSize ?? u,
    title = a.title ? `${nl}  <title>${ssEscape(a.title)}</title>` : "";
  return `${pretty ? '<?xml version="1.0" encoding="UTF-8"?>\n<!-- Created with Shaper -->\n' : ""}<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" version="1.1" width="${size}" height="${size}" viewBox="0 0 ${u} ${u}">${title}${nl}  <defs><clipPath id="shaper-canvas"><rect x="0" y="0" width="${u}" height="${u}"/></clipPath></defs>${nl}  ${o}${nl}  <g id="artwork" clip-path="url(#shaper-canvas)">${d1(l.layers, l.layers, pretty, 2)}${nl}  </g>${nl}</svg>${nl}`;
}
function P_(l) {
  const a = At,
    u = [0, a / 2, a],
    o = [0, a / 2, a];
  for (const s of l) (u.push(s.x, s.x + s.w / 2, s.x + s.w), o.push(s.y, s.y + s.h / 2, s.y + s.h));
  return { xs: u, ys: o };
}
function cg(l, a, u) {
  let o = 1 / 0,
    s = 0;
  for (const d of l)
    for (const m of a) {
      const y = m - d;
      Math.abs(y) < Math.abs(o) && Math.abs(y) <= u && ((o = y), (s = y));
    }
  if (o === 1 / 0) return { delta: 0, at: [] };
  const f = new Set();
  for (const d of l) for (const m of a) Math.abs(d + s - m) < 0.01 && f.add(m);
  return { delta: s, at: [...f] };
}
function eS(l, a, u) {
  const o = cg([l.x, l.x + l.w / 2, l.x + l.w], a.xs, u),
    s = cg([l.y, l.y + l.h / 2, l.y + l.h], a.ys, u);
  return { dx: o.delta, dy: s.delta, guidesX: o.at, guidesY: s.at };
}
function rg(l, a, u = 22.5) {
  return a ? l : Math.round(l / u) * u;
}
const Pf = typeof navigator < "u" && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent),
  we = Pf ? "⌘" : "Ctrl",
  sg = Pf ? "⌥" : "Alt",
  Tt = Pf ? "⇧" : "Shift";
function h1(l) {
  return l instanceof HTMLElement
    ? l.isContentEditable || l instanceof HTMLTextAreaElement || l instanceof HTMLSelectElement
      ? !0
      : l instanceof HTMLInputElement
        ? !["checkbox", "radio", "button", "range", "color"].includes(l.type)
        : !1
    : !1;
}
const nt = At,
  tS = 8,
  fg = 28,
  nS = 7,
  lS = 3,
  aS = [
    [-1, -1],
    [0, -1],
    [1, -1],
    [1, 0],
    [1, 1],
    [0, 1],
    [-1, 1],
    [-1, 0],
  ],
  iS = ["ns-resize", "nesw-resize", "ew-resize", "nwse-resize"];
function uS(l, a, u) {
  const o = (Math.atan2(a, l) * 180) / Math.PI + u,
    s = Math.round(((((o + 90) % 180) + 180) % 180) / 45) % 4;
  return iS[s];
}
function oS(l, a, u) {
  if (In(l, a)) return null;
  const o = [...(gi(l, a) ?? []).map((s) => s.id), a];
  for (let s = o.length - 1; s >= 0; s--) if (u.includes(o[s])) return o[s];
  return o[0];
}
function pf(l, a) {
  if (a.length === 1) {
    const o = ct(l, a[0]);
    if (o && o.type !== "group") return { cx: o.x, cy: o.y, w: o.width, h: o.height, rot: o.rotation };
  }
  const u = Wn(l, a);
  return u ? { cx: u.x + u.w / 2, cy: u.y + u.h / 2, w: u.w, h: u.h, rot: 0 } : null;
}
function cS() {
  const l = se.useRef(null),
    a = se.useRef(null),
    u = se.useRef(null),
    [o, s] = se.useState(!1),
    [f, d] = se.useState({ xs: [], ys: [] }),
    [m, y] = se.useState(null),
    [v, S] = se.useState(null),
    [b, x] = se.useState(!1),
    N = F((D) => D.doc),
    H = F((D) => D.selection),
    L = F((D) => D.view),
    B = F((D) => D.grid),
    ie = F((D) => D.centerGuides),
    { zoom: G, panX: P, panY: je } = L,
    he = se.useRef(!1);
  (se.useLayoutEffect(() => {
    const D = l.current,
      C = new ResizeObserver(() => {
        const Q = D.getBoundingClientRect();
        (F.getState().setView({ viewportW: Q.width, viewportH: Q.height }),
          !he.current && Q.width > 0 && ((he.current = !0), F.getState().fitToScreen()));
      });
    return (C.observe(D), () => C.disconnect());
  }, []),
    se.useEffect(() => {
      const D = (Q) => {
          Q.code === "Space" && !h1(Q.target) && (Q.preventDefault(), s(!0));
        },
        C = (Q) => {
          Q.code === "Space" && s(!1);
        };
      const B2 = () => s(!1);
      return (
        window.addEventListener("keydown", D),
        window.addEventListener("keyup", C),
        window.addEventListener("blur", B2),
        () => {
          (window.removeEventListener("keydown", D), window.removeEventListener("keyup", C), window.removeEventListener("blur", B2));
        }
      );
    }, []),
    se.useEffect(() => {
      const D = l.current,
        C = (Q) => {
          Q.preventDefault();
          const ee = F.getState(),
            V = D.getBoundingClientRect();
          Q.ctrlKey || Q.metaKey
            ? ee.zoomBy(Math.exp(-Q.deltaY * 0.01), { x: Q.clientX - V.left, y: Q.clientY - V.top })
            : ee.setView({ panX: ee.view.panX - Q.deltaX, panY: ee.view.panY - Q.deltaY });
        };
      return (D.addEventListener("wheel", C, { passive: !1 }), () => D.removeEventListener("wheel", C));
    }, []));
  const fe = se.useCallback((D, C) => {
      const Q = a.current.getBoundingClientRect(),
        ee = F.getState().view;
      return { x: (D - Q.left - ee.panX) / ee.zoom, y: (C - Q.top - ee.panY) / ee.zoom };
    }, []),
    ae = (D) => {
      const C = F.getState();
      (document.activeElement?.blur?.(), a.current.setPointerCapture(D.pointerId));
      const Q = D.target;
      if (D.button === 1 || o) {
        ((u.current = { kind: "pan", sx: D.clientX, sy: D.clientY, px: C.view.panX, py: C.view.panY }),
          x(!0));
        return;
      }
      if (D.button !== 0) return;
      const ee = fe(D.clientX, D.clientY),
        V = C.doc.layers,
        Ae = Q.getAttribute("data-handle");
      if (Ae && C.selection.length) {
        const k = C.selection.filter((ce) => !In(V, ce)),
          Y = pf(V, k);
        if (!Y) return;
        const I = k.length === 1 && ssIsLeaf(ct(V, k[0])) ? ct(V, k[0]) : null;
        if ((C.beginGesture(), Ae === "rot")) {
          const ce = (Math.atan2(ee.y - Y.cy, ee.x - Y.cx) * 180) / Math.PI;
          u.current = { kind: "rotate", ids: k, base: V, frame: Y, startAngle: ce, single: I };
        } else {
          const [ce, me] = Ae.split(",").map(Number),
            re = zu(ee, { x: Y.cx, y: Y.cy }, -Y.rot),
            K = { x: re.x - (Y.cx + (ce * Y.w) / 2), y: re.y - (Y.cy + (me * Y.h) / 2) };
          u.current = { kind: "resize", hx: ce, hy: me, ids: k, base: V, frame: Y, offset: K, single: I };
        }
        return;
      }
      if (C.ssTool === "rotate" && !D.shiftKey) {
        const hit = Q.getAttribute("data-id"),
          hz = hit ? oS(V, hit, C.selection) : null;
        hz && !C.selection.includes(hz) && C.select([hz]);
        const k = F.getState().selection.filter((ce) => !In(V, ce)),
          Y = k.length ? pf(V, k) : null;
        if (Y) {
          const I = k.length === 1 && ssIsLeaf(ct(V, k[0])) ? ct(V, k[0]) : null,
            ce = (Math.atan2(ee.y - Y.cy, ee.x - Y.cx) * 180) / Math.PI;
          (C.beginGesture(), (u.current = { kind: "rotate", ids: k, base: V, frame: Y, startAngle: ce, single: I }));
          return;
        }
      }
      const Be = Q.getAttribute("data-id"),
        z = Be ? oS(V, Be, C.selection) : null;
      if (z) {
        const k = C.selection.includes(z);
        if (D.shiftKey) {
          if ((C.toggleSelect(z), k)) return;
        } else k || C.select([z]);
        const Y = F.getState().selection.filter((re) => !In(V, re)),
          I = Wn(V, Y);
        if (!I) return;
        const ce = new Set(da(V, Y).map((re) => re.id)),
          me = da(
            V,
            V.map((re) => re.id),
          )
            .filter((re) => !ce.has(re.id) && re.visible)
            .map((re) => Kf([re]));
        u.current = {
          kind: "move",
          start: ee,
          startScreen: { x: D.clientX, y: D.clientY },
          ids: Y,
          base: V,
          bounds: I,
          targets: P_(me),
          started: !1,
          alt: D.altKey,
          clickedId: z,
          wasSelected: k,
        };
        return;
      }
      (D.shiftKey || C.clearSelection(),
        (u.current = {
          kind: "marquee",
          start: ee,
          additive: D.shiftKey,
          prev: D.shiftKey ? C.selection : [],
        }));
    },
    $ = (D) => {
      const C = u.current;
      if (!C) return;
      const Q = F.getState();
      if (C.kind === "pan") {
        Q.setView({ panX: C.px + D.clientX - C.sx, panY: C.py + D.clientY - C.sy });
        return;
      }
      const ee = fe(D.clientX, D.clientY);
      if (C.kind === "move") {
        if (!C.started) {
          if (Math.hypot(D.clientX - C.startScreen.x, D.clientY - C.startScreen.y) < lS) return;
          if (((C.started = !0), Q.beginGesture(), C.alt)) {
            const k = Q.duplicateForDrag();
            k && ((C.ids = k), (C.base = F.getState().doc.layers));
          }
        }
        let V = ee.x - C.start.x,
          Ae = ee.y - C.start.y;
        D.shiftKey && (Math.abs(V) > Math.abs(Ae) ? (Ae = 0) : (V = 0));
        let Be = [],
          z = [];
        if (Q.snapping) {
          const k = { ...C.bounds, x: C.bounds.x + V, y: C.bounds.y + Ae },
            Y = eS(k, C.targets, nS / Q.view.zoom);
          ((D.shiftKey && V === 0) || (V += Y.dx),
            (D.shiftKey && Ae === 0) || (Ae += Y.dy),
            (Be = Y.dx !== 0 || Y.guidesX.length ? Y.guidesX : []),
            (z = Y.dy !== 0 || Y.guidesY.length ? Y.guidesY : []));
        }
        (d({ xs: Be, ys: z }), Q.updateGesture({ ...Q.doc, layers: Rl(C.base, C.ids, V, Ae) }));
        return;
      }
      if (C.kind === "resize") {
        const V = C.frame,
          Ae = { x: V.cx, y: V.cy },
          Be = zu(ee, Ae, -V.rot),
          z = Be.x - V.cx - C.offset.x,
          k = Be.y - V.cy - C.offset.y,
          Y = (-C.hx * V.w) / 2,
          I = (-C.hy * V.h) / 2;
        let ce = C.hx ? Math.max(1, (z - Y) * C.hx) : V.w,
          me = C.hy ? Math.max(1, (k - I) * C.hy) : V.h;
        if (D.shiftKey !== ssKeepsAspect(C.base, C.ids)) {
          const K = C.hx && C.hy ? Math.max(ce / V.w, me / V.h) : C.hx ? ce / V.w : me / V.h;
          ((ce = Math.max(1, V.w * K)), (me = Math.max(1, V.h * K)));
        }
        const re = { x: C.hx ? Y + (C.hx * ce) / 2 : 0, y: C.hy ? I + (C.hy * me) / 2 : 0 };
        if (C.single) {
          const K = zu({ x: V.cx + re.x, y: V.cy + re.y }, Ae, V.rot),
            ue = C.single.id;
          Q.updateGesture({
            ...Q.doc,
            layers: fi(C.base, [ue], (Bt) => ({ ...Bt, x: K.x, y: K.y, width: ce, height: me })),
          });
        } else {
          const K = { x: V.cx + (C.hx ? Y : 0), y: V.cy + (C.hy ? I : 0) },
            ue = ce / V.w,
            Bt = me / V.h;
          Q.updateGesture({ ...Q.doc, layers: fi(C.base, C.ids, (bi) => o1(bi, K, ue, Bt)) });
        }
        return;
      }
      if (C.kind === "rotate") {
        const V = C.frame;
        let Be = (Math.atan2(ee.y - V.cy, ee.x - V.cx) * 180) / Math.PI - C.startAngle;
        (C.single ? (Be = rg(C.single.rotation + Be, D.altKey) - C.single.rotation) : (Be = rg(Be, D.altKey)),
          Q.updateGesture({ ...Q.doc, layers: r1(C.base, C.ids, Be, { x: V.cx, y: V.cy }) }));
        const z = C.single ? di(C.single.rotation + Be) : di(Be);
        S({ frame: V, angle: z, label: ee });
        return;
      }
      if (C.kind === "marquee") {
        const V = {
          x: Math.min(C.start.x, ee.x),
          y: Math.min(C.start.y, ee.y),
          w: Math.abs(ee.x - C.start.x),
          h: Math.abs(ee.y - C.start.y),
        };
        y(V);
        const Ae = Q.doc.layers,
          Be = Ae.filter((z) => z.visible && !z.locked)
            .filter((z) => {
              const k = Wn(Ae, [z.id]);
              return k && k.x < V.x + V.w && k.x + k.w > V.x && k.y < V.y + V.h && k.y + k.h > V.y;
            })
            .map((z) => z.id);
        Q.select(C.additive ? [...new Set([...C.prev, ...Be])] : Be);
      }
    },
    te = () => {
      const D = u.current;
      u.current = null;
      const C = F.getState();
      if ((d({ xs: [], ys: [] }), y(null), S(null), x(!1), !!D)) {
        if (D.kind === "move" && !D.started) {
          D.wasSelected && C.selection.length > 1 && C.select([D.clickedId]);
          return;
        }
        (D.kind === "move" || D.kind === "resize" || D.kind === "rotate") && C.endGesture();
      }
    },
    Ie = (D) => {
      const hitEl = document.elementFromPoint(D.clientX, D.clientY),
        C = (hitEl && a.current?.contains(hitEl) && hitEl.getAttribute("data-id")) || D.target.getAttribute("data-id");
      if (!C) return;
      const Q = F.getState(),
        ee = [...(gi(Q.doc.layers, C) ?? []).map((Ae) => Ae.id), C],
        V = ee.findIndex((Ae) => Q.selection.includes(Ae));
      V >= 0 && V < ee.length - 1 && Q.select([ee[V + 1]]);
      const sel = F.getState().selection;
      sel.length === 1 &&
        sel[0] === C &&
        ct(Q.doc.layers, C)?.type === "text" &&
        setTimeout(() => window.dispatchEvent(new CustomEvent("ss-edit-text")), 0);
    },
    Se = 1 / G,
    $e = H.filter((D) => !In(N.layers, D)),
    Ct = v
      ? {
          ...v.frame,
          rot: v.frame.rot + ($e.length === 1 && ssIsLeaf(ct(N.layers, $e[0])) ? 0 : v.angle),
        }
      : pf(N.layers, $e),
    pn = v && $e.length === 1 && ssIsLeaf(ct(N.layers, $e[0])) ? pf(N.layers, $e) : Ct,
    et = da(N.layers, H),
    rotTool = F((D) => D.ssTool) === "rotate",
    X = b ? "grabbing" : o ? "grab" : rotTool ? "crosshair" : "default";
  return p.jsxs("div", {
    ref: l,
    className: `canvas-wrap ${rotTool ? "is-rotate-tool" : ""}`,
    style: { cursor: X },
    children: [
      rotTool &&
        p.jsxs("div", {
          className: "tool-badge",
          role: "status",
          children: [ssRotateToolIcon, p.jsx("span", { children: "Rotate tool — drag to rotate (snaps to 22.5°, Alt/Option for free). R or Esc to exit." })],
        }),
      p.jsxs("svg", {
      ref: a,
      className: "canvas-svg",
      onPointerDown: ae,
      onPointerMove: $,
      onPointerUp: te,
      onPointerCancel: te,
      onDoubleClick: Ie,
      onContextMenu: (D) => ssOpenCanvasMenu(D),
      children: [
        p.jsx("defs", {
          children: p.jsxs("pattern", {
            id: "checker",
            width: "20",
            height: "20",
            patternUnits: "userSpaceOnUse",
            children: [
              p.jsx("rect", { width: "20", height: "20", fill: "#ffffff" }),
              p.jsx("rect", { width: "10", height: "10", fill: "#d6d6d6" }),
              p.jsx("rect", { x: "10", y: "10", width: "10", height: "10", fill: "#d6d6d6" }),
            ],
          }),
        }),
        p.jsxs("g", {
          transform: `translate(${P} ${je}) scale(${G})`,
          children: [
            p.jsx("rect", {
              x: -1.5 * Se,
              y: -1.5 * Se,
              width: nt + 3 * Se,
              height: nt + 3 * Se,
              fill: "#000",
              opacity: 0.35,
            }),
            p.jsx("rect", {
              x: 0,
              y: 0,
              width: nt,
              height: nt,
              fill: N.background ? pc(N.background) : "url(#checker)",
            }),
            p.jsx(m1, { nodes: N.layers, parentLocked: !1 }),
            B && p.jsx(rS, { px: Se }),
            p.jsx("path", {
              d: `M-100000 -100000H100000V100000H-100000Z M0 0V${nt}H${nt}V0Z`,
              fillRule: "evenodd",
              fill: "#1e1e1e",
              opacity: 0.72,
              pointerEvents: "none",
            }),
            p.jsx("rect", {
              x: 0,
              y: 0,
              width: nt,
              height: nt,
              fill: "none",
              stroke: "#000",
              strokeOpacity: 0.5,
              strokeWidth: Se,
              pointerEvents: "none",
            }),
            ie &&
              p.jsxs("g", {
                pointerEvents: "none",
                stroke: "#38bdf8",
                strokeOpacity: 0.7,
                strokeWidth: Se,
                strokeDasharray: `${4 * Se} ${4 * Se}`,
                children: [
                  p.jsx("line", { x1: nt / 2, y1: 0, x2: nt / 2, y2: nt }),
                  p.jsx("line", { x1: 0, y1: nt / 2, x2: nt, y2: nt / 2 }),
                ],
              }),
            p.jsx("g", {
              pointerEvents: "none",
              children:
                et.length > 1 &&
                et.map((D) =>
                  p.jsx(
                    "rect",
                    {
                      x: -D.width / 2,
                      y: -D.height / 2,
                      width: D.width,
                      height: D.height,
                      transform: `translate(${D.x} ${D.y}) rotate(${D.rotation})`,
                      fill: "none",
                      stroke: "#4c9dff",
                      strokeOpacity: 0.6,
                      strokeWidth: Se,
                    },
                    D.id,
                  ),
                ),
            }),
            pn && $e.length > 0 && p.jsx(fS, { frame: pn, px: Se }),
            p.jsxs("g", {
              pointerEvents: "none",
              stroke: "#ff3d81",
              strokeWidth: Se,
              children: [
                f.xs.map((D) => p.jsx("line", { x1: D, y1: -nt * 0.1, x2: D, y2: nt * 1.1 }, `gx${D}`)),
                f.ys.map((D) => p.jsx("line", { x1: -nt * 0.1, y1: D, x2: nt * 1.1, y2: D }, `gy${D}`)),
              ],
            }),
            m &&
              p.jsx("rect", {
                x: m.x,
                y: m.y,
                width: m.w,
                height: m.h,
                fill: "#4c9dff",
                fillOpacity: 0.08,
                stroke: "#4c9dff",
                strokeWidth: Se,
                pointerEvents: "none",
              }),
            v &&
              p.jsxs("g", {
                transform: `translate(${v.label.x + 14 * Se} ${v.label.y + 22 * Se}) scale(${Se})`,
                pointerEvents: "none",
                children: [
                  p.jsx("rect", { x: 0, y: -14, width: 58, height: 20, rx: 2, fill: "#111", opacity: 0.9 }),
                  p.jsx("text", {
                    x: 29,
                    y: 0,
                    textAnchor: "middle",
                    fill: "#fff",
                    fontSize: 12,
                    fontFamily: "inherit",
                    children: `${Math.round(v.angle * 10) / 10}°`,
                  }),
                ],
              }),
          ],
        }),
      ],
    }),
    ],
  });
}
function rS({ px: l }) {
  return p.jsx("path", {
    className: "artboard-grid",
    d: ssGridD,
    fill: "none",
    stroke: "#8fa3ba",
    strokeOpacity: 0.32,
    strokeWidth: l,
    pointerEvents: "none",
  });
}
function m1({ nodes: l, parentLocked: a }) {
  return p.jsx(p.Fragment, {
    children: l.map((u) => {
      if (!u.visible) return null;
      const o = a || u.locked;
      return u.type === "group"
        ? p.jsx(m1, { nodes: u.children, parentLocked: o }, u.id)
        : u.type === "shape"
          ? p.jsx(sS, { s: u, locked: o }, u.id)
          : p.jsx(SsLeaf, { n: u, locked: o }, u.id);
    }),
  });
}
function sS({ s: l, locked: a }) {
  const u = Wf(l),
    pat = ssFillPattern(l),
    pid = pat ? ssPatternId("c", l) : null,
    fill = pat ? `url(#${pid})` : u.fill,
    px = ssPixFor(l);
  if (pat || px)
    return p.jsxs("g", {
      transform: If(l),
      opacity: u.opacity,
      children: [
        pat && p.jsx("defs", { children: p.jsx(SsPatternDef, { id: pid, kind: pat, hex: u.fill }) }),
        px
          ? p.jsx("path", { "data-id": l.id, d: px.fill, fill, fillRule: "nonzero", pointerEvents: a ? "none" : "all" })
          : p.jsx("path", {
              "data-id": l.id,
              d: Ff(l),
              fill,
              fillRule: ssFillRule(l.shapeId),
              stroke: u.stroke,
              strokeWidth: u.strokeWidth,
              strokeLinejoin: "round",
              strokeLinecap: "round",
              pointerEvents: a ? "none" : "all",
            }),
        px && px.stroke && p.jsx("path", { d: px.stroke, fill: u.stroke, pointerEvents: "none" }),
      ],
    });
  return p.jsx("path", {
    "data-id": l.id,
    d: Ff(l),
    transform: If(l),
    fill: u.fill,
    fillRule: ssFillRule(l.shapeId),
    stroke: u.stroke,
    strokeWidth: u.strokeWidth,
    strokeLinejoin: "round",
    strokeLinecap: "round",
    opacity: u.opacity,
    pointerEvents: a ? "none" : "all",
  });
}
function fS({ frame: l, px: a }) {
  const { cx: u, cy: o, w: s, h: f, rot: d } = l,
    m = tS * a;
  return p.jsxs("g", {
    transform: `translate(${u} ${o}) rotate(${d})`,
    children: [
      p.jsx("rect", {
        x: -s / 2,
        y: -f / 2,
        width: s,
        height: f,
        fill: "none",
        stroke: "#4c9dff",
        strokeWidth: 1.25 * a,
        pointerEvents: "none",
      }),
      p.jsx("line", {
        x1: 0,
        y1: -f / 2,
        x2: 0,
        y2: -f / 2 - fg * a,
        stroke: "#4c9dff",
        strokeWidth: a,
        pointerEvents: "none",
      }),
      p.jsx("circle", {
        "data-handle": "rot",
        cx: 0,
        cy: -f / 2 - fg * a,
        r: 5 * a,
        fill: "#fff",
        stroke: "#4c9dff",
        strokeWidth: 1.5 * a,
        style: { cursor: "grab" },
        children: p.jsx("title", { children: "Rotate (snaps to 22.5° — hold Alt/Option for free rotation)" }),
      }),
      aS.map(([y, v]) =>
        p.jsx(
          "rect",
          {
            "data-handle": `${y},${v}`,
            x: (y * s) / 2 - m / 2,
            y: (v * f) / 2 - m / 2,
            width: m,
            height: m,
            fill: "#fff",
            stroke: "#4c9dff",
            strokeWidth: 1.25 * a,
            style: { cursor: uS(y, v, d) },
          },
          `${y},${v}`,
        ),
      ),
    ],
  });
}
const dS = (l) => (l.match(/\d+[xX]\d+|[A-Z]?[a-z]+|[A-Z]|\d+/g) ?? []).join("-").toLowerCase();
function hS(l, a, u = []) {
  if (a == null) throw new Error("[lucide]: iconNode is required when icon name is used");
  return { name: dS(l), size: 24, node: a, ...(u.length > 0 ? { aliases: u } : {}) };
}
const mS = (l) => {
    let a = "",
      u = !1;
    for (const o of l) {
      if (o === "-" || o === "_" || o <= " ") {
        u = a.length > 0;
        continue;
      }
      (a.length === 0 ? (a += o.toLowerCase()) : (a += u ? o.toUpperCase() : o), (u = !1));
    }
    return a;
  },
  yS = (l) => {
    const a = mS(l);
    return a.charAt(0).toUpperCase() + a.slice(1);
  },
  jf = (...l) => {
    const a = new Set();
    for (const u of l) if (typeof u == "string") for (const o of u.split(/\s+/)) o && a.add(o);
    return [...a].join(" ");
  },
  ri = {
    xmlns: "http://www.w3.org/2000/svg",
    width: 24,
    height: 24,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    "stroke-width": 2,
    "stroke-linecap": "round",
    "stroke-linejoin": "round",
  };
function vf(l) {
  return l != null;
}
function gS(l, a = {}) {
  const u = a.attributeNames ?? {},
    o = (x) => u[x] ?? x,
    s = l.size ?? l.width ?? ri.width,
    f = l.size ?? l.height ?? ri.height,
    d = l.aliases?.filter((x) => typeof x == "string" && x.trim() !== "").map((x) => `lucide-${x}`) ?? [],
    m = [...(l.name ? [`lucide-${l.name}`] : []), ...d],
    y = a.className?.split(" ").filter(Boolean) ?? [],
    v = a.includeDefaultClasses === !1 ? jf(...y) : jf("lucide", ...m, ...y);
  let S = a.strokeWidth ?? ri["stroke-width"];
  if (a.absoluteStrokeWidth) {
    const x = (Number(S) * Number(l.size ?? l.width ?? ri.width)) / Number(a.size ?? a.width ?? ri.width);
    Number.isFinite(x) && (S = x);
  }
  return [
    "svg",
    {
      ...Object.entries(ri).reduce((x, [N, H]) => ((x[o(N)] = H), x), {}),
      ...("color" in a && a.color && { [o("stroke")]: a.color }),
      ...("size" in a && vf(a.size) && { [o("width")]: a.size, [o("height")]: a.size }),
      ...("width" in a && vf(a.width) && { [o("width")]: a.width }),
      ...("height" in a && vf(a.height) && { [o("height")]: a.height }),
      [o("stroke-width")]: S,
      ...(v && { [o("class")]: v }),
      [o("viewBox")]: `0 0 ${s} ${f}`,
      ...(a.hasA11yProp === !1 ? { [o("aria-hidden")]: "true" } : {}),
      ...("attributes" in a && a.attributes),
    },
    l.node.map((x) => {
      const [N, H, L] = x,
        B = a.nonScalingStroke ? { [o("vector-effect")]: "non-scaling-stroke", ...H } : H;
      return L ? [N, B, L] : [N, B];
    }),
  ];
}
function pS(l, a = {}) {
  return gS(l, {
    ...a,
    attributeNames: {
      ...a.attributeNames,
      class: "className",
      "stroke-width": "strokeWidth",
      "stroke-linecap": "strokeLinecap",
      "stroke-linejoin": "strokeLinejoin",
      "vector-effect": "vectorEffect",
    },
  });
}
const vS = (l) => {
    if (l == null || typeof l != "object") return !1;
    for (const a in l)
      if (
        Object.prototype.hasOwnProperty.call(l, a) &&
        (a.startsWith("aria-") || a === "role" || a === "title") &&
        l[a] != null
      )
        return !0;
    return !1;
  },
  bS = se.createContext({}),
  _S = () => se.useContext(bS),
  SS = se.forwardRef(
    (
      {
        color: l,
        size: a,
        width: u,
        height: o,
        strokeWidth: s,
        absoluteStrokeWidth: f,
        nonScalingStroke: d,
        className: m = "",
        children: y,
        iconNode: v = [],
        icon: S = { node: v, aliases: [], size: 24 },
        ...b
      },
      x,
    ) => {
      const {
          size: N = 24,
          strokeWidth: H = 2,
          absoluteStrokeWidth: L = !1,
          nonScalingStroke: B = !1,
          color: ie = "currentColor",
          className: G = "",
        } = _S() ?? {},
        P = !!y || vS(b),
        [je, he, fe = []] = pS(S, {
          color: l ?? ie,
          width: u ?? a ?? N,
          height: o ?? a ?? N,
          strokeWidth: s ?? H,
          absoluteStrokeWidth: f ?? L,
          nonScalingStroke: d ?? B,
          className: jf(G, m),
          hasA11yProp: P,
          attributes: b,
        });
      return se.createElement(je, { ref: x, ...he }, [
        ...fe.map(([ae, $]) => se.createElement(ae, $)),
        ...(Array.isArray(y) ? y : [y]),
      ]);
    },
  );
function ye(l, a = [], u = []) {
  const o = typeof l == "string" ? hS(l, a, u) : l,
    s = se.forwardRef(({ className: f, ...d }, m) =>
      se.createElement(SS, { ref: m, icon: o, className: f, ...d }),
    );
  return (o.name && (s.displayName = yS(o.name)), s);
}
const y1 = {
  name: "align-center-horizontal",
  size: 24,
  node: [
    ["path", { d: "M2 12h20", key: "9i4pu4" }],
    ["path", { d: "M10 16v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-4", key: "11f1s0" }],
    ["path", { d: "M10 8V4a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v4", key: "t14dx9" }],
    ["path", { d: "M20 16v1a2 2 0 0 1-2 2h-2a2 2 0 0 1-2-2v-1", key: "1w07xs" }],
    ["path", { d: "M14 8V7c0-1.1.9-2 2-2h2a2 2 0 0 1 2 2v1", key: "1apec2" }],
  ],
};
y1.node;
const zS = ye(y1),
  g1 = {
    name: "align-center-vertical",
    size: 24,
    node: [
      ["path", { d: "M12 2v20", key: "t6zp3m" }],
      ["path", { d: "M8 10H4a2 2 0 0 1-2-2V6c0-1.1.9-2 2-2h4", key: "14d6g8" }],
      ["path", { d: "M16 10h4a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-4", key: "1e2lrw" }],
      ["path", { d: "M8 20H7a2 2 0 0 1-2-2v-2c0-1.1.9-2 2-2h1", key: "1fkdwx" }],
      ["path", { d: "M16 14h1a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2h-1", key: "1euafb" }],
    ],
  };
g1.node;
const TS = ye(g1),
  p1 = {
    name: "align-end-horizontal",
    size: 24,
    node: [
      ["rect", { width: "6", height: "16", x: "4", y: "2", rx: "2", key: "z5wdxg" }],
      ["rect", { width: "6", height: "9", x: "14", y: "9", rx: "2", key: "um7a8w" }],
      ["path", { d: "M22 22H2", key: "19qnx5" }],
    ],
  };
p1.node;
const xS = ye(p1),
  v1 = {
    name: "align-end-vertical",
    size: 24,
    node: [
      ["rect", { width: "16", height: "6", x: "2", y: "4", rx: "2", key: "10wcwx" }],
      ["rect", { width: "9", height: "6", x: "9", y: "14", rx: "2", key: "4p5bwg" }],
      ["path", { d: "M22 22V2", key: "12ipfv" }],
    ],
  };
v1.node;
const ES = ye(v1),
  b1 = {
    name: "align-horizontal-distribute-center",
    size: 24,
    node: [
      ["rect", { width: "6", height: "14", x: "4", y: "5", rx: "2", key: "1wwnby" }],
      ["rect", { width: "6", height: "10", x: "14", y: "7", rx: "2", key: "1fe6j6" }],
      ["path", { d: "M17 22v-5", key: "4b6g73" }],
      ["path", { d: "M17 7V2", key: "hnrr36" }],
      ["path", { d: "M7 22v-3", key: "1r4jpn" }],
      ["path", { d: "M7 5V2", key: "liy1u9" }],
    ],
  };
b1.node;
const OS = ye(b1),
  _1 = {
    name: "align-start-horizontal",
    size: 24,
    node: [
      ["rect", { width: "6", height: "16", x: "4", y: "6", rx: "2", key: "1n4dg1" }],
      ["rect", { width: "6", height: "9", x: "14", y: "6", rx: "2", key: "17khns" }],
      ["path", { d: "M22 2H2", key: "fhrpnj" }],
    ],
  };
_1.node;
const wS = ye(_1),
  S1 = {
    name: "align-start-vertical",
    size: 24,
    node: [
      ["rect", { width: "9", height: "6", x: "6", y: "14", rx: "2", key: "lpm2y7" }],
      ["rect", { width: "16", height: "6", x: "6", y: "4", rx: "2", key: "rdj6ps" }],
      ["path", { d: "M2 2v20", key: "1ivd8o" }],
    ],
  };
S1.node;
const NS = ye(S1),
  z1 = {
    name: "align-vertical-distribute-center",
    size: 24,
    node: [
      ["path", { d: "M22 17h-3", key: "1lwga1" }],
      ["path", { d: "M22 7h-5", key: "o2endc" }],
      ["path", { d: "M5 17H2", key: "1gx9xc" }],
      ["path", { d: "M7 7H2", key: "6bq26l" }],
      ["rect", { x: "5", y: "14", width: "14", height: "6", rx: "2", key: "1qrzuf" }],
      ["rect", { x: "7", y: "4", width: "10", height: "6", rx: "2", key: "we8e9z" }],
    ],
  };
z1.node;
const jS = ye(z1),
  T1 = {
    name: "arrow-down-to-line",
    size: 24,
    node: [
      ["path", { d: "M12 17V3", key: "1cwfxf" }],
      ["path", { d: "m6 11 6 6 6-6", key: "12ii2o" }],
      ["path", { d: "M19 21H5", key: "150jfl" }],
    ],
  };
T1.node;
const AS = ye(T1),
  x1 = {
    name: "arrow-down",
    size: 24,
    node: [
      ["path", { d: "M12 5v14", key: "s699le" }],
      ["path", { d: "m19 12-7 7-7-7", key: "1idqje" }],
    ],
  };
x1.node;
const MS = ye(x1),
  E1 = {
    name: "arrow-up-to-line",
    size: 24,
    node: [
      ["path", { d: "M5 3h14", key: "7usisc" }],
      ["path", { d: "m18 13-6-6-6 6", key: "1kf1n9" }],
      ["path", { d: "M12 7v14", key: "1akyts" }],
    ],
  };
E1.node;
const CS = ye(E1),
  O1 = {
    name: "arrow-up",
    size: 24,
    node: [
      ["path", { d: "m5 12 7-7 7 7", key: "hav0vg" }],
      ["path", { d: "M12 19V5", key: "x0mq9r" }],
    ],
  };
O1.node;
const DS = ye(O1),
  w1 = {
    name: "carets-to-axis-dashed-horizontal",
    size: 24,
    node: [
      ["path", { d: "M10 12H8", key: "s88cx1" }],
      ["path", { d: "M16 12h-2", key: "10asgb" }],
      ["path", { d: "M22 12h-2", key: "14jgyd" }],
      ["path", { d: "M4 12H2", key: "rhcxmi" }],
      [
        "path",
        {
          d: "M7.298 20.288A1 1 0 0 0 8 22h8a1 1 0 0 0 .703-1.712l-3.991-3.99a1 1 0 0 0-1.424-.001z",
          key: "8e5jlf",
        },
      ],
      [
        "path",
        {
          d: "M7.298 3.712A1 1 0 0 1 8 2h8a1 1 0 0 1 .703 1.712l-3.991 3.99a1 1 0 0 1-1.424.001z",
          key: "13b1h1",
        },
      ],
    ],
    aliases: ["flip-horizontal-2", "triangles-centerline-dashed-horizontal"],
  };
w1.node;
const kS = ye(w1),
  N1 = {
    name: "carets-to-axis-dashed-vertical",
    size: 24,
    node: [
      ["path", { d: "M12 14v2", key: "8jcxud" }],
      ["path", { d: "M12 20v2", key: "1lh1kg" }],
      ["path", { d: "M12 2v2", key: "tus03m" }],
      ["path", { d: "M12 8v2", key: "1woqiv" }],
      [
        "path",
        {
          d: "M20.288 16.703A1 1 0 0 0 22 16V8a1 1 0 0 0-1.712-.703l-3.99 3.991a1 1 0 0 0-.001 1.424z",
          key: "yp0klk",
        },
      ],
      [
        "path",
        {
          d: "M3.712 16.703A1 1 0 0 1 2 16V8a1 1 0 0 1 1.712-.703l3.99 3.991a1 1 0 0 1 .001 1.424z",
          key: "1pfpix",
        },
      ],
    ],
    aliases: ["flip-vertical-2", "triangles-centerline-dashed-vertical"],
  };
N1.node;
const RS = ye(N1),
  j1 = { name: "chevron-down", size: 24, node: [["path", { d: "m6 9 6 6 6-6", key: "qrunsl" }]] };
j1.node;
const A1 = ye(j1),
  M1 = { name: "chevron-right", size: 24, node: [["path", { d: "m9 18 6-6-6-6", key: "mthhwq" }]] };
M1.node;
const C1 = ye(M1),
  D1 = {
    name: "copy",
    size: 24,
    node: [
      ["rect", { width: "14", height: "14", x: "8", y: "8", rx: "2", ry: "2", key: "17jyea" }],
      ["path", { d: "M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2", key: "zix9uf" }],
    ],
  };
D1.node;
const US = ye(D1),
  k1 = {
    name: "crosshair",
    size: 24,
    node: [
      ["circle", { cx: "12", cy: "12", r: "10", key: "1mglay" }],
      ["line", { x1: "22", x2: "18", y1: "12", y2: "12", key: "l9bcsi" }],
      ["line", { x1: "6", x2: "2", y1: "12", y2: "12", key: "13hhkx" }],
      ["line", { x1: "12", x2: "12", y1: "6", y2: "2", key: "10w3f3" }],
      ["line", { x1: "12", x2: "12", y1: "22", y2: "18", key: "15g9kq" }],
    ],
  };
k1.node;
const ZS = ye(k1),
  R1 = {
    name: "download",
    size: 24,
    node: [
      ["path", { d: "M12 15V3", key: "m9g1x1" }],
      ["path", { d: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4", key: "ih7n3h" }],
      ["path", { d: "m7 10 5 5 5-5", key: "brsn70" }],
    ],
  };
R1.node;
const HS = ye(R1),
  U1 = {
    name: "eye-off",
    size: 24,
    node: [
      [
        "path",
        {
          d: "M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49",
          key: "ct8e1f",
        },
      ],
      ["path", { d: "M14.084 14.158a3 3 0 0 1-4.242-4.242", key: "151rxh" }],
      [
        "path",
        {
          d: "M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143",
          key: "13bj9a",
        },
      ],
      ["path", { d: "m2 2 20 20", key: "1ooewy" }],
    ],
  };
U1.node;
const $S = ye(U1),
  Z1 = {
    name: "eye",
    size: 24,
    node: [
      [
        "path",
        {
          d: "M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0",
          key: "1nclc0",
        },
      ],
      ["circle", { cx: "12", cy: "12", r: "3", key: "1v7zrd" }],
    ],
  };
Z1.node;
const BS = ye(Z1),
  H1 = {
    name: "file-plus-corner",
    size: 24,
    node: [
      [
        "path",
        {
          d: "M11.35 22H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.706.706l3.588 3.588A2.4 2.4 0 0 1 20 8v5.35",
          key: "17jvcc",
        },
      ],
      ["path", { d: "M14 2v5a1 1 0 0 0 1 1h5", key: "wfsgrz" }],
      ["path", { d: "M14 19h6", key: "bvotb8" }],
      ["path", { d: "M17 16v6", key: "18yu1i" }],
    ],
    aliases: ["file-plus-2"],
  };
H1.node;
const LS = ye(H1),
  $1 = {
    name: "folder-open",
    size: 24,
    node: [
      [
        "path",
        {
          d: "m6 14 1.5-2.9A2 2 0 0 1 9.24 10H20a2 2 0 0 1 1.94 2.5l-1.54 6a2 2 0 0 1-1.95 1.5H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H18a2 2 0 0 1 2 2v2",
          key: "usdka0",
        },
      ],
    ],
  };
$1.node;
const B1 = ye($1),
  L1 = {
    name: "folder",
    size: 24,
    node: [
      [
        "path",
        {
          d: "M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z",
          key: "1kt360",
        },
      ],
    ],
  };
L1.node;
const YS = ye(L1),
  Y1 = {
    name: "grid-3x3",
    size: 24,
    node: [
      ["rect", { width: "18", height: "18", x: "3", y: "3", rx: "2", key: "afitv7" }],
      ["path", { d: "M3 9h18", key: "1pudct" }],
      ["path", { d: "M3 15h18", key: "5xshup" }],
      ["path", { d: "M9 3v18", key: "fh3hqa" }],
      ["path", { d: "M15 3v18", key: "14nvp0" }],
    ],
    aliases: ["grid", "grid-3-x-3"],
  };
Y1.node;
const qS = ye(Y1),
  q1 = {
    name: "grip-vertical",
    size: 24,
    node: [
      ["circle", { cx: "9", cy: "12", r: "1", key: "1vctgf" }],
      ["circle", { cx: "9", cy: "5", r: "1", key: "hp0tcf" }],
      ["circle", { cx: "9", cy: "19", r: "1", key: "fkjjf6" }],
      ["circle", { cx: "15", cy: "12", r: "1", key: "1tmaij" }],
      ["circle", { cx: "15", cy: "5", r: "1", key: "19l28e" }],
      ["circle", { cx: "15", cy: "19", r: "1", key: "f4zoj3" }],
    ],
  };
q1.node;
const GS = ye(q1),
  G1 = {
    name: "group",
    size: 24,
    node: [
      ["path", { d: "M3 7V5c0-1.1.9-2 2-2h2", key: "adw53z" }],
      ["path", { d: "M17 3h2c1.1 0 2 .9 2 2v2", key: "an4l38" }],
      ["path", { d: "M21 17v2c0 1.1-.9 2-2 2h-2", key: "144t0e" }],
      ["path", { d: "M7 21H5c-1.1 0-2-.9-2-2v-2", key: "rtnfgi" }],
      ["rect", { width: "7", height: "5", x: "7", y: "7", rx: "1", key: "1eyiv7" }],
      ["rect", { width: "7", height: "5", x: "10", y: "12", rx: "1", key: "1qlmkx" }],
    ],
  };
G1.node;
const VS = ye(G1),
  V1 = {
    name: "keyboard",
    size: 24,
    node: [
      ["path", { d: "M10 8h.01", key: "1r9ogq" }],
      ["path", { d: "M12 12h.01", key: "1mp3jc" }],
      ["path", { d: "M14 8h.01", key: "1primd" }],
      ["path", { d: "M16 12h.01", key: "1l6xoz" }],
      ["path", { d: "M18 8h.01", key: "emo2bl" }],
      ["path", { d: "M6 8h.01", key: "x9i8wu" }],
      ["path", { d: "M7 16h10", key: "wp8him" }],
      ["path", { d: "M8 12h.01", key: "czm47f" }],
      ["rect", { width: "20", height: "16", x: "2", y: "4", rx: "2", key: "18n3k1" }],
    ],
  };
V1.node;
const XS = ye(V1),
  X1 = {
    name: "link-2",
    size: 24,
    node: [
      ["path", { d: "M9 17H7A5 5 0 0 1 7 7h2", key: "8i5ue5" }],
      ["path", { d: "M15 7h2a5 5 0 1 1 0 10h-2", key: "1b9ql8" }],
      ["line", { x1: "8", x2: "16", y1: "12", y2: "12", key: "1jonct" }],
    ],
  };
X1.node;
const QS = ye(X1),
  Q1 = {
    name: "lock-open",
    size: 24,
    node: [
      ["rect", { width: "18", height: "11", x: "3", y: "11", rx: "2", ry: "2", key: "1w4ew1" }],
      ["path", { d: "M7 11V7a5 5 0 0 1 9.9-1", key: "1mm8w8" }],
    ],
    aliases: ["unlock"],
  };
Q1.node;
const KS = ye(Q1),
  K1 = {
    name: "lock",
    size: 24,
    node: [
      ["rect", { width: "18", height: "11", x: "3", y: "11", rx: "2", ry: "2", key: "1w4ew1" }],
      ["path", { d: "M7 11V7a5 5 0 0 1 10 0v4", key: "fwvmzm" }],
    ],
  };
K1.node;
const JS = ye(K1),
  J1 = {
    name: "magnet",
    size: 24,
    node: [
      ["path", { d: "m12 15 4 4", key: "lnac28" }],
      [
        "path",
        {
          d: "M2.352 10.648a1.205 1.205 0 0 0 0 1.704l2.296 2.296a1.205 1.205 0 0 0 1.704 0l6.029-6.029a1 1 0 1 1 3 3l-6.029 6.029a1.205 1.205 0 0 0 0 1.704l2.296 2.296a1.205 1.205 0 0 0 1.704 0l6.365-6.367A1 1 0 0 0 8.716 4.282z",
          key: "nlhkjb",
        },
      ],
      ["path", { d: "m5 8 4 4", key: "j6kj7e" }],
    ],
  };
J1.node;
const FS = ye(J1),
  F1 = {
    name: "maximize",
    size: 24,
    node: [
      ["path", { d: "M8 3H5a2 2 0 0 0-2 2v3", key: "1dcmit" }],
      ["path", { d: "M21 8V5a2 2 0 0 0-2-2h-3", key: "1e4gt3" }],
      ["path", { d: "M3 16v3a2 2 0 0 0 2 2h3", key: "wsl5sc" }],
      ["path", { d: "M16 21h3a2 2 0 0 0 2-2v-3", key: "18trek" }],
    ],
  };
F1.node;
const IS = ye(F1),
  I1 = {
    name: "redo-2",
    size: 24,
    node: [
      ["path", { d: "m15 14 5-5-5-5", key: "12vg1m" }],
      ["path", { d: "M20 9H9.5A5.5 5.5 0 0 0 4 14.5A5.5 5.5 0 0 0 9.5 20H13", key: "6uklza" }],
    ],
  };
I1.node;
const WS = ye(I1),
  W1 = {
    name: "rotate-ccw",
    size: 24,
    node: [
      ["path", { d: "M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8", key: "1357e3" }],
      ["path", { d: "M3 3v5h5", key: "1xhq8a" }],
    ],
  };
W1.node;
const PS = ye(W1),
  P1 = {
    name: "rotate-cw",
    size: 24,
    node: [
      ["path", { d: "M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8", key: "1p45f6" }],
      ["path", { d: "M21 3v5h-5", key: "1q7to0" }],
    ],
  };
P1.node;
const ez = ye(P1),
  ep = {
    name: "save-all",
    size: 24,
    node: [
      ["path", { d: "M10 2v3a1 1 0 0 0 1 1h5", key: "1xspal" }],
      ["path", { d: "M18 18v-6a1 1 0 0 0-1-1h-6a1 1 0 0 0-1 1v6", key: "1ra60u" }],
      ["path", { d: "M18 22H4a2 2 0 0 1-2-2V6", key: "pblm9e" }],
      [
        "path",
        {
          d: "M8 18a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9.172a2 2 0 0 1 1.414.586l2.828 2.828A2 2 0 0 1 22 6.828V16a2 2 0 0 1-2.01 2z",
          key: "1yve0x",
        },
      ],
    ],
  };
ep.node;
const tz = ye(ep),
  tp = {
    name: "save",
    size: 24,
    node: [
      [
        "path",
        {
          d: "M15.2 3a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z",
          key: "1c8476",
        },
      ],
      ["path", { d: "M17 21v-7a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v7", key: "1ydtos" }],
      ["path", { d: "M7 3v4a1 1 0 0 0 1 1h7", key: "t51u73" }],
    ],
  };
tp.node;
const nz = ye(tp),
  np = {
    name: "trash",
    size: 24,
    node: [
      ["path", { d: "M10 11v6", key: "nco0om" }],
      ["path", { d: "M14 11v6", key: "outv1u" }],
      ["path", { d: "M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6", key: "miytrc" }],
      ["path", { d: "M3 6h18", key: "d0wm0j" }],
      ["path", { d: "M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2", key: "e791ji" }],
    ],
    aliases: ["trash-2"],
  };
np.node;
const lz = ye(np),
  lp = {
    name: "undo-2",
    size: 24,
    node: [
      ["path", { d: "M9 14 4 9l5-5", key: "102s5s" }],
      ["path", { d: "M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5a5.5 5.5 0 0 1-5.5 5.5H11", key: "f3b9sd" }],
    ],
  };
lp.node;
const az = ye(lp),
  ap = {
    name: "ungroup",
    size: 24,
    node: [
      ["rect", { x: "11", y: "14", width: "10", height: "7", rx: "2", key: "nfm8rk" }],
      ["rect", { x: "3", y: "3", width: "10", height: "7", rx: "2", key: "1ljebb" }],
    ],
  };
ap.node;
const iz = ye(ap),
  ip = {
    name: "unlink-2",
    size: 24,
    node: [["path", { d: "M15 7h2a5 5 0 0 1 0 10h-2m-6 0H7A5 5 0 0 1 7 7h2", key: "1re2ne" }]],
  };
ip.node;
const uz = ye(ip),
  up = {
    name: "zoom-in",
    size: 24,
    node: [
      ["circle", { cx: "11", cy: "11", r: "8", key: "4ej97u" }],
      ["line", { x1: "21", x2: "16.65", y1: "21", y2: "16.65", key: "13gj7c" }],
      ["line", { x1: "11", x2: "11", y1: "8", y2: "14", key: "1vmskp" }],
      ["line", { x1: "8", x2: "14", y1: "11", y2: "11", key: "durymu" }],
    ],
  };
up.node;
const oz = ye(up),
  op = {
    name: "zoom-out",
    size: 24,
    node: [
      ["circle", { cx: "11", cy: "11", r: "8", key: "4ej97u" }],
      ["line", { x1: "21", x2: "16.65", y1: "21", y2: "16.65", key: "13gj7c" }],
      ["line", { x1: "8", x2: "14", y1: "11", y2: "11", key: "durymu" }],
    ],
  };
op.node;
const cz = ye(op),
  rz = se.memo(function ({ def: a, size: u = 40 }) {
    const o = a.geometry.aspect,
      s = o >= 1 ? 100 : 100 * o,
      f = o >= 1 ? 100 / o : 100,
      d = a.defaultCornerRadius ? a.defaultCornerRadius / 3 : 0;
    return p.jsx("svg", {
      width: u,
      height: u,
      viewBox: "-56 -56 112 112",
      "aria-hidden": "true",
      children: p.jsx("path", {
        d: ssRoundedD(ssGeomSubs(a.geometry), s, f, 0),
        fill: "currentColor",
        fillRule: a.fillRule ?? "evenodd",
      }),
    });
  }),
  sz = se.memo(function ({ node: a }) {
    if (a.type === "text")
      return p.jsx("span", { className: "layer-thumb folder", children: p.jsx(ssTypeIcon, { size: 15 }) });
    const u = da([a], [a.id]),
      o = Wn([a], [a.id]);
    if (!o) return p.jsx("svg", { className: "layer-thumb" });
    const s = Math.max(o.w, o.h) * 0.08 + 4,
      f = Math.max(o.w, o.h) + s * 2,
      d = o.x + o.w / 2 - f / 2,
      m = o.y + o.h / 2 - f / 2;
    return p.jsx("svg", {
      className: "layer-thumb",
      viewBox: `${d} ${m} ${f} ${f}`,
      "aria-hidden": "true",
      children: u.map((y) => {
        if (y.type !== "shape") return p.jsx(SsLeaf, { n: y, thumb: !0 }, y.id);
        const v = Wf(y),
          S = f / 40;
        return p.jsx(
          "path",
          {
            d: Ff(y),
            transform: If(y),
            fill: v.fill,
            fillRule: ssFillRule(y.shapeId),
            stroke: v.fill === "none" && v.stroke === "none" ? "#888" : v.stroke,
            strokeWidth: v.stroke === "none" ? S : Math.max(v.strokeWidth, S),
            strokeLinejoin: "round",
            opacity: Math.max(0.25, v.opacity),
          },
          y.id,
        );
      }),
    });
  });
function fz() {
  const l = F((s) => s.addShape),
    a = F(s1) >= Mt,
    [u, o] = se.useState({});
  return p.jsxs("aside", {
    className: "panel left-panel",
    "aria-label": "Shape library",
    children: [
      p.jsxs("div", {
        className: "panel-title",
        children: ["Shapes ", p.jsx("span", { className: "muted", children: wf.length })],
      }),
      p.jsx(SsAddRow, {}),
      a &&
        p.jsxs("div", {
          className: "panel-note",
          children: ["Layer limit reached (", Mt, "/", Mt, "). Delete or group layers to add more."],
        }),
      p.jsx("div", {
        className: "panel-scroll",
        children: E_.map((s) => {
          const f = wf.filter((m) => m.category === s.id),
            d = u[s.id];
          return p.jsxs(
            "section",
            {
              className: "lib-section",
              children: [
                p.jsxs("button", {
                  className: "lib-header",
                  "aria-expanded": !d,
                  onClick: () => o((m) => ({ ...m, [s.id]: !m[s.id] })),
                  children: [
                    d ? p.jsx(C1, { size: 14 }) : p.jsx(A1, { size: 14 }),
                    s.name,
                    p.jsx("span", { className: "muted", children: f.length }),
                  ],
                }),
                !d &&
                  p.jsx("div", {
                    className: "lib-grid",
                    children: f.map((m) =>
                      p.jsx(
                        "button",
                        {
                          className: "lib-item",
                          "data-tip": a ? `${m.name} — layer limit reached` : m.name,
                          "aria-label": `Add ${m.name}`,
                          "aria-disabled": a,
                          onClick: () => l(m.id),
                          children: p.jsx(rz, { def: m, size: 34 }),
                        },
                        m.id,
                      ),
                    ),
                  }),
              ],
            },
            s.id,
          );
        }),
      }),
    ],
  });
}
function Ee(l) {
  const a =
    l.disabled && l.disabledReason ? l.disabledReason : l.shortcut ? `${l.label}  ${l.shortcut}` : l.label;
  return p.jsx("button", {
    type: "button",
    className: `icon-btn ${l.active ? "is-active" : ""} ${l.className ?? ""}`,
    "aria-label": l.label,
    "aria-pressed": l.active,
    "data-tip": a,
    onClick: l.onClick,
    disabled: l.disabled,
    children: l.icon,
  });
}
function Ml(l) {
  const { value: a, decimals: u = 0 } = l,
    o = (v) => (v === null ? "" : String(Math.round(v * 10 ** u) / 10 ** u)),
    [s, f] = se.useState(o(a)),
    d = se.useRef(!1),
    // v6: remember what was last committed (Enter then blur must not commit twice = two undo
    // steps) and show the value the app actually kept (e.g. a zoom clamped to the minimum)
    last = se.useRef(null),
    aRef = se.useRef(a);
  aRef.current = a;
  se.useEffect(() => {
    d.current || f(o(a));
  }, [a]);
  const m = (v) => Math.min(l.max ?? 1 / 0, Math.max(l.min ?? -1 / 0, v)),
    y = (v) => {
      const S = parseFloat(v);
      if (Number.isFinite(S)) {
        const b = m(S);
        (l.onCommit(b), f(o(b)), (last.current = o(b)), setTimeout(() => d.current || f(o(aRef.current)), 0));
      } else f(o(a));
    };
  return p.jsxs("label", {
    className: "num-field",
    "data-tip": l.tip,
    children: [
      p.jsx("span", { className: "num-label", children: l.label }),
      p.jsx("input", {
        type: "text",
        inputMode: "decimal",
        value: s,
        placeholder: l.placeholder ?? (a === null ? "Mixed" : ""),
        disabled: l.disabled,
        "aria-label": l.tip ?? l.label,
        onFocus: (v) => {
          ((d.current = !0), (last.current = null), v.currentTarget.select());
        },
        onBlur: (v) => {
          ((d.current = !1), v.currentTarget.value !== o(a) && v.currentTarget.value !== last.current && y(v.currentTarget.value));
        },
        onChange: (v) => f(v.target.value),
        onKeyDown: (v) => {
          if (v.key === "Enter") (y(s), v.currentTarget.blur());
          else if (v.key === "Escape") (f(o(a)), v.currentTarget.blur());
          else if (v.key === "ArrowUp" || v.key === "ArrowDown") {
            v.preventDefault();
            const S = parseFloat(s),
              b = Number.isFinite(S) ? S : (a ?? 0),
              x = (l.step ?? 1) * (v.shiftKey ? 10 : 1) * (v.key === "ArrowUp" ? 1 : -1);
            y(String(b + x));
          }
        },
      }),
      l.suffix && p.jsx("span", { className: "num-suffix", children: l.suffix }),
    ],
  });
}
function dg(l) {
  return p.jsx("button", {
    type: "button",
    role: "switch",
    "aria-checked": l.checked,
    "aria-label": l.label,
    className: `switch ${l.checked ? "on" : ""}`,
    disabled: l.disabled,
    onClick: () => l.onChange(!l.checked),
    children: p.jsx("span", {}),
  });
}
function dz() {
  const [l, a] = se.useState(null);
  if (
    (se.useEffect(() => {
      let o,
        s = null;
      const f = (m) => {
          const y = m.target?.closest?.("[data-tip]") ?? null;
          if (y === s) return;
          ((s = y), window.clearTimeout(o), a(null));
          const v = y?.getAttribute("data-tip");
          !y ||
            !v ||
            (o = window.setTimeout(() => {
              const S = y.getBoundingClientRect(),
                b = S.top < 60;
              a({ text: v, x: S.left + S.width / 2, y: b ? S.bottom + 6 : S.top - 6, below: b });
            }, 450));
        },
        d = () => {
          (window.clearTimeout(o), (s = null), a(null));
        };
      return (
        document.addEventListener("mouseover", f),
        document.addEventListener("pointerdown", d),
        document.addEventListener("keydown", d),
        () => {
          (document.removeEventListener("mouseover", f),
            document.removeEventListener("pointerdown", d),
            document.removeEventListener("keydown", d));
        }
      );
    }, []),
    !l)
  )
    return null;
  const u = Math.min(Math.max(l.x, 90), window.innerWidth - 90);
  return p.jsx("div", {
    className: `tooltip ${l.below ? "below" : ""}`,
    style: { left: u, top: l.y },
    role: "tooltip",
    children: l.text,
  });
}
function ed(l) {
  const a = se.useRef(null);
  return (
    se.useEffect(() => {
      const u = document.activeElement;
      (a.current?.querySelector("[data-autofocus]") ?? a.current?.querySelector("button, input"))?.focus();
      const o = (s) => {
        s.key === "Escape" && (s.stopPropagation(), l.onClose());
      };
      return (
        window.addEventListener("keydown", o, !0),
        () => {
          (window.removeEventListener("keydown", o, !0), u?.focus?.());
        }
      );
    }, []),
    p.jsx("div", {
      className: "modal-backdrop",
      onPointerDown: (u) => u.target === u.currentTarget && l.onClose(),
      children: p.jsxs("div", {
        className: "modal",
        role: "dialog",
        "aria-modal": "true",
        "aria-label": l.title,
        ref: a,
        style: { width: l.width ?? 420 },
        children: [
          p.jsx("div", { className: "modal-head", children: l.title }),
          p.jsx("div", { className: "modal-body", children: l.children }),
          l.footer && p.jsx("div", { className: "modal-foot", children: l.footer }),
        ],
      }),
    })
  );
}
const Ul = Wg((l) => ({ confirm: null, open: null, setOpen: (a) => l({ open: a }) }));
function td(l) {
  return new Promise((a) => Ul.setState({ confirm: { ...l, resolve: a } }));
}
function hz() {
  const l = Ul((u) => u.confirm);
  if (!l) return null;
  const a = (u) => {
    (Ul.setState({ confirm: null }), l.resolve(u));
  };
  return p.jsx(ed, {
    title: l.title,
    onClose: () => a(!1),
    footer: p.jsxs(p.Fragment, {
      children: [
        p.jsx("button", { className: "btn", onClick: () => a(!1), children: "Cancel" }),
        p.jsx("button", {
          className: `btn ${l.danger ? "btn-danger" : "btn-primary"}`,
          "data-autofocus": !0,
          onClick: () => a(!0),
          children: l.confirmLabel,
        }),
      ],
    }),
    children: p.jsx("p", { className: "modal-text", children: l.message }),
  });
}
function Af(l) {
  return p.jsxs("div", {
    role: "radiogroup",
    "aria-label": l.label,
    children: [
      l.noneOption &&
        p.jsxs("button", {
          type: "button",
          role: "radio",
          "aria-checked": l.noneOption.selected,
          className: `swatch-none ${l.noneOption.selected ? "is-selected" : ""}`,
          onClick: l.noneOption.onSelect,
          children: [p.jsx("span", { className: "mini-checker checker" }), l.noneOption.label],
        }),
      p.jsx("div", {
        className: `swatches ${l.disabled ? "is-disabled" : ""}`,
        children: f1.map((a) =>
          p.jsx(
            "button",
            {
              type: "button",
              role: "radio",
              "aria-checked": l.value === a.key,
              className: `swatch ${l.value === a.key ? "is-selected" : ""}`,
              style: { background: a.hex },
              "data-tip": a.name,
              "aria-label": a.name,
              onClick: () => l.onChange(a.key),
            },
            a.key,
          ),
        ),
      }),
    ],
  });
}
function sa(l, a) {
  if (!l.length) return null;
  const u = a(l[0]);
  return l.every((o) => a(o) === u) ? u : null;
}
function bf(l) {
  const a = () => F.getState().endGesture();
  return p.jsxs("div", {
    className: `range-row ${l.disabled ? "is-disabled" : ""}`,
    "data-tip": l.disabled ? l.disabledReason : void 0,
    children: [
      p.jsx("span", { className: "row-label", children: l.label }),
      p.jsx("input", {
        type: "range",
        min: l.min,
        max: l.max,
        step: l.step ?? 1,
        value: l.value ?? l.min,
        "aria-label": l.label,
        disabled: l.disabled,
        onChange: (u) => l.onInput(parseFloat(u.target.value)),
        onPointerUp: a,
        onKeyUp: a,
        onBlur: a,
      }),
      p.jsx(Ml, {
        label: "",
        value: l.value,
        disabled: l.disabled,
        onCommit: l.onCommit,
        min: l.min,
        max: l.max,
        suffix: l.suffix,
        decimals: l.decimals,
        tip: l.label,
      }),
    ],
  });
}
function mz() {
  const l = F(($) => $.doc),
    a = F(($) => $.selection),
    u = F.getState(),
    [o, s] = se.useState(!1),
    f = a.filter(($) => !In(l.layers, $)),
    d = da(l.layers, f);
  if (d.length === 0) return p.jsx(yz, {});
  const m = f.length === 1 && d.length === 1 ? d[0] : null,
    y = Kf(d),
    v = m ? m.x : y.x + y.w / 2,
    S = m ? m.y : y.y + y.h / 2,
    b = m ? m.width : y.w,
    x = m ? m.height : y.h,
    N = ($, te = !1) => u.updateShapes(f, $, te),
    ssNS = ($, te = !1) => u.updateShapes(f, (n) => (n.type === "shape" ? $(n) : n), te),
    ssShapes = d.filter(($) => $.type === "shape"),
    ssTexts = d.filter(($) => $.type === "text"),
    lockP = o || ssKeepsAspect(l.layers, f),
    H = ($, te) => {
      let Ie = $ ?? b,
        Se = te ?? x;
      if ((lockP && ($ !== null ? (Se = (x * $) / b) : te !== null && (Ie = (b * te) / x)), m))
        N(($e) => ({ ...$e, width: Math.max(1, Ie), height: Math.max(1, Se) }));
      else {
        const $e = { x: y.x + y.w / 2, y: y.y + y.h / 2 };
        N((Ct) => o1(Ct, $e, Math.max(1, Ie) / b, Math.max(1, Se) / x));
      }
    },
    L = sa(ssShapes, ($) => $.fill.enabled),
    B = sa(ssShapes, ($) => $.stroke.enabled),
    ie = sa(ssShapes, ($) => $.fill.color),
    G = sa(ssShapes, ($) => $.stroke.color),
    P = sa(ssShapes, ($) => $.stroke.width),
    je = sa(d, ($) => Math.round($.opacity * 100)),
    he = d.filter(($) => ssCanRound($)),
    fe = sa(he, ($) => Math.round((($.rounding ?? 0) * 100))),
    ae = f.length >= 2;
  return p.jsxs("div", {
    className: "props",
    children: [
      p.jsxs("section", {
        className: "prop-section",
        children: [
          p.jsxs("div", {
            className: "section-title",
            children: [
              "Transform",
              p.jsx("span", { className: "muted", children: m ? m.name : `${d.length} objects` }),
            ],
          }),
          p.jsxs("div", {
            className: "field-grid",
            children: [
              p.jsx(Ml, {
                label: "X",
                value: v,
                tip: "X position (centre)",
                onCommit: ($) => N((te) => Nf(te, $ - v, 0)),
              }),
              p.jsx(Ml, {
                label: "Y",
                value: S,
                tip: "Y position (centre)",
                onCommit: ($) => N((te) => Nf(te, 0, $ - S)),
              }),
              p.jsx(Ml, { label: "W", value: b, min: 1, tip: "Width", onCommit: ($) => H($, null) }),
              p.jsx(Ml, { label: "H", value: x, min: 1, tip: "Height", onCommit: ($) => H(null, $) }),
            ],
          }),
          p.jsxs("div", {
            className: "field-row",
            children: [
              m
                ? p.jsx(Ml, {
                    label: "↻",
                    value: m.rotation,
                    suffix: "°",
                    decimals: 1,
                    tip: "Rotation (degrees)",
                    onCommit: ($) => N((te) => ({ ...te, rotation: di($) })),
                  })
                : p.jsx(Ml, {
                    label: "↻",
                    value: null,
                    placeholder: "Rotate by",
                    suffix: "°",
                    decimals: 1,
                    tip: "Rotate selection by (degrees)",
                    onCommit: ($) => u.rotateSelectionBy($),
                  }),
              p.jsx(Ee, {
                icon: p.jsx(PS, { size: 15 }),
                label: "Rotate −22.5°",
                onClick: () => u.rotateSelectionBy(-22.5),
              }),
              p.jsx(Ee, {
                icon: p.jsx(ez, { size: 15 }),
                label: "Rotate +22.5°",
                onClick: () => u.rotateSelectionBy(22.5),
              }),
              p.jsx(Ee, {
                icon: p.jsx(kS, { size: 15 }),
                label: "Flip horizontal",
                shortcut: `${Tt}H`,
                onClick: () => u.flipSelection("x"),
              }),
              p.jsx(Ee, {
                icon: p.jsx(RS, { size: 15 }),
                label: "Flip vertical",
                shortcut: `${Tt}V`,
                onClick: () => u.flipSelection("y"),
              }),
              p.jsx(Ee, {
                icon: lockP ? p.jsx(QS, { size: 15 }) : p.jsx(uz, { size: 15 }),
                label: lockP ? "Proportions locked for W/H fields" : "Lock proportions for W/H fields",
                active: lockP,
                onClick: () => s(!o),
              }),
            ],
          }),
        ],
      }),
      p.jsxs("section", {
        className: "prop-section",
        children: [
          p.jsxs("div", {
            className: "section-title",
            children: [
              "Align ",
              p.jsx("span", { className: "muted", children: ae ? "to selection" : "to artboard" }),
            ],
          }),
          p.jsxs("div", {
            className: "btn-row",
            children: [
              p.jsx(Ee, {
                icon: p.jsx(NS, { size: 15 }),
                label: "Align left",
                onClick: () => u.align("left"),
              }),
              p.jsx(Ee, {
                icon: p.jsx(TS, { size: 15 }),
                label: "Align horizontal centers",
                onClick: () => u.align("hcenter"),
              }),
              p.jsx(Ee, {
                icon: p.jsx(ES, { size: 15 }),
                label: "Align right",
                onClick: () => u.align("right"),
              }),
              p.jsx(Ee, { icon: p.jsx(wS, { size: 15 }), label: "Align top", onClick: () => u.align("top") }),
              p.jsx(Ee, {
                icon: p.jsx(zS, { size: 15 }),
                label: "Align vertical centers",
                onClick: () => u.align("vcenter"),
              }),
              p.jsx(Ee, {
                icon: p.jsx(xS, { size: 15 }),
                label: "Align bottom",
                onClick: () => u.align("bottom"),
              }),
              p.jsx("span", { className: "btn-sep" }),
              p.jsx(Ee, {
                icon: p.jsx(OS, { size: 15 }),
                label: "Distribute horizontally",
                disabled: f.length < 3,
                disabledReason: "Select 3 or more items to distribute",
                onClick: () => u.distribute("x"),
              }),
              p.jsx(Ee, {
                icon: p.jsx(jS, { size: 15 }),
                label: "Distribute vertically",
                disabled: f.length < 3,
                disabledReason: "Select 3 or more items to distribute",
                onClick: () => u.distribute("y"),
              }),
            ],
          }),
        ],
      }),
      ssShapes.length > 0 &&
        p.jsxs("section", {
        className: "prop-section",
        children: [
          p.jsxs("div", {
            className: "section-title",
            children: [
              "Fill",
              p.jsx(dg, {
                label: "Fill enabled",
                checked: L !== !1,
                onChange: ($) => {
                  (ssNS((te) => ({ ...te, fill: { ...te.fill, enabled: $ } })),
                    u.setNewStyle({ fill: { ...F.getState().newStyle.fill, enabled: $ } }));
                },
              }),
            ],
          }),
          p.jsx(Af, {
            label: "Fill color",
            value: L === !1 ? null : ie,
            disabled: L === !1,
            onChange: ($) => {
              (ssNS((te) => ({ ...te, fill: { enabled: !0, color: $ } })),
                u.setNewStyle({ fill: { enabled: !0, color: $ } }));
            },
          }),
        ],
      }),
      ssShapes.length > 0 &&
        p.jsxs("section", {
        className: "prop-section",
        children: [
          p.jsxs("div", {
            className: "section-title",
            children: [
              "Outline",
              p.jsx(dg, {
                label: "Outline enabled",
                checked: B === !0,
                onChange: ($) => {
                  (ssNS((te) => ({ ...te, stroke: { ...te.stroke, enabled: $ } })),
                    u.setNewStyle({ stroke: { ...F.getState().newStyle.stroke, enabled: $ } }));
                },
              }),
            ],
          }),
          p.jsx(Af, {
            label: "Outline color",
            value: B === !1 ? null : G,
            disabled: B === !1,
            onChange: ($) => {
              (ssNS((te) => ({ ...te, stroke: { ...te.stroke, enabled: !0, color: $ } })),
                u.setNewStyle({ stroke: { ...F.getState().newStyle.stroke, enabled: !0, color: $ } }));
            },
          }),
          p.jsx(bf, {
            label: "Weight",
            value: P,
            min: 1,
            max: 80,
            onInput: ($) => ssNS((te) => ({ ...te, stroke: { ...te.stroke, width: $, enabled: !0 } }), !0),
            onCommit: ($) => ssNS((te) => ({ ...te, stroke: { ...te.stroke, width: $, enabled: !0 } })),
          }),
        ],
      }),
      ssTexts.length > 0 && p.jsx(SsTextProps, { nodes: ssTexts }),
      p.jsxs("section", {
        className: "prop-section",
        children: [
          p.jsx(bf, {
            label: "Opacity",
            value: je,
            min: 0,
            max: 100,
            suffix: "%",
            onInput: ($) => N((te) => ({ ...te, opacity: $ / 100 }), !0),
            onCommit: ($) => N((te) => ({ ...te, opacity: $ / 100 })),
          }),
          p.jsx(bf, {
            label: "Rounded Edges",
            value: he.length ? fe : 0,
            min: 0,
            max: 100,
            suffix: "%",
            disabled: he.length === 0,
            disabledReason: "Rounded Edges works on angular shapes, not circles, curves, images or text",
            onInput: ($) =>
              u.updateShapes(
                he.map((te) => te.id),
                (te) => (ssCanRound(te) ? { ...te, rounding: $ / 100 } : te),
                !0,
              ),
            onCommit: ($) =>
              u.updateShapes(
                he.map((te) => te.id),
                (te) => (ssCanRound(te) ? { ...te, rounding: Math.max(0, Math.min(100, $)) / 100 } : te),
              ),
          }),
        ],
      }),
    ],
  });
}
function yz() {
  const l = F((o) => o.doc.background),
    a = F((o) => o.newStyle),
    u = F.getState();
  return p.jsxs("div", {
    className: "props",
    children: [
      p.jsxs("section", {
        className: "prop-section",
        children: [
          p.jsx("div", { className: "section-title", children: "Artboard background" }),
          p.jsx(Af, {
            label: "Background color",
            value: l,
            onChange: (o) => u.setBackground(o),
            noneOption: { selected: l === null, onSelect: () => u.setBackground(null), label: "Transparent" },
          }),
        ],
      }),
      p.jsxs("section", {
        className: "prop-section",
        children: [
          p.jsx("div", { className: "section-title", children: "New shapes" }),
          p.jsxs("p", {
            className: "hint",
            children: [
              "New shapes use fill ",
              p.jsx("b", { children: a.fill.enabled ? og(a.fill.color) : "none" }),
              a.stroke.enabled
                ? p.jsxs(p.Fragment, { children: [" and a ", og(a.stroke.color).toLowerCase(), " outline"] })
                : null,
              ". The last colours you pick are remembered.",
            ],
          }),
          p.jsx("p", {
            className: "hint",
            children: "Select an object on the artboard or in the layers panel to edit it.",
          }),
        ],
      }),
      p.jsx("section", {
        className: "prop-section",
        children: p.jsx("button", {
          className: "btn btn-block",
          onClick: async () => {
            (await td({
              title: "Reset canvas?",
              message: "This removes every object and resets the background to white. You can undo this.",
              confirmLabel: "Reset canvas",
              danger: !0,
            })) && u.commit({ background: "white", layers: [] }, []);
          },
          children: "Reset canvas…",
        }),
      }),
    ],
  });
}
function gz() {
  const l = F((L) => L.doc.layers),
    a = F((L) => L.selection),
    u = F(s1),
    o = F.getState(),
    [s, f] = se.useState(null),
    [d, m] = se.useState(null),
    y = a.filter((L) => !In(l, L)),
    v = ssTopAdded(l, y),
    S = u >= Mt,
    b = u + v > Mt,
    x = y.some((L) => ct(l, L)?.type === "group"),
    N = y.length >= 2 || (y.length === 1 && ssIsLeaf(ct(l, y[0]))),
    H = { selection: a, drop: s, setDrop: f, dragging: d, setDragging: m };
  return p.jsxs("section", {
    className: "layers",
    onContextMenu: ssOpenPanelMenu,
    "aria-label": "Layers",
    children: [
      p.jsxs("div", {
        className: "panel-title",
        children: [
          "Layers",
          p.jsxs("span", {
            className: `layer-count ${S ? "is-full" : ""}`,
            "data-tip": S ? "Layer limit reached" : `${Mt - u} layer${Mt - u === 1 ? "" : "s"} remaining (a group counts as one)`,
            children: [u, "/", Mt],
          }),
        ],
      }),
      p.jsxs("div", {
        className: "layer-list",
        onContextMenu: ssOpenLayerListMenu,
        role: "tree",
        "aria-multiselectable": "true",
        onPointerDown: (L) => {
          L.target === L.currentTarget && o.clearSelection();
        },
        children: [
          l.length === 0 &&
            p.jsx("div", {
              className: "empty-note",
              children: "No objects yet. Click a shape on the left to place it.",
            }),
          [...l]
            .reverse()
            .map((L) => p.jsx(cp, { node: L, depth: 0, parentHidden: !1, parentLocked: !1, ...H }, L.id)),
        ],
      }),
      p.jsxs("div", {
        className: "layer-tools",
        children: [
          p.jsx(Ee, {
            icon: p.jsx(VS, { size: 15 }),
            label: "Group",
            shortcut: `${we}G`,
            disabled: !N,
            disabledReason: "Select layers to group",
            onClick: o.groupSelection,
          }),
          p.jsx(Ee, {
            icon: p.jsx(iz, { size: 15 }),
            label: "Ungroup",
            shortcut: `${we}${Tt}G`,
            disabled: !x,
            disabledReason: "Select a group to ungroup",
            onClick: o.ungroupSelection,
          }),
          p.jsx("span", { className: "btn-sep" }),
          p.jsx(Ee, {
            icon: p.jsx(CS, { size: 15 }),
            label: "Bring to front",
            shortcut: `${we}${Tt}]`,
            disabled: !y.length,
            onClick: () => o.reorderSelection("front"),
          }),
          p.jsx(Ee, {
            icon: p.jsx(DS, { size: 15 }),
            label: "Bring forward",
            shortcut: `${we}]`,
            disabled: !y.length,
            onClick: () => o.reorderSelection("forward"),
          }),
          p.jsx(Ee, {
            icon: p.jsx(MS, { size: 15 }),
            label: "Send backward",
            shortcut: `${we}[`,
            disabled: !y.length,
            onClick: () => o.reorderSelection("backward"),
          }),
          p.jsx(Ee, {
            icon: p.jsx(AS, { size: 15 }),
            label: "Send to back",
            shortcut: `${we}${Tt}[`,
            disabled: !y.length,
            onClick: () => o.reorderSelection("back"),
          }),
          p.jsx("span", { className: "btn-sep" }),
          p.jsx(Ee, {
            icon: p.jsx(US, { size: 15 }),
            label: "Duplicate",
            shortcut: `${we}D`,
            disabled: !y.length || b,
            disabledReason: y.length
              ? `Duplicating would exceed the ${Mt}-layer limit`
              : "Select layers to duplicate",
            onClick: () => o.duplicateSelection(),
          }),
          p.jsx(Ee, {
            icon: p.jsx(lz, { size: 15 }),
            label: "Delete",
            shortcut: "Del",
            disabled: !y.length,
            onClick: o.deleteSelection,
          }),
        ],
      }),
    ],
  });
}
function cp(l) {
  const { node: a, depth: u, selection: o, drop: s, setDrop: f, dragging: d, setDragging: m } = l,
    y = F.getState(),
    [v, S] = se.useState(!1),
    b = o.includes(a.id),
    x = a.type === "group",
    N = l.parentHidden || !a.visible,
    H = l.parentLocked || a.locked,
    L = x && !b && da([a], [a.id]).some((G) => o.includes(G.id)),
    B = s?.id === a.id ? s.pos : null,
    ie = (G) => {
      H || (G.shiftKey || G.metaKey || G.ctrlKey ? y.toggleSelect(a.id) : y.select([a.id]));
    };
  return p.jsxs(p.Fragment, {
    children: [
      p.jsxs("div", {
        role: "treeitem",
        "aria-selected": b,
        "aria-expanded": x ? !a.collapsed : void 0,
        className: `layer-row ${b ? "is-selected" : ""} ${L ? "has-selected" : ""} ${N ? "is-hidden" : ""} ${H ? "is-locked" : ""} ${B ? `drop-${B}` : ""} ${d?.includes(a.id) ? "is-dragging" : ""}`,
        style: { paddingLeft: 4 + u * 14 },
        draggable: !v && !H,
        onClick: ie,
        onContextMenu: (G) => ssOpenLayerMenu(G, a.id),
        onDoubleClick: () => S(!0),
        onDragStart: (G) => {
          let P = F.getState().selection;
          (P.includes(a.id) || (y.select([a.id]), (P = [a.id])),
            m(P),
            (G.dataTransfer.effectAllowed = "move"),
            G.dataTransfer.setData("text/plain", "layers"));
        },
        onDragEnd: () => {
          (m(null), f(null));
        },
        onDragOver: (G) => {
          if (!d) return;
          G.preventDefault();
          const P = G.currentTarget.getBoundingClientRect(),
            je = (G.clientY - P.top) / P.height,
            he = x ? (je < 0.28 ? "above" : je > 0.72 ? "below" : "inside") : je < 0.5 ? "above" : "below";
          (s?.id !== a.id || s.pos !== he) && f({ id: a.id, pos: he });
        },
        onDragLeave: (G) => {
          G.currentTarget.contains(G.relatedTarget) || f(null);
        },
        onDrop: (G) => {
          (G.preventDefault(), d && s && y.moveLayers(d, s.id, s.pos), f(null), m(null));
        },
        children: [
          p.jsx("span", {
            className: "drag-handle",
            "aria-hidden": "true",
            children: p.jsx(GS, { size: 12 }),
          }),
          x
            ? p.jsx("button", {
                className: "twisty",
                "aria-label": a.collapsed ? "Expand group" : "Collapse group",
                onClick: (G) => {
                  (G.stopPropagation(), y.setNodeProps(a.id, { collapsed: !a.collapsed }, !1));
                },
                children: a.collapsed ? p.jsx(C1, { size: 13 }) : p.jsx(A1, { size: 13 }),
              })
            : p.jsx("span", { className: "twisty-space" }),
          x
            ? p.jsx("span", {
                className: "layer-thumb folder",
                children: a.collapsed ? p.jsx(YS, { size: 15 }) : p.jsx(B1, { size: 15 }),
              })
            : p.jsx(sz, { node: a }),
          v
            ? p.jsx("input", {
                className: "layer-name-input",
                autoFocus: !0,
                defaultValue: a.name,
                maxLength: 60,
                onClick: (G) => G.stopPropagation(),
                onFocus: (G) => G.currentTarget.select(),
                onBlur: (G) => {
                  const P = G.currentTarget.value.trim();
                  (P && P !== a.name && y.setNodeProps(a.id, { name: P }), S(!1));
                },
                onKeyDown: (G) => {
                  (G.key === "Enter" && G.currentTarget.blur(),
                    G.key === "Escape" && ((G.currentTarget.value = a.name), G.currentTarget.blur()));
                },
              })
            : p.jsxs("span", {
                className: "layer-name",
                "data-tip": "Double-click to rename",
                children: [
                  a.name,
                  x && p.jsxs("span", { className: "muted", children: [" ", Dl(a.children)] }),
                ],
              }),
          p.jsx("button", {
            className: `row-btn ${a.visible ? "" : "is-on"}`,
            "aria-label": a.visible ? "Hide layer" : "Show layer",
            "data-tip": a.visible ? "Hide" : "Show",
            onClick: (G) => {
              (G.stopPropagation(), y.setNodeProps(a.id, { visible: !a.visible }));
            },
            children: a.visible ? p.jsx(BS, { size: 14 }) : p.jsx($S, { size: 14 }),
          }),
          p.jsx("button", {
            className: `row-btn ${a.locked ? "is-on" : ""}`,
            "aria-label": a.locked ? "Unlock layer" : "Lock layer",
            "data-tip": a.locked ? "Unlock" : "Lock",
            onClick: (G) => {
              (G.stopPropagation(), y.setNodeProps(a.id, { locked: !a.locked }));
            },
            children: a.locked ? p.jsx(JS, { size: 13 }) : p.jsx(KS, { size: 13 }),
          }),
        ],
      }),
      x &&
        !a.collapsed &&
        [...a.children]
          .reverse()
          .map((G) => p.jsx(cp, { ...l, node: G, depth: u + 1, parentHidden: N, parentLocked: H }, G.id)),
    ],
  });
}
function Mf(l) {
  const a = Object.values(l).filter((o) => typeof o == "number");
  return Object.entries(l)
    .filter(([o, s]) => a.indexOf(+o) === -1)
    .map(([o, s]) => s);
}
function hg(l, a = "|") {
  return l.map((u) => mp(u)).join(a);
}
function Cf(l, a) {
  return typeof a == "bigint" ? a.toString() : a;
}
class pz {
  constructor(a) {
    ((this._getter = a), (this._value = void 0));
  }
  get value() {
    const a = this._getter;
    return (a !== void 0 && ((this._value = a()), (this._getter = void 0)), this._value);
  }
}
function nd(l) {
  return new pz(l);
}
function vz(l) {
  return l == null;
}
function ld(l) {
  const a = l.startsWith("^") ? 1 : 0,
    u = l.endsWith("$") ? l.length - 1 : l.length;
  return l.slice(a, u);
}
function bz(l, a) {
  const u = l / a,
    o = Math.round(u),
    s = 4 * Number.EPSILON * Math.max(Math.abs(u), 1);
  return Math.abs(u - o) < s ? 0 : u - o;
}
const mg = Symbol("evaluating");
function _z(l, a, u) {
  let o;
  Object.defineProperty(l, a, {
    get() {
      if (o !== mg) return (o === void 0 && ((o = mg), (o = u())), o);
    },
    set(s) {
      Object.defineProperty(l, a, { value: s });
    },
    configurable: !0,
  });
}
function ga(l, a, u) {
  Object.defineProperty(l, a, { value: u, writable: !0, enumerable: !0, configurable: !0 });
}
function rp(l) {
  const a = Object.getOwnPropertyDescriptor(l, "shape");
  return a?.get ? a.get.raw : a?.value;
}
function Pn(l) {
  return rp(l._zod.def) ?? l._zod.def.shape;
}
function sp(l, a, u) {
  Object.defineProperty(l, a, {
    get() {
      const o = u();
      return (ga(this, a, o), o);
    },
    enumerable: !0,
    configurable: !0,
  });
}
function fp(l, a, u) {
  a in l ? ga(l, a, u) : (l[a] = u);
}
function ya(l, a, u, o) {
  const s = Pn(a);
  for (const f of u) {
    const d = Object.getOwnPropertyDescriptor(s, f);
    d.enumerable &&
      (d.get
        ? sp(l, f, () => {
            const m = a._zod.def.shape[f];
            return o ? o(m, f) : m;
          })
        : fp(l, f, o ? o(d.value, f) : d.value));
  }
}
function Sz(l, a) {
  for (const u of Reflect.ownKeys(a)) {
    const o = Object.getOwnPropertyDescriptor(a, u);
    o.enumerable && (o.get ? sp(l, u, () => a[u]) : fp(l, u, o.value));
  }
}
function Wt(...l) {
  const a = {};
  for (const u of l) {
    const o = Object.getOwnPropertyDescriptors(u);
    Object.assign(a, o);
  }
  return Object.defineProperties({}, a);
}
function zz(l) {
  return JSON.stringify(l);
}
function Tz(l) {
  return l
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
const dp = "captureStackTrace" in Error ? Error.captureStackTrace : (...l) => {};
function vc(l) {
  return typeof l == "object" && l !== null && !Array.isArray(l);
}
const xz = nd(() => {
  if (Cn.jitless || (typeof navigator < "u" && navigator?.userAgent?.includes("Cloudflare"))) return !1;
  try {
    const l = Function;
    return (new l(""), !0);
  } catch {
    return !1;
  }
});
function Eu(l) {
  if (vc(l) === !1) return !1;
  const a = l.constructor;
  if (a === void 0 || typeof a != "function") return !0;
  const u = a.prototype;
  return !(vc(u) === !1 || Object.prototype.hasOwnProperty.call(u, "isPrototypeOf") === !1);
}
function hp(l) {
  return Eu(l)
    ? { ...l }
    : Array.isArray(l)
      ? [...l]
      : l instanceof Map
        ? new Map(l)
        : l instanceof Set
          ? new Set(l)
          : l;
}
const Ez = new Set(["string", "number", "symbol"]);
function hi(l) {
  return l.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
function $l(l, a, u) {
  const o = new l._zod.constr(a ?? l._zod.def);
  return ((!a || u?.parent) && (o._zod.parent = l), o);
}
function le(l) {
  const a = l;
  if (!a) return {};
  if (typeof a == "string") return { error: () => a };
  if (a?.message !== void 0) {
    if (a?.error !== void 0) throw new Error("Cannot specify both `message` and `error` params");
    a.error = a.message;
  }
  return (delete a.message, typeof a.error == "string" ? { ...a, error: () => a.error } : a);
}
function mp(l) {
  return typeof l == "bigint" ? l.toString() + "n" : typeof l == "string" ? `"${l}"` : `${l}`;
}
function Oz(l) {
  return Object.keys(l).filter((a) => l[a]._zod.optin !== void 0 && l[a]._zod.optout === "optional");
}
const yp = {
    safeint: [Number.MIN_SAFE_INTEGER, Number.MAX_SAFE_INTEGER],
    int32: [-2147483648, 2147483647],
    uint32: [0, 4294967295],
    float32: [-34028234663852886e22, 34028234663852886e22],
    float64: [-Number.MAX_VALUE, Number.MAX_VALUE],
  },
  wz = {
    int64: [BigInt("-9223372036854775808"), BigInt("9223372036854775807")],
    uint64: [BigInt(0), BigInt("18446744073709551615")],
  };
function Nz(l, a) {
  const u = l._zod.def,
    o = u.checks;
  if (o && o.length > 0) throw new Error(".pick() cannot be used on object schemas containing refinements");
  const f = {};
  return (ya(f, l, Ec(l, a)), $l(l, Wt(u, { shape: f, checks: [] })));
}
function Ec(l, a) {
  const u = Pn(l),
    o = [];
  for (const s of Reflect.ownKeys(a)) {
    if (!Object.getOwnPropertyDescriptor(u, s)?.enumerable)
      throw new Error(`Unrecognized key: "${String(s)}"`);
    a[s] && o.push(s);
  }
  return o;
}
function jz(l, a) {
  const u = l._zod.def,
    o = u.checks;
  if (o && o.length > 0) throw new Error(".omit() cannot be used on object schemas containing refinements");
  const f = new Set(Ec(l, a)),
    d = {};
  return (
    ya(
      d,
      l,
      Reflect.ownKeys(Pn(l)).filter((m) => !f.has(m)),
    ),
    $l(l, Wt(u, { shape: d, checks: [] }))
  );
}
function Az(l, a) {
  if (!Eu(a)) throw new Error("Invalid input to extend: expected a plain object");
  const u = l._zod.def.checks;
  if (u && u.length > 0) {
    const s = Pn(l);
    for (const f of Reflect.ownKeys(a))
      if (Object.getOwnPropertyDescriptor(s, f) !== void 0)
        throw new Error(
          "Cannot overwrite keys on object schemas containing refinements. Use `.safeExtend()` instead.",
        );
  }
  return $l(l, Wt(l._zod.def, { shape: gp(l, a) }));
}
function gp(l, a) {
  const u = {};
  return (ya(u, l, Reflect.ownKeys(Pn(l))), Sz(u, a), u);
}
function Mz(l, a) {
  if (!Eu(a)) throw new Error("Invalid input to safeExtend: expected a plain object");
  return $l(l, Wt(l._zod.def, { shape: gp(l, a) }));
}
function Cz(l, a) {
  if (!a?._zod?.def)
    throw new Error(
      "Invalid input to merge: expected an object schema. To merge a plain shape, use `.extend()`.",
    );
  if (l._zod.def.checks?.length)
    throw new Error(
      ".merge() cannot be used on object schemas containing refinements. Use .safeExtend() instead.",
    );
  const u = {};
  (ya(u, l, Reflect.ownKeys(Pn(l))), ya(u, a, Reflect.ownKeys(Pn(a))));
  const o = Wt(l._zod.def, {
    shape: u,
    get catchall() {
      return a._zod.def.catchall;
    },
    checks: a._zod.def.checks ?? [],
  });
  return $l(l, o);
}
function yg(l, a, u, o = "partial") {
  const f = a._zod.def.checks;
  if (f && f.length > 0) throw new Error(`.${o}() cannot be used on object schemas containing refinements`);
  const m = u ? new Set(Ec(a, u)) : void 0,
    y = {};
  return (
    ya(
      y,
      a,
      Reflect.ownKeys(Pn(a)),
      l && ((v, S) => (m && !m.has(S) ? v : new l({ type: "optional", innerType: v }))),
    ),
    $l(a, Wt(a._zod.def, { shape: y, checks: [] }))
  );
}
function Dz(l, a, u) {
  const o = u ? new Set(Ec(a, u)) : void 0,
    s = {};
  return (
    ya(s, a, Reflect.ownKeys(Pn(a)), (f, d) =>
      o && !o.has(d) ? f : new l({ type: "nonoptional", innerType: f }),
    ),
    $l(a, Wt(a._zod.def, { shape: s }))
  );
}
function Fn(l, a = 0) {
  if (l.aborted === !0) return !0;
  for (let u = a; u < l.issues.length; u++) if (l.issues[u]?.continue !== !0) return !0;
  return !1;
}
function kz(l, a = 0) {
  if (l.aborted === !0) return !0;
  for (let u = a; u < l.issues.length; u++) if (l.issues[u]?.continue === !1) return !0;
  return !1;
}
function pp(l, a) {
  return a.map((u) => {
    var o;
    return ((o = u).path ?? (o.path = []), u.path.unshift(l), u);
  });
}
function bu(l) {
  return typeof l == "string" ? l : l?.message;
}
function gg(l) {
  const a = [];
  for (const u of l ?? []) {
    const o = u._zod.def;
    if (!/_(length|size)$|_equals$/.test(o.check)) break;
    const s = o.maximum ?? o.length ?? o.size;
    s >= 0 && a.push([s, u]);
  }
  return a;
}
function Df(l, a, u) {
  var o;
  for (let s = a; s < l.length; s++) (o = l[s]).schema ?? (o.schema = u);
}
function pi(l, a, u) {
  var o;
  const s = l.inst?._zod?.traits;
  s?.has("$ZodType") && (s.has("$ZodCheck") ? ((o = l).schema ?? (o.schema = l.inst)) : (l.schema = l.inst));
  const f = l.schema !== l.inst ? l.schema?._zod.def?.error : void 0,
    d = l.message
      ? l.message
      : (bu(l.inst?._zod.def?.error?.(l)) ??
        bu(f?.(l)) ??
        bu(a?.error?.(l)) ??
        bu(u.customError?.(l)) ??
        bu(u.localeError?.(l)) ??
        "Invalid input"),
    m = {};
  for (const y of Object.keys(l))
    y === "inst" || y === "schema" || y === "continue" || y === "input" || y === "__proto__" || (m[y] = l[y]);
  return (m.path ?? (m.path = []), (m.message = d), a?.reportInput && (m.input = l.input), m);
}
const Rz = /[\uD800-\uDBFF]/;
function ad(l) {
  const a = l.length;
  if (!Rz.test(l)) return a;
  let u = a;
  for (let o = 0; o < a - 1; o++)
    (l.charCodeAt(o) & 64512) === 55296 && (l.charCodeAt(o + 1) & 64512) === 56320 && (u--, o++);
  return u;
}
function id(l) {
  return Array.isArray(l) ? "array" : typeof l == "string" ? "string" : "unknown";
}
function Uz(l) {
  const a = typeof l;
  switch (a) {
    case "number":
      return Number.isNaN(l) ? "nan" : "number";
    case "object": {
      if (l === null) return "null";
      if (Array.isArray(l)) return "array";
      const u = l;
      if (u && Object.getPrototypeOf(u) !== Object.prototype && "constructor" in u && u.constructor)
        return u.constructor.name;
    }
  }
  return a;
}
function Ou(...l) {
  const [a, u, o] = l;
  return typeof a == "string" ? { message: a, code: "custom", input: u, inst: o } : { ...a };
}
function Zz(l, a) {
  for (const u in a) {
    const o = Object.getOwnPropertyDescriptor(a, u);
    o.get ? Object.defineProperty(l, u, { ...o, enumerable: !1 }) : Hz(l, u, o.value);
  }
}
function Zl(l, a, u, o = !0) {
  return (Object.defineProperty(l, a, { configurable: !0, writable: !0, enumerable: o, value: u }), u);
}
function vp(l, a, u) {
  return Zl(l, a, u, !1);
}
function bp(l, a) {
  for (const u in l) {
    const o = l[u];
    Object.defineProperty(a, u, {
      configurable: !0,
      enumerable: !0,
      get() {
        return Zl(this, u, o(this));
      },
      set(s) {
        Zl(this, u, s);
      },
    });
  }
  return a;
}
function Hz(l, a, u) {
  Object.defineProperty(l, a, {
    configurable: !0,
    get() {
      return this == null ? u : Zl(this, a, u.bind(this));
    },
    set(o) {
      Zl(this, a, o);
    },
  });
}
function $z(l, a) {
  const u = Object.getPrototypeOf(l);
  return a in u ? void 0 : u;
}
let _f,
  Al = !1;
const Bz = {
  configurable: !0,
  get() {
    Al = !0;
  },
};
function Oe(l, a, u) {
  const o = Object.getPrototypeOf(l._zod);
  if (a in o && _f !== l._zod) {
    _f = void 0;
    return;
  }
  ((_f = l._zod),
    Object.defineProperty(o, a, {
      configurable: !0,
      get() {
        Object.defineProperty(this, a, Bz);
        const s = Al;
        Al = !1;
        try {
          const f = u(this);
          return (
            Al
              ? delete this[a]
              : Object.defineProperty(this, a, { configurable: !0, writable: !0, value: f }),
            (Al = Al || s),
            f
          );
        } catch (f) {
          throw (delete this[a], (Al = Al || s), f);
        }
      },
      set(s) {
        Object.defineProperty(this, a, { configurable: !0, writable: !0, value: s });
      },
    }));
}
function Lz(l, a, u, o) {
  const s = $z(l, a);
  s &&
    Object.defineProperty(s, a, {
      configurable: !0,
      get() {
        const f = { configurable: !0, writable: !0, enumerable: o, value: void 0 };
        return (
          Object.defineProperty(this, a, f),
          (f.value = u(this)),
          Object.defineProperty(this, a, f),
          f.value
        );
      },
      set(f) {
        Object.defineProperty(this, a, { configurable: !0, writable: !0, enumerable: o, value: f });
      },
    });
}
const Yz = "~constantCatch";
function qz(l) {
  const a = () => l;
  return ((a[Yz] = !0), a);
}
var pg;
const Sf = { value: void 0, enumerable: !1 };
let vg = "captureStackTrace" in Error ? Error : null;
function Gz(l) {
  const a = vg;
  if (a) {
    const u = a.stackTraceLimit;
    if (typeof u == "number") {
      try {
        a.stackTraceLimit = 0;
      } catch {
        return ((vg = null), new l());
      }
      try {
        return new l();
      } finally {
        a.stackTraceLimit = u;
      }
    }
  }
  return new l();
}
function Z(l, a, u, o) {
  const s = {};
  function f(x) {
    ((this.def = x), (this.constr = b), (this.traits = new Set()));
  }
  f.prototype = s;
  const d = u,
    m = d && new WeakSet();
  function y(x, N) {
    if (x._zod) {
      if (x._zod.traits.has(l)) return;
    } else {
      Sf.value = new f(N);
      try {
        Object.defineProperty(x, "_zod", Sf);
      } finally {
        Sf.value = void 0;
      }
    }
    if ((x._zod.traits.add(l), a(x, N), m)) {
      const L = Object.getPrototypeOf(x),
        B = x._zod.constr.prototype;
      let ie = L;
      for (; ie && ie !== B; ) ie = Object.getPrototypeOf(ie);
      const G = ie ?? L;
      m.has(G) || (m.add(G), Zz(G, d));
    }
    const H = b.prototype;
    for (const L in H) Object.prototype.hasOwnProperty.call(H, L) && (L in x || (x[L] = H[L].bind(x)));
  }
  const v = o?.Parent ?? Object;
  class S extends v {}
  Object.defineProperty(S, "name", { value: l });
  function b(x) {
    const N = o?.Parent ? Gz(S) : this;
    y(N, x);
    const H = N._zod.deferred;
    if (H) {
      for (const B of H) B();
      N._zod.deferred = void 0;
    }
    const L = globalThis.__zod_globalConfig?.postProcessor;
    return (L && L(N), N);
  }
  return (
    Object.defineProperty(b, "init", { value: y }),
    Object.defineProperty(b, Symbol.hasInstance, {
      value: (x) => (o?.Parent && x instanceof o.Parent ? !0 : x?._zod?.traits?.has(l)),
    }),
    Object.defineProperty(b, "name", { value: l }),
    b
  );
}
class ha extends Error {
  constructor() {
    super("Encountered Promise during synchronous parse. Use .parseAsync() instead.");
  }
}
class _p extends Error {
  constructor(a) {
    (super(`Encountered unidirectional transform during encode: ${a}`), (this.name = "ZodEncodeError"));
  }
}
(pg = globalThis).__zod_globalConfig ?? (pg.__zod_globalConfig = {});
const Cn = globalThis.__zod_globalConfig;
function Bl(l) {
  return (l && Object.assign(Cn, l), Cn);
}
function Vz() {
  const l = this._zod;
  return (l.message ?? (l.message = JSON.stringify(l.def, Cf, 2)), l.message);
}
function Xz(l) {
  this._zod.message = l;
}
const Qz = { get: Vz, set: Xz, enumerable: !0, configurable: !0 },
  zf = { value: void 0, enumerable: !1 },
  bg = new WeakSet([Object.prototype, Error.prototype]),
  Kz = (l, a) => {
    ((l.name = "$ZodError"),
      (zf.value = a),
      Object.defineProperty(l, "issues", zf),
      (zf.value = void 0),
      Object.defineProperty(l, "message", Qz));
    const u = Object.getPrototypeOf(l);
    bg.has(u) ||
      (bg.add(u),
      Object.defineProperty(u, "toString", {
        configurable: !0,
        enumerable: !1,
        get() {
          const o = () => this.message;
          return (Object.defineProperty(this, "toString", { value: o, configurable: !0, writable: !0 }), o);
        },
        set(o) {
          Object.defineProperty(this, "toString", { value: o, configurable: !0, writable: !0 });
        },
      }));
  },
  Jz = Z("$ZodError", Kz);
function Fz(l, a, u) {
  return (
    Object.prototype.hasOwnProperty.call(l, a) ||
      (a === "__proto__"
        ? Object.defineProperty(l, a, { value: u(), writable: !0, enumerable: !0, configurable: !0 })
        : (l[a] = u())),
    l[a]
  );
}
function Iz(l, a = (u) => u.message) {
  const u = {},
    o = [];
  for (const s of l.issues) s.path.length > 0 ? Fz(u, s.path[0], () => []).push(a(s)) : o.push(a(s));
  return { formErrors: o, fieldErrors: u };
}
function Wz(l, a = (u) => u.message) {
  const u = { _errors: [] },
    o = (s, f = []) => {
      for (const d of s.issues)
        if (d.code === "invalid_union" && d.errors.length)
          d.errors.map((m) => o({ issues: m }, [...f, ...d.path]));
        else if (d.code === "invalid_key") o({ issues: d.issues }, [...f, ...d.path]);
        else if (d.code === "invalid_element") o({ issues: d.issues }, [...f, ...d.path]);
        else {
          const m = [...f, ...d.path];
          if (m.length === 0) u._errors.push(a(d));
          else {
            let y = u,
              v = 0;
            for (; v < m.length; ) {
              const S = m[v],
                b = v === m.length - 1;
              if (S === "_errors") {
                (b && y._errors.push(a(d)), v++);
                continue;
              }
              Object.prototype.hasOwnProperty.call(y, S) ||
                Object.defineProperty(y, S, {
                  value: { _errors: [] },
                  enumerable: !0,
                  writable: !0,
                  configurable: !0,
                });
              const x = y[S];
              (b && x._errors.push(a(d)), (y = x), v++);
            }
          }
        }
    };
  return (o(l), u);
}
function Oc(l, a) {
  return { callee: a?.callee ?? l, Err: a?.Err };
}
const ud = (l) => {
    const a = (u, o, s, f) => {
      const d = s ? { ...s, async: !1 } : { async: !1 },
        m = u._zod.run({ value: o, issues: [] }, d);
      if (m instanceof Promise) throw new ha();
      if (m.issues.length) {
        const y = new (f?.Err ?? l)(m.issues.map((v) => pi(v, d, Bl())));
        throw (dp(y, f?.callee ?? a), y);
      }
      return m.value;
    };
    return a;
  },
  od = (l) => {
    const a = async (u, o, s, f) => {
      const d = s ? { ...s, async: !0 } : { async: !0 };
      let m = u._zod.run({ value: o, issues: [] }, d);
      if ((m instanceof Promise && (m = await m), m.issues.length)) {
        const y = new (f?.Err ?? l)(m.issues.map((v) => pi(v, d, Bl())));
        throw (dp(y, f?.callee ?? a), y);
      }
      return m.value;
    };
    return a;
  },
  cd = (l) => (a, u, o) => {
    const s = o ? { ...o, async: !1 } : { async: !1 },
      f = a._zod.run({ value: u, issues: [] }, s);
    if (f instanceof Promise) throw new ha();
    return f.issues.length ? Sp(l, f.issues, s) : { success: !0, data: f.value };
  };
function Sp(l, a, u) {
  let o;
  return {
    success: !1,
    get error() {
      return (o || ((o = new l(a.map((s) => pi(s, u, Bl())))), (a = void 0), (u = void 0)), o);
    },
    set error(s) {
      ((o = s), (a = void 0), (u = void 0));
    },
  };
}
const rd = (l) => async (a, u, o) => {
    const s = o ? { ...o, async: !0 } : { async: !0 };
    let f = a._zod.run({ value: u, issues: [] }, s);
    return (
      f instanceof Promise && (f = await f),
      f.issues.length ? Sp(l, f.issues, s) : { success: !0, data: f.value }
    );
  },
  Pz = Symbol.for("zod.compile.invalid"),
  e4 = Symbol.for("zod.compile.fallback"),
  t4 = (l, a, u) => {
    const o = l._zod.bag.validator;
    if (o !== void 0) {
      if (o(a) !== Pz) return !0;
      if (o.definite === !0 && u === void 0) return !1;
    }
    return n4(l, a, u);
  };
function n4(l, a, u) {
  const o = u ? { ...u, async: !1, abortEarly: !0 } : { async: !1, abortEarly: !0 },
    s = l._zod.bag.fallbackRun;
  let f;
  if (
    (s ? ((o[e4] = !0), (f = s({ value: a, issues: [] }, o))) : (f = l._zod.run({ value: a, issues: [] }, o)),
    f instanceof Promise)
  )
    throw new ha();
  return f.issues.length === 0;
}
const l4 = async (l, a, u) => {
    const o = u ? { ...u, async: !0, abortEarly: !0 } : { async: !0, abortEarly: !0 };
    let s = l._zod.run({ value: a, issues: [] }, o);
    return (s instanceof Promise && (s = await s), s.issues.length === 0);
  },
  a4 = (l) => {
    const a = ud(l),
      u = (o, s, f, d) => {
        const m = f ? { ...f, direction: "backward" } : { direction: "backward" };
        return a(o, s, m, Oc(u, d));
      };
    return u;
  },
  i4 = (l) => {
    const a = ud(l),
      u = (o, s, f, d) => a(o, s, f, Oc(u, d));
    return u;
  },
  u4 = (l) => {
    const a = od(l),
      u = async (o, s, f, d) => {
        const m = f ? { ...f, direction: "backward" } : { direction: "backward" };
        return await a(o, s, m, Oc(u, d));
      };
    return u;
  },
  o4 = (l) => {
    const a = od(l),
      u = async (o, s, f, d) => await a(o, s, f, Oc(u, d));
    return u;
  },
  c4 = (l) => (a, u, o) => {
    const s = o ? { ...o, direction: "backward" } : { direction: "backward" };
    return cd(l)(a, u, s);
  },
  r4 = (l) => (a, u, o) => cd(l)(a, u, o),
  s4 = (l) => async (a, u, o) => {
    const s = o ? { ...o, direction: "backward" } : { direction: "backward" };
    return rd(l)(a, u, s);
  },
  f4 = (l) => async (a, u, o) => rd(l)(a, u, o),
  d4 = /^[cC][0-9a-z]{6,}$/,
  h4 = /^[0-9a-z]+$/,
  m4 = /^[0-7][0-9A-HJKMNP-TV-Za-hjkmnp-tv-z]{25}$/,
  y4 = /^[0-9a-vA-V]{20}$/,
  g4 = /^[A-Za-z0-9]{27}$/,
  p4 = /^[a-zA-Z0-9_-]{21}$/;
function v4(l) {
  return new RegExp(`^[a-zA-Z0-9_-]{${l}}$`);
}
const b4 = /^P(?:(\d+W)|(?!.*W)(?=\d|T\d)(\d+Y)?(\d+M)?(\d+D)?(T(?=\d)(\d+H)?(\d+M)?(\d+([.,]\d+)?S)?)?)$/,
  _4 = /^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12})$/,
  _g = (l) =>
    l
      ? new RegExp(
          `^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-${l}[0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12})$`,
        )
      : /^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$/,
  S4 =
    /^(?:[A-Za-z0-9_'+\-]+\.)*[A-Za-z0-9_'+\-]*[A-Za-z0-9_+-]@(?:[A-Za-z0-9][A-Za-z0-9\-]*\.)+[A-Za-z]{2,}$/,
  z4 =
    "^(?=[\\s\\S]*[\\p{Extended_Pictographic}\\p{Regional_Indicator}\\u20E3])[\\p{Extended_Pictographic}\\p{Emoji_Component}]+$";
function T4() {
  return new RegExp(z4, "u");
}
const x4 =
    /^(?:(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\.){3}(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])$/,
  E4 =
    /^(([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,7}:|([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2}|([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3}|([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4}|([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5}|[0-9a-fA-F]{1,4}:((:[0-9a-fA-F]{1,4}){1,6})|:((:[0-9a-fA-F]{1,4}){1,7}|:))$/,
  O4 =
    /^((25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\.){3}(25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\/([0-9]|[1-2][0-9]|3[0-2])$/,
  w4 =
    /^(([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,7}:|([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2}|([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3}|([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4}|([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5}|[0-9a-fA-F]{1,4}:((:[0-9a-fA-F]{1,4}){1,6})|:((:[0-9a-fA-F]{1,4}){1,7}|:))\/(12[0-8]|1[01][0-9]|[1-9]?[0-9])$/,
  N4 = /^$|^(?:[0-9a-zA-Z+/]{4})*(?:(?:[0-9a-zA-Z+/]{2}==)|(?:[0-9a-zA-Z+/]{3}=))?$/,
  j4 = /^(?:[A-Za-z0-9_-]{4})*(?:[A-Za-z0-9_-]{2,3})?$/,
  A4 = /^https?$/,
  M4 = /^\+[1-9]\d{6,14}$/,
  zp =
    "(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))";
function C4(l) {
  return new RegExp(`^${l}$`);
}
const D4 = C4(zp);
function kf(l) {
  const a = "(?:[01]\\d|2[0-3]):[0-5]\\d";
  return typeof l.precision == "number"
    ? l.precision === -1
      ? `${a}`
      : l.precision === 0
        ? `${a}:[0-5]\\d`
        : `${a}:[0-5]\\d\\.\\d{${l.precision}}`
    : l.seconds
      ? `${a}:[0-5]\\d(?:\\.\\d+)?`
      : `${a}(?::[0-5]\\d(?:\\.\\d+)?)?`;
}
function k4(l) {
  return new RegExp(`^${kf(l)}$`);
}
function R4(l) {
  const a = ["Z"];
  l.offset && a.push("([+-](?:[01]\\d|2[0-3]):[0-5]\\d)");
  const u = `${kf({ precision: l.precision, seconds: !0 })}(?:${a.join("|")})`,
    o = l.local ? `${u}|${kf({ precision: l.precision })}` : u;
  return new RegExp(`^${zp}T(?:${o})$`);
}
const U4 = /^[\s\S]{0,}$/,
  Z4 = /^-?\d+(?:\.\d+)?$/,
  H4 = /^(?:true|false)$/i,
  $4 = /^[^A-Z]*$/,
  B4 = /^[^a-z]*$/,
  $t = Z("$ZodCheck", (l, a) => {
    var u;
    (l._zod ?? (l._zod = {}), (l._zod.def = a), (u = l._zod).onattach ?? (u.onattach = []));
  }),
  sd = (l) => {
    const a = l.value;
    return !vz(a) && a.length !== void 0;
  },
  bc = { number: "number", bigint: "bigint", object: "date" },
  Tp = Z("$ZodCheckLessThan", (l, a) => {
    $t.init(l, a);
    const u = bc[typeof a.value];
    l._zod.check = (o) => {
      (a.inclusive ? o.value <= a.value : o.value < a.value) ||
        o.issues.push({
          origin: bc[typeof o.value] ?? u,
          code: "too_big",
          maximum: typeof a.value == "object" ? a.value.getTime() : a.value,
          input: o.value,
          inclusive: a.inclusive,
          inst: l,
          continue: !a.abort,
        });
    };
  }),
  xp = Z("$ZodCheckGreaterThan", (l, a) => {
    $t.init(l, a);
    const u = bc[typeof a.value];
    l._zod.check = (o) => {
      (a.inclusive ? o.value >= a.value : o.value > a.value) ||
        o.issues.push({
          origin: bc[typeof o.value] ?? u,
          code: "too_small",
          minimum: typeof a.value == "object" ? a.value.getTime() : a.value,
          input: o.value,
          inclusive: a.inclusive,
          inst: l,
          continue: !a.abort,
        });
    };
  }),
  L4 = Z("$ZodCheckMultipleOf", (l, a) => {
    ($t.init(l, a),
      (l._zod.check = (u) => {
        if (typeof u.value != typeof a.value)
          throw new Error("Cannot mix number and bigint in multiple_of check.");
        (typeof u.value == "bigint"
          ? a.value !== BigInt(0) && u.value % a.value === BigInt(0)
          : bz(u.value, a.value) === 0) ||
          u.issues.push({
            origin: typeof u.value,
            code: "not_multiple_of",
            divisor: a.value,
            input: u.value,
            inst: l,
            continue: !a.abort,
          });
      }));
  }),
  Y4 = Z("$ZodCheckNumberFormat", (l, a) => {
    ($t.init(l, a), (a.format = a.format || "float64"));
    const u = a.format?.includes("int"),
      o = u ? "int" : "number",
      [s, f] = yp[a.format];
    l._zod.check = (d) => {
      const m = d.value;
      if (u) {
        if (!Number.isInteger(m)) {
          d.issues.push({
            expected: o,
            format: a.format,
            code: "invalid_type",
            continue: !1,
            input: m,
            inst: l,
          });
          return;
        }
        if (!Number.isSafeInteger(m)) {
          m > 0
            ? d.issues.push({
                input: m,
                code: "too_big",
                maximum: Number.MAX_SAFE_INTEGER,
                note: "Integers must be within the safe integer range.",
                inst: l,
                origin: o,
                inclusive: !0,
                continue: !a.abort,
              })
            : d.issues.push({
                input: m,
                code: "too_small",
                minimum: Number.MIN_SAFE_INTEGER,
                note: "Integers must be within the safe integer range.",
                inst: l,
                origin: o,
                inclusive: !0,
                continue: !a.abort,
              });
          return;
        }
      }
      (m < s &&
        d.issues.push({
          origin: "number",
          input: m,
          code: "too_small",
          minimum: s,
          inclusive: !0,
          inst: l,
          continue: !a.abort,
        }),
        m > f &&
          d.issues.push({
            origin: "number",
            input: m,
            code: "too_big",
            maximum: f,
            inclusive: !0,
            inst: l,
            continue: !a.abort,
          }));
    };
  }),
  q4 = Z("$ZodCheckMaxLength", (l, a) => {
    var u;
    ($t.init(l, a),
      (u = l._zod.def).when ?? (u.when = sd),
      (l._zod.check = (o) => {
        const s = o.value,
          f = s.length;
        if ((typeof s == "string" && f > a.maximum ? ad(s) : f) <= a.maximum) return;
        const m = id(s);
        o.issues.push({
          origin: m,
          code: "too_big",
          maximum: a.maximum,
          inclusive: !0,
          input: s,
          inst: l,
          continue: !a.abort,
        });
      }));
  }),
  G4 = Z("$ZodCheckMinLength", (l, a) => {
    var u;
    ($t.init(l, a),
      (u = l._zod.def).when ?? (u.when = sd),
      (l._zod.check = (o) => {
        const s = o.value,
          f = s.length;
        if ((typeof s == "string" && f >= a.minimum && f < a.minimum * 2 ? ad(s) : f) >= a.minimum) return;
        const m = id(s);
        o.issues.push({
          origin: m,
          code: "too_small",
          minimum: a.minimum,
          inclusive: !0,
          input: s,
          inst: l,
          continue: !a.abort,
        });
      }));
  }),
  V4 = Z("$ZodCheckLengthEquals", (l, a) => {
    var u;
    ($t.init(l, a),
      (u = l._zod.def).when ?? (u.when = sd),
      (l._zod.check = (o) => {
        const s = o.value,
          f = s.length,
          d = typeof s == "string" && f >= a.length && f <= a.length * 2 ? ad(s) : f;
        if (d === a.length) return;
        const m = id(s),
          y = d > a.length;
        o.issues.push({
          origin: m,
          ...(y ? { code: "too_big", maximum: a.length } : { code: "too_small", minimum: a.length }),
          inclusive: !0,
          exact: !0,
          input: o.value,
          inst: l,
          continue: !a.abort,
        });
      }));
  }),
  wc = Z("$ZodCheckStringFormat", (l, a) => {
    var u, o;
    ($t.init(l, a),
      a.pattern
        ? ((u = l._zod).check ??
          (u.check = (s) => {
            ((a.pattern.lastIndex = 0),
              !a.pattern.test(s.value) &&
                s.issues.push({
                  origin: "string",
                  code: "invalid_format",
                  format: a.format,
                  input: s.value,
                  ...(a.pattern ? { pattern: a.pattern.toString() } : {}),
                  inst: l,
                  continue: !a.abort,
                }));
          }))
        : ((o = l._zod).check ?? (o.check = () => {})));
  }),
  X4 = Z("$ZodCheckRegex", (l, a) => {
    (wc.init(l, a),
      (l._zod.check = (u) => {
        ((a.pattern.lastIndex = 0),
          !a.pattern.test(u.value) &&
            u.issues.push({
              origin: "string",
              code: "invalid_format",
              format: "regex",
              input: u.value,
              pattern: a.pattern.toString(),
              inst: l,
              continue: !a.abort,
            }));
      }));
  }),
  Q4 = Z("$ZodCheckLowerCase", (l, a) => {
    (a.pattern ?? (a.pattern = $4), wc.init(l, a));
  }),
  K4 = Z("$ZodCheckUpperCase", (l, a) => {
    (a.pattern ?? (a.pattern = B4), wc.init(l, a));
  }),
  J4 = Z("$ZodCheckIncludes", (l, a) => {
    $t.init(l, a);
    const u = hi(a.includes),
      o = new RegExp(typeof a.position == "number" ? `^.{${a.position},}${u}` : u);
    ((a.pattern = o),
      (l._zod.check = (s) => {
        s.value.includes(a.includes, a.position) ||
          s.issues.push({
            origin: "string",
            code: "invalid_format",
            format: "includes",
            includes: a.includes,
            input: s.value,
            inst: l,
            continue: !a.abort,
          });
      }));
  }),
  F4 = Z("$ZodCheckStartsWith", (l, a) => {
    $t.init(l, a);
    const u = new RegExp(`^${hi(a.prefix)}.*`);
    (a.pattern ?? (a.pattern = u),
      (l._zod.check = (o) => {
        o.value.startsWith(a.prefix) ||
          o.issues.push({
            origin: "string",
            code: "invalid_format",
            format: "starts_with",
            prefix: a.prefix,
            input: o.value,
            inst: l,
            continue: !a.abort,
          });
      }));
  }),
  I4 = Z("$ZodCheckEndsWith", (l, a) => {
    $t.init(l, a);
    const u = new RegExp(`.*${hi(a.suffix)}$`);
    (a.pattern ?? (a.pattern = u),
      (l._zod.check = (o) => {
        o.value.endsWith(a.suffix) ||
          o.issues.push({
            origin: "string",
            code: "invalid_format",
            format: "ends_with",
            suffix: a.suffix,
            input: o.value,
            inst: l,
            continue: !a.abort,
          });
      }));
  }),
  W4 = Z("$ZodCheckOverwrite", (l, a) => {
    ($t.init(l, a),
      (l._zod.check = (u) => {
        u.value = a.tx(u.value);
      }));
  });
class P4 {
  constructor(a = [], u = {}) {
    ((this.content = []), (this.indent = 0), (this.args = a), (this.closed = u));
  }
  indented(a) {
    this.indent += 1;
    try {
      a(this);
    } finally {
      this.indent -= 1;
    }
  }
  write(a) {
    if (typeof a == "function") {
      (a(this, { execution: "sync" }), a(this, { execution: "async" }));
      return;
    }
    const o = a
        .split(
          `
`,
        )
        .filter((d) => d),
      s = Math.min(...o.map((d) => d.length - d.trimStart().length)),
      f = o.map((d) => d.slice(s)).map((d) => " ".repeat(this.indent * 2) + d);
    for (const d of f) this.content.push(d);
  }
  compile() {
    const a = Function,
      u = this?.content ?? [""];
    return new a(
      ...Object.keys(this.closed),
      `return function (${this.args.join(", ")}) {
${u.join(`
`)}
};`,
    )(...Object.values(this.closed));
  }
}
const eT = { major: 4, minor: 6, patch: 7 },
  Ke = Z(
    "$ZodType",
    (l, a) => {
      var u;
      (l ?? (l = {}), (l._zod.def = a), (l._zod.bag = l._zod.bag || {}), (l._zod.version = eT));
      const o = l._zod.def.checks,
        s = l._zod.traits.has("$ZodCheck") ? [l, ...(o ?? [])] : o?.length ? [...o] : [];
      for (const f of s) for (const d of f._zod.onattach) d(l);
      if (s.length === 0)
        ((u = l._zod).deferred ?? (u.deferred = []),
          l._zod.deferred?.push(() => {
            l._zod.run = l._zod.parse;
          }));
      else {
        const f = (m, y, v) => {
            if (m.memo) return m;
            let S = Fn(m),
              b;
            for (const x of y) {
              if (x._zod.def.when) {
                if (kz(m) || !x._zod.def.when(m)) continue;
              } else if (S) continue;
              const N = m.issues.length,
                H = x._zod.check(m);
              if (H instanceof Promise && v?.async === !1) throw new ha();
              if (b || H instanceof Promise)
                b = (b ?? Promise.resolve()).then(async () => {
                  (await H, m.issues.length !== N && (Df(m.issues, N, l), S || (S = Fn(m, N))));
                });
              else {
                if (m.issues.length === N) continue;
                (Df(m.issues, N, l), S || (S = Fn(m, N)));
              }
            }
            return b ? b.then(() => m) : m;
          },
          d = (m, y, v) => {
            if (Fn(m)) return ((m.aborted = !0), m);
            const S = f(y, s, v);
            if (S instanceof Promise) {
              if (v.async === !1) throw new ha();
              return S.then((b) => l._zod.parse(b, v));
            }
            return l._zod.parse(S, v);
          };
        l._zod.run = (m, y) => {
          if (y.skipChecks) return l._zod.parse(m, y);
          if (y.direction === "backward") {
            const S = l._zod.parse({ value: m.value, issues: [] }, { ...y, skipChecks: !0 });
            return S instanceof Promise ? S.then((b) => d(b, m, y)) : d(S, m, y);
          }
          const v = l._zod.parse(m, y);
          if (v instanceof Promise) {
            if (y.async === !1) throw new ha();
            return v.then((S) => f(S, s, y));
          }
          return f(v, s, y);
        };
      }
    },
    {
      get "~standard"() {
        return vp(this, "~standard", Op(this));
      },
      set "~standard"(l) {
        Zl(this, "~standard", l);
      },
    },
  ),
  Ep = (l, a) => (l.issues.length ? { issues: l.issues.map((u) => pi(u, a, Bl())) } : { value: l.value });
async function tT(l, a) {
  const u = { async: !0 };
  return Ep(await l._zod.run({ value: a, issues: [] }, u), u);
}
function Op(l) {
  return {
    validate: (a) => {
      const u = { async: !1 };
      try {
        const o = l._zod.run({ value: a, issues: [] }, u);
        if (!(o instanceof Promise)) return Ep(o, u);
      } catch {}
      return tT(l, a);
    },
    vendor: "zod",
    version: 1,
  };
}
const fd = Z("$ZodString", (l, a) => {
    (Ke.init(l, a),
      (l._zod.pattern = a.pattern ?? U4),
      (l._zod.parse = (u, o) => {
        if (a.coerce)
          try {
            u.value = String(u.value);
          } catch {}
        return (
          typeof u.value == "string" ||
            u.issues.push({ expected: "string", code: "invalid_type", input: u.value, inst: l }),
          u
        );
      }));
  }),
  Xe = Z("$ZodStringFormat", (l, a) => {
    (wc.init(l, a), fd.init(l, a));
  }),
  nT = Z("$ZodGUID", (l, a) => {
    (a.pattern ?? (a.pattern = _4), Xe.init(l, a));
  }),
  lT = Z("$ZodUUID", (l, a) => {
    if (a.version) {
      const o = { v1: 1, v2: 2, v3: 3, v4: 4, v5: 5, v6: 6, v7: 7, v8: 8 }[a.version];
      if (o === void 0) throw new Error(`Invalid UUID version: "${a.version}"`);
      a.pattern ?? (a.pattern = _g(o));
    } else a.pattern ?? (a.pattern = _g());
    Xe.init(l, a);
  }),
  aT = Z("$ZodEmail", (l, a) => {
    (a.pattern ?? (a.pattern = S4), Xe.init(l, a));
  }),
  wp = 1,
  _c = 2;
function Np(l) {
  try {
    return typeof URL < "u" && typeof URL.canParse == "function" ? URL.canParse(l) : (new URL(l), !0);
  } catch {
    return !1;
  }
}
function iT(l, a) {
  return !("normalize" in a) && !("hostname" in a) && !("protocol" in a) ? Np(l) || _c : uT(l, a);
}
function uT(l, a) {
  if (!a.normalize && a.protocol?.source === A4.source && !/^https?:\/\//i.test(l)) return wp;
  try {
    if (typeof URL < "u") {
      const u = URL;
      if (typeof u.parse == "function") return u.parse(l) ?? _c;
    }
    return new URL(l);
  } catch {
    return _c;
  }
}
const oT = /[\t\n\r]/g;
function Sg(l) {
  return l.replace(oT, "");
}
function cT(l, a) {
  return ((a.lastIndex = 0), a.test(l.hostname));
}
function rT(l, a) {
  return ((a.lastIndex = 0), a.test(l.protocol.endsWith(":") ? l.protocol.slice(0, -1) : l.protocol));
}
const sT = Z("$ZodURL", (l, a) => {
    (Xe.init(l, a),
      (l._zod.check = (u) => {
        try {
          const o = u.value.trim(),
            s = iT(o, a);
          if (s === wp) {
            u.issues.push({
              code: "invalid_format",
              format: "url",
              note: "Invalid URL format",
              input: u.value,
              inst: l,
              continue: !a.abort,
            });
            return;
          }
          if (s === _c) {
            u.issues.push({
              code: "invalid_format",
              format: "url",
              input: u.value,
              inst: l,
              continue: !a.abort,
            });
            return;
          }
          if (s === !0) {
            u.value = Sg(o);
            return;
          }
          (a.hostname &&
            !cT(s, a.hostname) &&
            u.issues.push({
              code: "invalid_format",
              format: "url",
              note: "Invalid hostname",
              pattern: a.hostname.source,
              input: u.value,
              inst: l,
              continue: !a.abort,
            }),
            a.protocol &&
              !rT(s, a.protocol) &&
              u.issues.push({
                code: "invalid_format",
                format: "url",
                note: "Invalid protocol",
                pattern: a.protocol.source,
                input: u.value,
                inst: l,
                continue: !a.abort,
              }),
            (u.value = a.normalize ? s.href : Sg(o)));
          return;
        } catch {
          u.issues.push({
            code: "invalid_format",
            format: "url",
            input: u.value,
            inst: l,
            continue: !a.abort,
          });
        }
      }));
  }),
  fT = Z("$ZodEmoji", (l, a) => {
    (a.pattern ?? (a.pattern = T4()), Xe.init(l, a));
  }),
  dT = Z("$ZodNanoID", (l, a) => {
    if (a.length !== void 0 && (!Number.isInteger(a.length) || a.length < 1))
      throw new Error(`Invalid nanoid length: ${a.length}`);
    (a.pattern ?? (a.pattern = a.length === void 0 ? p4 : v4(a.length)), Xe.init(l, a));
  }),
  hT = Z("$ZodCUID", (l, a) => {
    (a.pattern ?? (a.pattern = d4), Xe.init(l, a));
  }),
  mT = Z("$ZodCUID2", (l, a) => {
    (a.pattern ?? (a.pattern = h4), Xe.init(l, a));
  }),
  yT = Z("$ZodULID", (l, a) => {
    (a.pattern ?? (a.pattern = m4), Xe.init(l, a));
  }),
  gT = Z("$ZodXID", (l, a) => {
    (a.pattern ?? (a.pattern = y4), Xe.init(l, a));
  }),
  pT = Z("$ZodKSUID", (l, a) => {
    (a.pattern ?? (a.pattern = g4), Xe.init(l, a));
  }),
  vT = Z("$ZodISODateTime", (l, a) => {
    (a.pattern ?? (a.pattern = R4(a)), Xe.init(l, a));
  }),
  bT = Z("$ZodISODate", (l, a) => {
    (a.pattern ?? (a.pattern = D4), Xe.init(l, a));
  }),
  _T = Z("$ZodISOTime", (l, a) => {
    (a.pattern ?? (a.pattern = k4(a)), Xe.init(l, a));
  }),
  ST = Z("$ZodISODuration", (l, a) => {
    (a.pattern ?? (a.pattern = b4), Xe.init(l, a));
  }),
  zT = Z("$ZodIPv4", (l, a) => {
    (a.pattern ?? (a.pattern = x4), Xe.init(l, a));
  }),
  TT = /^[0-9a-fA-F:.]+$/;
function jp(l) {
  return TT.test(l) ? Np(`http://[${l}]`) : !1;
}
const xT = Z("$ZodIPv6", (l, a) => {
    (a.pattern ?? (a.pattern = E4),
      Xe.init(l, a),
      (l._zod.check = (u) => {
        jp(u.value) ||
          u.issues.push({
            code: "invalid_format",
            format: "ipv6",
            input: u.value,
            inst: l,
            continue: !a.abort,
          });
      }));
  }),
  ET = Z("$ZodCIDRv4", (l, a) => {
    (a.pattern ?? (a.pattern = O4), Xe.init(l, a));
  });
function OT(l) {
  const a = l.split("/");
  if (a.length !== 2) return !1;
  const [u, o] = a;
  if (!o) return !1;
  const s = Number(o);
  return `${s}` !== o || s < 0 || s > 128 ? !1 : jp(u);
}
const wT = Z("$ZodCIDRv6", (l, a) => {
  (a.pattern ?? (a.pattern = w4),
    Xe.init(l, a),
    (l._zod.check = (u) => {
      OT(u.value) ||
        u.issues.push({
          code: "invalid_format",
          format: "cidrv6",
          input: u.value,
          inst: l,
          continue: !a.abort,
        });
    }));
});
function Ap(l) {
  if (l === "") return !0;
  if (/\s/.test(l) || l.length % 4 !== 0) return !1;
  try {
    return (atob(l), !0);
  } catch {
    return !1;
  }
}
const Mp = /^[0-9a-zA-Z+/]*={0,2}$/,
  NT = Z("$ZodBase64", (l, a) => {
    (a.pattern ?? (a.pattern = Mp),
      Xe.init(l, a),
      (l._zod.check = (u) => {
        Ap(u.value) ||
          u.issues.push({
            code: "invalid_format",
            format: "base64",
            input: u.value,
            inst: l,
            continue: !a.abort,
          });
      }));
  }),
  dd = /^[A-Za-z0-9_-]*$/;
function jT(l) {
  if (!dd.test(l)) return !1;
  const a = l.replace(/[-_]/g, (o) => (o === "-" ? "+" : "/")),
    u = a.padEnd(Math.ceil(a.length / 4) * 4, "=");
  return Ap(u);
}
const AT = Z("$ZodBase64URL", (l, a) => {
    (a.pattern ?? (a.pattern = dd),
      Xe.init(l, a),
      (l._zod.check = (u) => {
        jT(u.value) ||
          u.issues.push({
            code: "invalid_format",
            format: "base64url",
            input: u.value,
            inst: l,
            continue: !a.abort,
          });
      }));
  }),
  MT = Z("$ZodE164", (l, a) => {
    (a.pattern ?? (a.pattern = M4), Xe.init(l, a));
  });
function CT(l, a = null) {
  try {
    const u = l.split(".");
    if (u.length !== 3) return !1;
    const [o] = u;
    if (!o) return !1;
    const s = JSON.parse(atob(o));
    return !(("typ" in s && s?.typ !== "JWT") || !s.alg || (a && (!("alg" in s) || s.alg !== a)));
  } catch {
    return !1;
  }
}
const DT = Z("$ZodJWT", (l, a) => {
    (Xe.init(l, a),
      (l._zod.check = (u) => {
        CT(u.value, a.alg) ||
          u.issues.push({
            code: "invalid_format",
            format: "jwt",
            input: u.value,
            inst: l,
            continue: !a.abort,
          });
      }));
  }),
  Cp = Z("$ZodNumber", (l, a) => {
    (Ke.init(l, a),
      (l._zod.pattern = Z4),
      (l._zod.parse = (u, o) => {
        if (a.coerce)
          try {
            u.value = Number(u.value);
          } catch {}
        const s = u.value;
        if (typeof s == "number" && !Number.isNaN(s) && Number.isFinite(s)) return u;
        const f =
          typeof s == "number" ? (Number.isNaN(s) ? "NaN" : Number.isFinite(s) ? void 0 : String(s)) : void 0;
        return (
          u.issues.push({
            expected: "number",
            code: "invalid_type",
            input: s,
            inst: l,
            ...(f ? { received: f } : {}),
          }),
          u
        );
      }));
  }),
  kT = Z("$ZodNumberFormat", (l, a) => {
    (Y4.init(l, a), Cp.init(l, a));
  }),
  RT = Z("$ZodBoolean", (l, a) => {
    (Ke.init(l, a),
      (l._zod.pattern = H4),
      (l._zod.parse = (u, o) => {
        if (a.coerce)
          try {
            u.value = !!u.value;
          } catch {}
        const s = u.value;
        return (
          typeof s == "boolean" ||
            u.issues.push({ expected: "boolean", code: "invalid_type", input: s, inst: l }),
          u
        );
      }));
  }),
  UT = Z("$ZodUnknown", (l, a) => {
    (Ke.init(l, a), (l._zod.parse = (u) => u));
  }),
  ZT = Z("$ZodNever", (l, a) => {
    (Ke.init(l, a),
      (l._zod.parse = (u, o) => (
        u.issues.push({ expected: "never", code: "invalid_type", input: u.value, inst: l }),
        u
      )));
  });
function HT(l, a) {
  const u = gg(l._zod.def.checks);
  if (!u.length) return;
  const o = Math.min(...u.map((f) => f[0])),
    s = l._zod.parse;
  l._zod.parse = (f, d) => {
    const m = a(f.value);
    if (m > o && !d?.skipChecks && d?.direction !== "backward") {
      for (const [y, v] of gg(l._zod.def.checks))
        if (m > y && v._zod.def.when(f)) {
          const S = f.issues.length;
          return (v._zod.check(f), (f.issues[S].continue = !1), Df(f.issues, S, l), f);
        }
    }
    return s(f, d);
  };
}
const $T = (l) => (Array.isArray(l) ? l.length : -1);
function zg(l, a, u) {
  (l.issues.length && a.issues.push(...pp(u, l.issues)), (a.value[u] = l.value));
}
const BT = Z("$ZodArray", (l, a) => {
  Ke.init(l, a);
  const u = Cn.memoizer;
  (u?.attach(l),
    (l._zod.parse = (o, s) => {
      const f = o.value;
      if (!Array.isArray(f))
        return (o.issues.push({ expected: "array", code: "invalid_type", input: f, inst: l }), o);
      o.value = u ? u.alloc(l, o, Array(f.length), s) : Array(f.length);
      const d = [],
        m = s?.abortEarly;
      for (let y = 0; y < f.length; y++) {
        const v = f[y],
          S = a.element._zod.run({ value: v, issues: [] }, s);
        if (S instanceof Promise) d.push(S.then((b) => zg(b, o, y)));
        else if ((zg(S, o, y), m && S.issues.length !== 0 && Fn(S))) break;
      }
      return d.length ? Promise.all(d).then(() => o) : o;
    }),
    HT(l, $T));
});
function Sc(l, a, u, o, s, f) {
  const d = u in o,
    m = f === "optional";
  if (!(!d && m && s === "optional")) {
    if (l.issues.length) {
      if (s !== void 0 && m && !d) return;
      a.issues.push(...pp(u, l.issues));
    }
    if (!d && s === void 0) {
      l.issues.length ||
        a.issues.push({ code: "invalid_type", expected: "nonoptional", input: void 0, path: [u] });
      return;
    }
    l.value === void 0 ? (d || (s === "defaulted" && !m)) && (a.value[u] = void 0) : (a.value[u] = l.value);
  }
}
const LT = [];
function Dp(l) {
  const a = Object.keys(l.shape),
    u = Object.getOwnPropertySymbols(l.shape),
    o = u.length ? u : LT,
    s = o.length ? [...a, ...o] : a;
  for (const d of s)
    if (!l.shape?.[d]?._zod?.traits?.has("$ZodType"))
      throw new Error(`Invalid element at key "${String(d)}": expected a Zod schema`);
  const f = Oz(l.shape);
  return { ...l, allKeys: s, symbolKeys: o, keySet: new Set(a), numKeys: a.length, optionalKeys: new Set(f) };
}
function kp(l, a, u, o, s, f, d) {
  const m = [],
    y = s.keySet,
    v = s.catchall._zod,
    S = v.def.type,
    b = v.optin,
    x = v.optout;
  let N = 0;
  for (const H in a) {
    if (d && u.issues.length !== N) {
      if (Fn(u, N)) break;
      N = u.issues.length;
    }
    if (y.has(H)) continue;
    if (H === "__proto__") {
      S === "never" && m.push(H);
      continue;
    }
    if (S === "never") {
      m.push(H);
      continue;
    }
    const L = v.run({ value: a[H], issues: [] }, o);
    L instanceof Promise ? l.push(L.then((B) => Sc(B, u, H, a, b, x))) : Sc(L, u, H, a, b, x);
  }
  return (
    m.length && u.issues.push({ code: "unrecognized_keys", keys: m, input: a, inst: f, continue: !0 }),
    l.length ? Promise.all(l).then(() => u) : u
  );
}
const YT = Z("$ZodObject", (l, a) => {
    Ke.init(l, a);
    const u = Object.getOwnPropertyDescriptor(a, "shape"),
      o = u?.get ? u.get.raw : (a.shape ?? {});
    if (o) {
      const v = () => {
        const S = { ...o };
        return (Object.defineProperty(a, "shape", { value: S }), (v.raw = S), S);
      };
      ((v.raw = o), Object.defineProperty(a, "shape", { get: v }));
    }
    const s = nd(() => Dp(a));
    Oe(l, "propValues", (v) => {
      const S = v.def.shape,
        b = {};
      for (const x in S) {
        const N = S[x]._zod;
        if (N.values) {
          Object.prototype.hasOwnProperty.call(b, x) || ga(b, x, new Set());
          for (const H of N.values) b[x].add(H);
          N.optin !== void 0 && b[x].add(void 0);
        }
      }
      return b;
    });
    const f = vc,
      d = a.catchall;
    let m;
    const y = Cn.memoizer;
    (y?.attach(l),
      (l._zod.parse = (v, S) => {
        m ?? (m = s.value);
        const b = v.value;
        if (!f(b)) return (v.issues.push({ expected: "object", code: "invalid_type", input: b, inst: l }), v);
        v.value = y ? y.alloc(l, v, {}, S) : {};
        const x = [],
          N = m.shape,
          H = S?.abortEarly;
        let L = v.issues.length;
        for (const B of m.allKeys) {
          if (H && v.issues.length !== L) {
            if (Fn(v, L)) break;
            L = v.issues.length;
          }
          if (B === "__proto__") continue;
          const ie = N[B],
            G = ie._zod.optin,
            P = ie._zod.optout,
            je = ie._zod.run({ value: b[B], issues: [] }, S);
          je instanceof Promise ? x.push(je.then((he) => Sc(he, v, B, b, G, P))) : Sc(je, v, B, b, G, P);
        }
        return d ? kp(x, b, v, S, s.value, l, H === !0) : x.length ? Promise.all(x).then(() => v) : v;
      }));
  }),
  qT = Z("$ZodObjectJIT", (l, a) => {
    YT.init(l, a);
    const u = l._zod.parse,
      o = nd(() => Dp(a)),
      s = Cn.memoizer,
      f = (N) => {
        const H = o.value,
          L = H.symbolKeys,
          B = new P4(["payload", "ctx"], { shape: N, inst: l, memo: s, syms: L }),
          ie = (he) => `shape[${he}]._zod.run({ value: input[${he}], issues: [] }, ctx)`,
          G = (he, fe) => `
          let ${he}_ab = false;
          for (let i = 0; i < ${he}.issues.length; i++) {
            const iss = ${he}.issues[i];
            iss.path = iss.path ? [${fe}, ...iss.path] : [${fe}];
            payload.issues.push(iss);
            if (iss.continue !== true) ${he}_ab = true;
          }
          if (${he}_ab && ctx && ctx.abortEarly) {
            payload.value = newResult;
            return payload;
          }`;
        B.write("const input = payload.value;");
        const P = Object.create(null);
        let je = 0;
        for (const he of H.allKeys) P[he] = `key_${je++}`;
        B.write(s ? "const newResult = memo.alloc(inst, payload, {}, ctx);" : "const newResult = {};");
        for (const he of H.allKeys) {
          if (he === "__proto__") continue;
          const fe = P[he],
            ae = typeof he == "symbol" ? `syms[${L.indexOf(he)}]` : zz(he),
            $ = `${ae} in input`,
            te = N[he],
            Ie = te?._zod?.optin,
            Se = Ie !== void 0,
            $e = te?._zod?.optout === "optional";
          if ((B.write(`const ${fe} = ${ie(ae)};`), Se && $e)) {
            const Ct = Ie === "optional" ? `${fe}_present` : `${fe}.value !== undefined || ${fe}_present`;
            B.write(`
        const ${fe}_present = ${$};
        if (!${fe}.issues.length || ${fe}_present) {
          if (${fe}.issues.length) {${G(fe, ae)}
          }

          if (${Ct}) {
            newResult[${ae}] = ${fe}.value;
          }
        }

      `);
          } else
            Se
              ? (B.write(`
        if (${fe}.issues.length) {${G(fe, ae)}
        }
      `),
                Ie === "defaulted"
                  ? B.write(`newResult[${ae}] = ${fe}.value;`)
                  : B.write(`
        if (${fe}.value !== undefined || ${$}) {
          newResult[${ae}] = ${fe}.value;
        }
      `))
              : B.write(`
        const ${fe}_present = ${$};
        if (${fe}.issues.length) {${G(fe, ae)}
        }
        if (!${fe}_present && !${fe}.issues.length) {
          payload.issues.push({
            code: "invalid_type",
            expected: "nonoptional",
            input: undefined,
            path: [${ae}]
          });
          if (ctx && ctx.abortEarly) {
            payload.value = newResult;
            return payload;
          }
        }

        if (${fe}_present) {
          newResult[${ae}] = ${fe}.value;
        }

      `);
        }
        return (B.write("payload.value = newResult;"), B.write("return payload;"), B.compile());
      };
    let d;
    const m = vc,
      y = !Cn.jitless,
      S = y && xz.value,
      b = a.catchall;
    let x;
    l._zod.parse = (N, H) => {
      x ?? (x = o.value);
      const L = N.value;
      return m(L)
        ? y && S && H?.async === !1 && H.jitless !== !0
          ? (d || (d = f(a.shape)), (N = d(N, H)), b ? kp([], L, N, H, x, l, H?.abortEarly === !0) : N)
          : u(N, H)
        : (N.issues.push({ expected: "object", code: "invalid_type", input: L, inst: l }), N);
    };
  });
function Tg(l, a, u, o) {
  for (const f of l) if (f.issues.length === 0) return ((a.value = f.value), a);
  const s = l.filter((f) => !Fn(f));
  return s.length === 1
    ? ((a.value = s[0].value), s[0])
    : (a.issues.push({
        code: "invalid_union",
        input: a.value,
        inst: u,
        errors: l.map((f) => f.issues.map((d) => pi(d, o, Bl()))),
      }),
      a);
}
const GT = Z("$ZodUnion", (l, a) => {
    (Ke.init(l, a),
      Oe(l, "optin", (o) =>
        o.def.options.some((s) => s._zod.optin === "defaulted")
          ? "defaulted"
          : o.def.options.some((s) => s._zod.optin !== void 0)
            ? "optional"
            : void 0,
      ),
      Oe(l, "optout", (o) => (o.def.options.some((s) => s._zod.optout === "optional") ? "optional" : void 0)),
      Oe(l, "values", (o) => {
        if (o.def.options.every((s) => s._zod.values))
          return new Set(o.def.options.flatMap((s) => Array.from(s._zod.values)));
      }),
      Oe(l, "pattern", (o) => {
        if (o.def.options.every((s) => s._zod.pattern)) {
          const s = o.def.options.map((f) => f._zod.pattern);
          return new RegExp(`^(${s.map((f) => ld(f.source)).join("|")})$`);
        }
      }));
    const u = a.options.length === 1 ? a.options[0]._zod.run : null;
    l._zod.parse = (o, s) => {
      if (u) return u(o, s);
      let f = !1;
      const d = [];
      for (const m of a.options) {
        const y = m._zod.run({ value: o.value, issues: [] }, s);
        if (y instanceof Promise) (d.push(y), (f = !0));
        else {
          if (y.issues.length === 0) return y;
          d.push(y);
        }
      }
      return f ? Promise.all(d).then((m) => Tg(m, o, l, s)) : Tg(d, o, l, s);
    };
  }),
  VT = Z("$ZodIntersection", (l, a) => {
    (Ke.init(l, a),
      (l._zod.parse = (u, o) => {
        const s = u.value,
          f = a.left._zod.run({ value: s, issues: [] }, o),
          d = a.right._zod.run({ value: s, issues: [] }, o);
        return f instanceof Promise || d instanceof Promise
          ? Promise.all([f, d]).then(([y, v]) => xg(u, y, v))
          : xg(u, f, d);
      }));
  });
function Rf(l, a) {
  if (l === a) return { valid: !0, data: l };
  if (l instanceof Date && a instanceof Date && +l == +a) return { valid: !0, data: l };
  if (Eu(l) && Eu(a)) {
    const u = Object.keys(a),
      o = Object.keys(l).filter((f) => u.indexOf(f) !== -1),
      s = { ...l, ...a };
    Object.prototype.hasOwnProperty.call(s, "__proto__") && delete s.__proto__;
    for (const f of o) {
      if (f === "__proto__") continue;
      const d = Rf(l[f], a[f]);
      if (!d.valid) return { valid: !1, mergeErrorPath: [f, ...d.mergeErrorPath] };
      s[f] = d.data;
    }
    return { valid: !0, data: s };
  }
  if (Array.isArray(l) && Array.isArray(a)) {
    if (l.length !== a.length) return { valid: !1, mergeErrorPath: [] };
    const u = [];
    for (let o = 0; o < l.length; o++) {
      const s = l[o],
        f = a[o],
        d = Rf(s, f);
      if (!d.valid) return { valid: !1, mergeErrorPath: [o, ...d.mergeErrorPath] };
      u.push(d.data);
    }
    return { valid: !0, data: u };
  }
  return { valid: !1, mergeErrorPath: [] };
}
function xg(l, a, u) {
  const o = new Map();
  let s;
  const f = new Map(),
    d = (v, S) => {
      let b;
      if (v.code === "unrecognized_keys" && !v.path?.length) (s ?? (s = v), (b = v.keys));
      else if (v.code === "invalid_key" && v.origin === "record" && v.path?.length === 1) {
        const x = String(v.path[0]);
        (f.has(x) || f.set(x, v), (b = [x]));
      } else return !1;
      for (const x of b) (o.has(x) || o.set(x, {}), (o.get(x)[S] = !0));
      return !0;
    };
  for (const v of a.issues) d(v, "l") || l.issues.push(v);
  for (const v of u.issues) d(v, "r") || l.issues.push(v);
  const m = [...o].filter(([, v]) => v.l && v.r).map(([v]) => v);
  if (m.length) {
    const v = s ? m.filter((S) => s.keys.includes(S)) : [];
    v.length && l.issues.push({ ...s, keys: v });
    for (const S of m) !v.includes(S) && f.has(S) && l.issues.push(f.get(S));
  }
  const y = Rf(a.value, u.value);
  if (!y.valid) {
    if (Fn(l)) return l;
    throw new Error(`Unmergable intersection. Error path: ${JSON.stringify(y.mergeErrorPath)}`);
  }
  return ((l.value = y.data), l);
}
const XT = Z("$ZodEnum", (l, a) => {
    Ke.init(l, a);
    const u = Mf(a.entries),
      o = new Set(u);
    ((l._zod.values = o),
      Oe(l, "pattern", (s) => {
        const f = Mf(s.def.entries).filter((d) => Ez.has(typeof d));
        return new RegExp(f.length ? `^(${f.map((d) => hi(d.toString())).join("|")})$` : "^[^\\s\\S]$");
      }),
      (l._zod.parse = (s, f) => {
        const d = s.value;
        return (o.has(d) || s.issues.push({ code: "invalid_value", values: u, input: d, inst: l }), s);
      }));
  }),
  QT = Z("$ZodLiteral", (l, a) => {
    Ke.init(l, a);
    const u = new Set(a.values);
    ((l._zod.values = u),
      Oe(l, "pattern", (o) => {
        const s = o.def.values;
        return new RegExp(
          s.length
            ? `^(${s.map((f) => (typeof f == "string" ? hi(f) : f ? hi(f.toString()) : String(f))).join("|")})$`
            : "^[^\\s\\S]$",
        );
      }),
      (l._zod.parse = (o, s) => {
        const f = o.value;
        return (u.has(f) || o.issues.push({ code: "invalid_value", values: a.values, input: f, inst: l }), o);
      }));
  }),
  KT = Z("$ZodTransform", (l, a) => {
    (Ke.init(l, a),
      (l._zod.optin = "optional"),
      Cn.memoizer?.guard(l),
      (l._zod.parse = (u, o) => {
        if (o.direction === "backward") throw new _p(l.constructor.name);
        const s = a.transform(u.value, u);
        if (o.async) return (s instanceof Promise ? s : Promise.resolve(s)).then((d) => ((u.value = d), u));
        if (s instanceof Promise) throw new ha();
        return ((u.value = s), u);
      }));
  });
function Eg(l, a) {
  return ((l.value = a.issues.length ? void 0 : a.value), l);
}
const Rp = Z("$ZodOptional", (l, a) => {
    (Ke.init(l, a),
      Oe(l, "optin", (u) => (u.def.innerType._zod.optin === "defaulted" ? "defaulted" : "optional")),
      (l._zod.optout = "optional"),
      Oe(l, "values", (u) => {
        const o = u.def.innerType._zod.values;
        return o ? new Set([...o, void 0]) : void 0;
      }),
      Oe(l, "pattern", (u) => {
        const o = u.def.innerType._zod.pattern;
        return o ? new RegExp(`^(${ld(o.source)})?$`) : void 0;
      }),
      (l._zod.parse = (u, o) => {
        if (u.value === void 0) {
          if (a.innerType._zod.optin !== "defaulted") return u;
          const s = a.innerType._zod.run({ value: u.value, issues: [] }, o);
          return s instanceof Promise ? s.then((f) => Eg(u, f)) : Eg(u, s);
        }
        return a.innerType._zod.run(u, o);
      }));
  }),
  JT = Z("$ZodExactOptional", (l, a) => {
    (Rp.init(l, a),
      Oe(l, "values", (u) => u.def.innerType._zod.values),
      Oe(l, "pattern", (u) => u.def.innerType._zod.pattern),
      (l._zod.parse = (u, o) => a.innerType._zod.run(u, o)));
  }),
  FT = Z("$ZodNullable", (l, a) => {
    (Ke.init(l, a),
      Oe(l, "optin", (u) => u.def.innerType._zod.optin),
      Oe(l, "optout", (u) => u.def.innerType._zod.optout),
      Oe(l, "pattern", (u) => {
        const o = u.def.innerType._zod.pattern;
        return o ? new RegExp(`^(${ld(o.source)}|null)$`) : void 0;
      }),
      Oe(l, "values", (u) =>
        u.def.innerType._zod.values ? new Set([...u.def.innerType._zod.values, null]) : void 0,
      ),
      (l._zod.parse = (u, o) => (u.value === null ? u : a.innerType._zod.run(u, o))));
  }),
  IT = Z("$ZodDefault", (l, a) => {
    (Ke.init(l, a),
      (l._zod.optin = "defaulted"),
      Oe(l, "values", (u) => u.def.innerType._zod.values),
      (l._zod.parse = (u, o) => {
        if (o.direction === "backward") return a.innerType._zod.run(u, o);
        if (u.value === void 0) return ((u.value = a.defaultValue), u);
        const s = a.innerType._zod.run(u, o);
        return s instanceof Promise ? s.then((f) => Og(f, a)) : Og(s, a);
      }));
  });
function Og(l, a) {
  return (l.value === void 0 && (l.value = a.defaultValue), l);
}
const WT = Z("$ZodPrefault", (l, a) => {
    (Ke.init(l, a),
      (l._zod.optin = "defaulted"),
      Oe(l, "values", (u) => u.def.innerType._zod.values),
      (l._zod.parse = (u, o) => (
        o.direction === "backward" || (u.value === void 0 && (u.value = a.defaultValue)),
        a.innerType._zod.run(u, o)
      )));
  }),
  PT = Z("$ZodNonOptional", (l, a) => {
    (Ke.init(l, a),
      Oe(l, "values", (u) => {
        const o = u.def.innerType._zod.values;
        return o ? new Set([...o].filter((s) => s !== void 0)) : void 0;
      }),
      (l._zod.parse = (u, o) => {
        const s = a.innerType._zod.run(u, o);
        return s instanceof Promise ? s.then((f) => wg(f, l)) : wg(s, l);
      }));
  });
function wg(l, a) {
  return (
    !l.issues.length &&
      l.value === void 0 &&
      l.issues.push({ code: "invalid_type", expected: "nonoptional", input: l.value, inst: a }),
    l
  );
}
function Ng(l, a, u, o) {
  return a.issues.length
    ? ((l.value = u.catchValue({
        ...a,
        value: l.value,
        error: { issues: a.issues.map((s) => pi(s, o, Bl())) },
        input: l.value,
      })),
      l)
    : ((l.value = a.value), a.memo && (l.memo = !0), l);
}
const ex = Z("$ZodCatch", (l, a) => {
    (Ke.init(l, a),
      Oe(l, "optin", (u) => (u.def.innerType._zod.optin === "defaulted" ? "defaulted" : "optional")),
      Oe(l, "optout", (u) => u.def.innerType._zod.optout),
      Oe(l, "values", (u) => u.def.innerType._zod.values),
      (l._zod.parse = (u, o) => {
        if (o.direction === "backward") return a.innerType._zod.run(u, o);
        const s = a.innerType._zod.run({ value: u.value, issues: [] }, o);
        return s instanceof Promise ? s.then((f) => Ng(u, f, a, o)) : Ng(u, s, a, o);
      }));
  }),
  tx = Z("$ZodPipe", (l, a) => {
    (Ke.init(l, a),
      Oe(l, "values", (u) => u.def.in._zod.values),
      Oe(l, "optin", (u) => u.def.in._zod.optin),
      Oe(l, "optout", (u) => u.def.out._zod.optout),
      Oe(l, "propValues", (u) => u.def.in._zod.propValues),
      (l._zod.parse = (u, o) => {
        if (o.direction === "backward") {
          const f = a.out._zod.run(u, o);
          return f instanceof Promise ? f.then((d) => oc(d, a.in, o)) : oc(f, a.in, o);
        }
        const s = a.in._zod.run(u, o);
        return s instanceof Promise ? s.then((f) => oc(f, a.out, o)) : oc(s, a.out, o);
      }));
  });
function oc(l, a, u) {
  return l.issues.some((o) => o.code !== "unrecognized_keys")
    ? ((l.aborted = !0), l)
    : a._zod.run({ value: l.value, issues: l.issues }, u);
}
const nx = Z("$ZodReadonly", (l, a) => {
  (Ke.init(l, a),
    Oe(l, "propValues", (u) => u.def.innerType._zod.propValues),
    Oe(l, "values", (u) => u.def.innerType._zod.values),
    Oe(l, "optin", (u) => u.def.innerType?._zod?.optin),
    Oe(l, "optout", (u) => u.def.innerType?._zod?.optout),
    (l._zod.parse = (u, o) => {
      if (o.direction === "backward") return a.innerType._zod.run(u, o);
      const s = a.innerType._zod.run(u, o);
      return s instanceof Promise ? s.then(jg) : jg(s);
    }));
});
function jg(l) {
  return (l.memo || (l.value = Object.freeze(l.value)), l);
}
const lx = Z("$ZodLazy", (l, a) => {
    (Ke.init(l, a),
      _z(l._zod, "innerType", () => {
        const u = a;
        return (u._cachedInner || (u._cachedInner = a.getter()), u._cachedInner);
      }),
      Oe(l, "pattern", (u) => u.innerType?._zod?.pattern),
      Oe(l, "propValues", (u) => u.innerType?._zod?.propValues),
      Oe(l, "optin", (u) => u.innerType?._zod?.optin ?? void 0),
      Oe(l, "optout", (u) => u.innerType?._zod?.optout ?? void 0),
      (l._zod.parse = (u, o) => l._zod.innerType._zod.run(u, o)));
  }),
  ax = Z("$ZodCustom", (l, a) => {
    ($t.init(l, a),
      Ke.init(l, a),
      (l._zod.parse = (u, o) => u),
      (l._zod.check = (u) => {
        const o = u.value,
          s = a.fn(o);
        if (s instanceof Promise) return s.then((f) => Ag(f, u, o, l));
        Ag(s, u, o, l);
      }));
  });
function Ag(l, a, u, o) {
  if (!l) {
    const s = {
      code: "custom",
      input: u,
      inst: o,
      path: [...(o._zod.def.path ?? [])],
      continue: !o._zod.def.abort,
    };
    (o._zod.def.params && (s.params = o._zod.def.params), a.issues.push(Ou(s)));
  }
}
class ix extends Error {
  constructor() {
    (super("Cannot parse a reference cycle that closes through a transform"), (this.name = "ZodCyclicError"));
  }
}
const Uf = "~memo",
  Mg = [];
function Up(l) {
  return l !== null && typeof l == "object";
}
function Tf(l) {
  return l.map((a) => (a.path ? { ...a, path: a.path.slice() } : { ...a }));
}
const Zp = new WeakMap(),
  _u = 0,
  dc = 1,
  Tu = 2;
function hc(l, a, u) {
  const o = Zp.get(l);
  if (o !== void 0) return o ? Tu : _u;
  if (a.has(l)) return Tu;
  a.add(l);
  let s = _u;
  const f = (S) => {
      if (s !== Tu && S?._zod) {
        const b = hc(S, a);
        b > s && (s = b);
      }
    },
    d = (S, b) => {
      let x = _u;
      for (const N of Reflect.ownKeys(S)) {
        const H = Object.getOwnPropertyDescriptor(S, N);
        if (!H.enumerable) continue;
        const L = H.get ? dc : H.value?._zod ? hc(H.value, a) : _u;
        L > x && (x = L);
      }
      return x;
    },
    m = (S) => {
      S > s && (s = S);
    },
    y = l._zod.def;
  switch (y.type) {
    case "object": {
      const S = rp(y);
      (m(S ? d(S) : dc), f(y.catchall));
      break;
    }
    case "array":
      f(y.element);
      break;
    case "tuple":
      for (const S of y.items) f(S);
      f(y.rest);
      break;
    case "record":
    case "map":
      (f(y.keyType), f(y.valueType));
      break;
    case "set":
      f(y.valueType);
      break;
    case "union":
      for (const S of y.options) f(S);
      break;
    case "intersection":
      (f(y.left), f(y.right));
      break;
    case "optional":
    case "nullable":
    case "default":
    case "prefault":
    case "catch":
    case "readonly":
    case "nonoptional":
    case "promise":
    case "success":
      f(y.innerType);
      break;
    case "pipe":
      (f(y.in), f(y.out));
      break;
    case "function":
      (f(y.input), f(y.output));
      break;
    case "lazy": {
      const S = y._cachedInner ?? void 0;
      m(S ? hc(S, a) : dc);
      break;
    }
    case "template_literal":
    case "string":
    case "number":
    case "int":
    case "boolean":
    case "bigint":
    case "symbol":
    case "undefined":
    case "null":
    case "void":
    case "never":
    case "any":
    case "unknown":
    case "date":
    case "nan":
    case "enum":
    case "literal":
    case "file":
    case "transform":
    case "custom":
      break;
    default:
      for (const S in y) {
        const b = Object.getOwnPropertyDescriptor(y, S);
        if (!b || b.get) continue;
        const x = b.value;
        if (!(!x || typeof x != "object")) {
          if (x._zod) f(x);
          else if (Array.isArray(x)) for (const N of x) f(N);
        }
      }
  }
  return (a.delete(l), ux(l, s));
}
function ux(l, a) {
  return (a !== dc && Zp.set(l, a === Tu), a);
}
function ox(l, a) {
  let u = l.buckets.get(a);
  return (u || ((u = new WeakMap()), l.buckets.set(a, u)), u);
}
let cc;
const rc = [],
  cx = {
    alloc(l, a, u) {
      const o = cc;
      if (!o) return u;
      cc = void 0;
      const s = { value: u, issues: null };
      return (o.set(a.value, s), rc.push(s), u);
    },
    guard(l) {
      var a;
      ((a = l._zod).deferred ?? (a.deferred = []),
        l._zod.deferred.push(() => {
          const u = l._zod.parse,
            o = (s, f) => {
              if (f.direction !== "backward" && sx(f, s.value)) throw new ix();
              return u(s, f);
            };
          ((l._zod.parse = o), l._zod.run === u && (l._zod.run = o));
        }));
    },
    attach(l) {
      var a;
      let u,
        o = !1,
        s,
        f;
      ((a = l._zod).deferred ?? (a.deferred = []),
        l._zod.deferred.push(() => {
          const d = l._zod.parse,
            m = (y, v) => {
              if (u === void 0) {
                const ie = hc(l, new Set());
                if (ie === _u) return ((l._zod.parse = d), l._zod.run === m && (l._zod.run = d), d(y, v));
                ie === Tu || o ? (u = !0) : (o = !0);
              }
              const S = y.value;
              if (!Up(S)) return d(y, v);
              let b = v[Uf];
              b || ((b = { buckets: new WeakMap(), backEdges: void 0 }), (v[Uf] = b));
              let x;
              s === v ? (x = f) : ((x = ox(b, l)), (s = v), (f = x));
              const N = x.get(S);
              if (N)
                return (
                  (y.value = N.value),
                  N.issues
                    ? N.issues.length && y.issues.push(...Tf(N.issues))
                    : ((y.memo = !0), b.backEdges ?? (b.backEdges = new WeakSet()), b.backEdges.add(N.value)),
                  y
                );
              cc = x;
              const H = rc.length,
                L = d(y, v);
              cc = void 0;
              const B = rc.length > H ? rc.pop() : void 0;
              return L instanceof Promise
                ? L.then((ie) => (B && (B.issues = ie.issues.length ? Tf(ie.issues) : Mg), ie))
                : (B && (B.issues = L.issues.length ? Tf(L.issues) : Mg), L);
            };
          ((l._zod.parse = m), l._zod.run === d && (l._zod.run = m));
        }));
    },
  };
function rx() {
  return cx;
}
function sx(l, a) {
  const u = l[Uf]?.backEdges;
  return u !== void 0 && Up(a) && u.has(a);
}
const fx = () => {
  const l = {
    string: { unit: "characters", verb: "to have" },
    file: { unit: "bytes", verb: "to have" },
    array: { unit: "items", verb: "to have" },
    set: { unit: "items", verb: "to have" },
    map: { unit: "entries", verb: "to have" },
  };
  function a(f) {
    return l[f] ?? null;
  }
  const u = {
      regex: "input",
      email: "email address",
      url: "URL",
      emoji: "emoji",
      uuid: "UUID",
      uuidv4: "UUIDv4",
      uuidv6: "UUIDv6",
      nanoid: "nanoid",
      guid: "GUID",
      cuid: "cuid",
      cuid2: "cuid2",
      ulid: "ULID",
      xid: "XID",
      ksuid: "KSUID",
      datetime: "ISO datetime",
      date: "ISO date",
      time: "ISO time",
      duration: "ISO duration",
      ipv4: "IPv4 address",
      ipv6: "IPv6 address",
      mac: "MAC address",
      cidrv4: "IPv4 range",
      cidrv6: "IPv6 range",
      base64: "base64-encoded string",
      base64url: "base64url-encoded string",
      json_string: "JSON string",
      e164: "E.164 number",
      currency_code: "currency code",
      credit_card: "credit card number",
      iban: "IBAN",
      jwt: "JWT",
      template_literal: "input",
    },
    o = { nan: "NaN" };
  function s(f, d) {
    return f === "number" && typeof d == "number" && !Number.isFinite(d) ? String(d) : (o[f] ?? f);
  }
  return (f) => {
    switch (f.code) {
      case "invalid_type": {
        const d = s(f.expected),
          m = Uz(f.input),
          y = s(m, f.input);
        return `Invalid input: expected ${d}, received ${y}`;
      }
      case "invalid_value":
        return f.values.length === 1
          ? `Invalid input: expected ${mp(f.values[0])}`
          : `Invalid option: expected one of ${hg(f.values, "|")}`;
      case "too_big": {
        const d = f.exact ? "exactly " : f.inclusive ? "<=" : "<",
          m = a(f.origin);
        return m
          ? `Too big: expected ${f.origin ?? "value"} to have ${d}${f.maximum.toString()} ${m.unit ?? "elements"}`
          : `Too big: expected ${f.origin ?? "value"} to be ${d}${f.maximum.toString()}`;
      }
      case "too_small": {
        const d = f.exact ? "exactly " : f.inclusive ? ">=" : ">",
          m = a(f.origin);
        return m
          ? `Too small: expected ${f.origin} to have ${d}${f.minimum.toString()} ${m.unit}`
          : `Too small: expected ${f.origin} to be ${d}${f.minimum.toString()}`;
      }
      case "invalid_format": {
        const d = f;
        return d.format === "starts_with"
          ? `Invalid string: must start with "${d.prefix}"`
          : d.format === "ends_with"
            ? `Invalid string: must end with "${d.suffix}"`
            : d.format === "includes"
              ? `Invalid string: must include "${d.includes}"`
              : d.format === "regex"
                ? `Invalid string: must match pattern ${d.pattern}`
                : `Invalid ${u[d.format] ?? f.format}`;
      }
      case "not_multiple_of":
        return `Invalid number: must be a multiple of ${f.divisor}`;
      case "unrecognized_keys":
        return `Unrecognized key${f.keys.length > 1 ? "s" : ""}: ${hg(f.keys, ", ")}`;
      case "invalid_key":
        return `Invalid key in ${f.origin}`;
      case "invalid_union":
        return f.options && Array.isArray(f.options) && f.options.length > 0
          ? `Invalid discriminator value. Expected ${f.options.map((m) => `'${m}'`).join(" | ")}`
          : f.inclusive === !1
            ? "Invalid input: more than one option matched"
            : "Invalid input";
      case "invalid_element":
        return `Invalid value in ${f.origin}`;
      default:
        return "Invalid input";
    }
  };
};
function dx() {
  return { localeError: fx() };
}
var Cg;
class hx {
  constructor() {
    ((this._map = new WeakMap()), (this._idmap = new Map()));
  }
  add(a, ...u) {
    const o = u[0];
    return (this._map.set(a, o), o && typeof o == "object" && "id" in o && this._idmap.set(o.id, a), this);
  }
  clear() {
    return ((this._map = new WeakMap()), (this._idmap = new Map()), this);
  }
  remove(a) {
    const u = this._map.get(a);
    return (u && typeof u == "object" && "id" in u && this._idmap.delete(u.id), this._map.delete(a), this);
  }
  get(a) {
    const u = a._zod.parent;
    if (u) {
      const o = { ...(this.get(u) ?? {}) };
      delete o.id;
      const s = { ...o, ...this._map.get(a) };
      return Object.keys(s).length ? s : void 0;
    }
    return this._map.get(a);
  }
  has(a) {
    return this._map.has(a);
  }
}
function mx() {
  return new hx();
}
(Cg = globalThis).__zod_globalRegistry ?? (Cg.__zod_globalRegistry = mx());
const Su = globalThis.__zod_globalRegistry;
function Hp(l) {
  return (l.checks && (l.checks = [...l.checks]), l);
}
function yx(l, a) {
  return new l(Hp({ type: "string", ...le(a) }));
}
function gx(l, a) {
  return new l({ type: "string", format: "email", check: "string_format", abort: !1, ...le(a) });
}
function px(l, a) {
  return new l({ type: "string", format: "guid", check: "string_format", abort: !1, ...le(a) });
}
function vx(l, a) {
  return new l({ type: "string", format: "uuid", check: "string_format", abort: !1, ...le(a) });
}
function bx(l, a) {
  return new l({
    type: "string",
    format: "uuid",
    check: "string_format",
    abort: !1,
    version: "v4",
    ...le(a),
  });
}
function _x(l, a) {
  return new l({
    type: "string",
    format: "uuid",
    check: "string_format",
    abort: !1,
    version: "v6",
    ...le(a),
  });
}
function Sx(l, a) {
  return new l({
    type: "string",
    format: "uuid",
    check: "string_format",
    abort: !1,
    version: "v7",
    ...le(a),
  });
}
function zx(l, a) {
  return new l({ type: "string", format: "url", check: "string_format", abort: !1, ...le(a) });
}
function Tx(l, a) {
  return new l({ type: "string", format: "emoji", check: "string_format", abort: !1, ...le(a) });
}
function xx(l, a) {
  return new l({ type: "string", format: "nanoid", check: "string_format", abort: !1, ...le(a) });
}
function Ex(l, a) {
  return new l({ type: "string", format: "cuid", check: "string_format", abort: !1, ...le(a) });
}
function Ox(l, a) {
  return new l({ type: "string", format: "cuid2", check: "string_format", abort: !1, ...le(a) });
}
function wx(l, a) {
  return new l({ type: "string", format: "ulid", check: "string_format", abort: !1, ...le(a) });
}
function Nx(l, a) {
  return new l({ type: "string", format: "xid", check: "string_format", abort: !1, ...le(a) });
}
function jx(l, a) {
  return new l({ type: "string", format: "ksuid", check: "string_format", abort: !1, ...le(a) });
}
function Ax(l, a) {
  return new l({ type: "string", format: "ipv4", check: "string_format", abort: !1, ...le(a) });
}
function Mx(l, a) {
  return new l({ type: "string", format: "ipv6", check: "string_format", abort: !1, ...le(a) });
}
function Cx(l, a) {
  return new l({ type: "string", format: "cidrv4", check: "string_format", abort: !1, ...le(a) });
}
function Dx(l, a) {
  return new l({ type: "string", format: "cidrv6", check: "string_format", abort: !1, ...le(a) });
}
function kx(l, a) {
  return new l({ type: "string", format: "base64", check: "string_format", abort: !1, ...le(a) });
}
function Rx(l, a) {
  return new l({ type: "string", format: "base64url", check: "string_format", abort: !1, ...le(a) });
}
function Ux(l, a) {
  return new l({ type: "string", format: "e164", check: "string_format", abort: !1, ...le(a) });
}
function Zx(l, a) {
  return new l({ type: "string", format: "jwt", check: "string_format", abort: !1, ...le(a) });
}
function Hx(l, a) {
  return new l({
    type: "string",
    format: "datetime",
    check: "string_format",
    offset: !1,
    local: !1,
    precision: null,
    ...le(a),
  });
}
function $x(l, a) {
  return new l({ type: "string", format: "date", check: "string_format", ...le(a) });
}
function Bx(l, a) {
  return new l({ type: "string", format: "time", check: "string_format", precision: null, ...le(a) });
}
function Lx(l, a) {
  return new l({ type: "string", format: "duration", check: "string_format", ...le(a) });
}
function Yx(l, a) {
  return new l(Hp({ type: "number", checks: [], ...le(a) }));
}
function qx(l, a) {
  return new l({ type: "number", check: "number_format", abort: !1, format: "safeint", ...le(a) });
}
function Gx(l, a) {
  return new l({ type: "boolean", ...le(a) });
}
function Vx(l) {
  return new l({ type: "unknown" });
}
function Xx(l, a) {
  return new l({ type: "never", ...le(a) });
}
function Dg(l, a) {
  return new Tp({ check: "less_than", ...le(a), value: l, inclusive: !1 });
}
function xf(l, a) {
  return new Tp({ check: "less_than", ...le(a), value: l, inclusive: !0 });
}
function kg(l, a) {
  return new xp({ check: "greater_than", ...le(a), value: l, inclusive: !1 });
}
function Ef(l, a) {
  return new xp({ check: "greater_than", ...le(a), value: l, inclusive: !0 });
}
function Rg(l, a) {
  return new L4({ check: "multiple_of", ...le(a), value: l });
}
function $p(l, a) {
  return new q4({ check: "max_length", ...le(a), maximum: l });
}
function zc(l, a) {
  return new G4({ check: "min_length", ...le(a), minimum: l });
}
function Bp(l, a) {
  return new V4({ check: "length_equals", ...le(a), length: l });
}
function Qx(l, a) {
  return new X4({ check: "string_format", format: "regex", ...le(a), pattern: l });
}
function Kx(l) {
  return new Q4({ check: "string_format", format: "lowercase", ...le(l) });
}
function Jx(l) {
  return new K4({ check: "string_format", format: "uppercase", ...le(l) });
}
function Fx(l, a) {
  return new J4({ check: "string_format", format: "includes", ...le(a), includes: l });
}
function Ix(l, a) {
  return new F4({ check: "string_format", format: "starts_with", ...le(a), prefix: l });
}
function Wx(l, a) {
  return new I4({ check: "string_format", format: "ends_with", ...le(a), suffix: l });
}
function vi(l) {
  return new W4({ check: "overwrite", tx: l });
}
function Px(l) {
  return vi((a) => a.normalize(l));
}
function e3() {
  return vi((l) => l.trim());
}
function t3() {
  return vi((l) => l.toLowerCase());
}
function n3() {
  return vi((l) => l.toUpperCase());
}
function l3() {
  return vi((l) => Tz(l));
}
function a3(l, a, u) {
  return new l({ type: "array", element: a, ...le(u) });
}
function i3(l, a, u) {
  return new l({ type: "custom", check: "custom", fn: a, ...le(u) });
}
function u3(l, a) {
  const u = o3(
    (o) => (
      (o.addIssue = (s) => {
        if (typeof s == "string") o.issues.push(Ou(s, o.value, u._zod.def));
        else {
          const f = s;
          (f.fatal && (f.continue = !1),
            f.code ?? (f.code = "custom"),
            "input" in f || (f.input = o.value),
            f.inst ?? (f.inst = u),
            f.continue ?? (f.continue = !u._zod.def.abort),
            o.issues.push(Ou(f)));
        }
      }),
      l(o.value, o)
    ),
    a,
  );
  return u;
}
function o3(l, a) {
  const u = new $t({ check: "custom", ...le(a) });
  return ((u._zod.check = l), u);
}
function xu(l, ...a) {
  for (const u of a)
    for (const o of Reflect.ownKeys(u)) Object.prototype.propertyIsEnumerable.call(u, o) && ga(l, o, u[o]);
  return l;
}
function Lp(l) {
  let a = l?.target ?? "draft-2020-12";
  return (
    a === "draft-4" && (a = "draft-04"),
    a === "draft-7" && (a = "draft-07"),
    {
      processors: l.processors ?? {},
      metadataRegistry: l?.metadata ?? Su,
      target: a,
      unrepresentable: l?.unrepresentable ?? "throw",
      override: l?.override ?? (() => {}),
      io: l?.io ?? "output",
      counter: 0,
      seen: new Map(),
      sharedDefsExtractedFor: void 0,
      sharedEmitDoneFor: void 0,
      cycles: l?.cycles ?? "ref",
      reused: l?.reused ?? "inline",
      intersections: [],
      deferred: [],
      external: l?.external ?? void 0,
    }
  );
}
function Hl(l, a, u, o, s) {
  const f =
    typeof a.unrepresentable == "function"
      ? a.unrepresentable({ zodSchema: l, path: o.path, message: s })
      : a.unrepresentable;
  if (f === "any") return !1;
  if (f === void 0 || f === "throw") throw new Error(s);
  return (Object.assign(u, f), !0);
}
function mt(l, a, u = { path: [], schemaPath: [] }) {
  var o;
  const s = l._zod.def,
    f = a.seen.get(l);
  if (f) return (f.count++, u.schemaPath.includes(l) && (f.cycle = u.path), f.schema);
  const d = { schema: {}, count: 1, cycle: void 0, path: u.path };
  (a.seen.set(l, d), (a.sharedDefsExtractedFor = void 0), (a.sharedEmitDoneFor = void 0));
  const m = l._zod.toJSONSchema?.();
  if (m) d.schema = m;
  else {
    const S = { ...u, schemaPath: [...u.schemaPath, l], path: u.path };
    if (l._zod.processJSONSchema) l._zod.processJSONSchema(a, d.schema, S);
    else {
      const x = d.schema,
        N = a.processors[s.type];
      if (!N) throw new Error(`[toJSONSchema]: Non-representable type encountered: ${s.type}`);
      N(l, a, x, S);
    }
    const b = l._zod.parent;
    b && (d.ref || (d.ref = b), mt(b, a, S), (a.seen.get(b).isParent = !0));
  }
  const y = a.metadataRegistry.get(l);
  return (
    y && xu(d.schema, y),
    a.io === "input" && jt(l) && (delete d.schema.examples, delete d.schema.default),
    a.io === "input" &&
      "_prefault" in d.schema &&
      ((o = d.schema).default ?? (o.default = d.schema._prefault)),
    delete d.schema._prefault,
    a.seen.get(l).schema
  );
}
function Ug(l) {
  return l.replace(/~/g, "~0").replace(/\//g, "~1");
}
function Yp(l, a) {
  const u = l.seen.get(a);
  if (!u) throw new Error("Unprocessed schema. This is a bug in Zod.");
  if (l.external && l.sharedDefsExtractedFor === l.external) return;
  const o = new Map();
  for (const d of l.seen.entries()) {
    const m = l.metadataRegistry.get(d[0])?.id;
    if (m) {
      const y = o.get(m);
      if (y && y !== d[0])
        throw new Error(
          `Duplicate schema id "${m}" detected during JSON Schema conversion. Two different schemas cannot share the same id when converted together.`,
        );
      o.set(m, d[0]);
    }
  }
  const s = (d) => {
      const m = l.target === "draft-2020-12" ? "$defs" : "definitions";
      if (l.external) {
        const b = l.external.registry.get(d[0])?.id,
          x = l.external.uri ?? ((H) => H);
        if (b) return { ref: x(b) };
        const N = d[1].defId ?? d[1].schema.id ?? `schema${l.counter++}`;
        return ((d[1].defId = N), { defId: N, ref: `${x("__shared")}#/${m}/${Ug(N)}` });
      }
      const y = "#",
        v = `${y}/${m}/`;
      if (d[1] === u && !d[1].schema.id) return { ref: y };
      const S = d[1].schema.id ?? `__schema${l.counter++}`;
      return { defId: S, ref: v + Ug(S) };
    },
    f = (d) => {
      if (d[1].schema.$ref) return;
      const m = d[1],
        { ref: y, defId: v } = s(d);
      ((m.def = { ...m.schema }), v && (m.defId = v));
      const S = m.schema;
      for (const b in S) delete S[b];
      S.$ref = y;
    };
  if (l.cycles === "throw")
    for (const d of l.seen.entries()) {
      const m = d[1];
      if (m.cycle)
        throw new Error(`Cycle detected: #/${m.cycle?.join("/")}/<root>

Set the \`cycles\` parameter to \`"ref"\` to resolve cyclical schemas with defs.`);
    }
  for (const d of l.seen.entries()) {
    const m = d[1];
    if (a === d[0]) {
      f(d);
      continue;
    }
    if (l.external) {
      const v = l.external.registry.get(d[0])?.id;
      if (a !== d[0] && v) {
        f(d);
        continue;
      }
    }
    if (l.metadataRegistry.get(d[0])?.id) {
      f(d);
      continue;
    }
    if (m.cycle) {
      f(d);
      continue;
    }
    m.count > 1 && l.reused === "ref" && f(d);
  }
  l.external && (l.sharedDefsExtractedFor = l.external);
}
function qp(l) {
  const a = l.anyOf;
  if (!Array.isArray(a) || a.length === 0 || l.type !== void 0) return;
  const u = [];
  for (const o of a) {
    if (!o || typeof o != "object") return;
    qp(o);
    const s = Object.keys(o);
    if (s.length !== 1 || s[0] !== "type") return;
    const f = o.type;
    for (const d of Array.isArray(f) ? f : [f]) {
      if (typeof d != "string") return;
      u.includes(d) || u.push(d);
    }
  }
  (delete l.anyOf, (l.type = u.length === 1 ? u[0] : u));
}
const Gp = new Set(["type", "properties", "required", "additionalProperties"]),
  Zg = ["oneOf", "anyOf"];
function Hg(l) {
  const a = l.additionalProperties;
  return a === void 0 || a === !1 || typeof a != "object" || a === null
    ? null
    : Object.keys(a).length
      ? a
      : null;
}
function Zf(l) {
  const a = [];
  for (const f of l) {
    if (typeof f != "object" || f.type !== "object") return null;
    for (const d in f) if (!Gp.has(d)) return null;
    a.push(f);
  }
  const u = {},
    o = new Set();
  for (const f of a) {
    for (const d in f.properties) {
      if (Object.prototype.hasOwnProperty.call(u, d)) continue;
      const m = [];
      for (const v of a) {
        const S = v.properties?.[d] ?? Hg(v);
        S != null && (m.some((b) => JSON.stringify(b) === JSON.stringify(S)) || m.push(S));
      }
      const y = m.length === 1 ? m[0] : (Zf(m) ?? { allOf: m });
      ga(u, d, y);
    }
    for (const d of f.required ?? []) o.add(d);
  }
  const s = { type: "object", properties: u };
  if ((o.size && (s.required = [...o]), a.every((f) => f.additionalProperties === !1)))
    s.additionalProperties = !1;
  else {
    const f = [];
    for (const d of a) {
      const m = Hg(d);
      m && !f.some((y) => JSON.stringify(y) === JSON.stringify(m)) && f.push(m);
    }
    f.length === 1
      ? (s.additionalProperties = f[0])
      : f.length > 1 && (s.additionalProperties = { allOf: f });
  }
  return s;
}
function c3(l) {
  const a = l.allOf;
  if (!Array.isArray(a) || a.length < 2) return;
  for (const s of Gp) if (s in l) return;
  const u = a.filter((s) => Zg.some((f) => Array.isArray(s[f])));
  let o = null;
  if (!u.length) o = Zf(a);
  else {
    const s = u[0],
      f = Zg.find((y) => Array.isArray(s[y]));
    if (Object.keys(s).length !== 1) return;
    const d = a.filter((y) => y !== s),
      m = s[f].map((y) => Zf([...d, y]));
    if (m.some((y) => !y)) return;
    o = { [f]: m };
  }
  o && (delete l.allOf, xu(l, o));
}
function Vp(l, a) {
  const u = l.seen.get(a);
  if (!u) throw new Error("Unprocessed schema. This is a bug in Zod.");
  const o = (m) => {
    const y = l.seen.get(m);
    if (y.ref === null) return;
    const v = y.def ?? y.schema,
      S = { ...v },
      b = y.ref;
    if (((y.ref = null), b)) {
      o(b);
      const N = l.seen.get(b),
        H = N.schema;
      if (
        (H.$ref && (l.target === "draft-07" || l.target === "draft-04" || l.target === "openapi-3.0")
          ? ((v.allOf = v.allOf ?? []), v.allOf.push(H))
          : xu(v, H),
        xu(v, S),
        m._zod.parent === b)
      )
        for (const B in v) B === "$ref" || B === "allOf" || B in S || delete v[B];
      if (H.$ref && N.def)
        for (const B in v)
          B === "$ref" ||
            B === "allOf" ||
            (B in N.def && JSON.stringify(v[B]) === JSON.stringify(N.def[B]) && delete v[B]);
    }
    const x = m._zod.parent;
    if (x && x !== b) {
      o(x);
      const N = l.seen.get(x);
      if (N?.schema.$ref && ((v.$ref = N.schema.$ref), N.def))
        for (const H in v)
          H === "$ref" ||
            H === "allOf" ||
            (H in N.def && JSON.stringify(v[H]) === JSON.stringify(N.def[H]) && delete v[H]);
    }
    l.override({ zodSchema: m, jsonSchema: v, path: y.path ?? [] });
  };
  if (!l.external || l.sharedEmitDoneFor !== l.external) {
    for (const m of [...l.seen.entries()].reverse()) o(m[0]);
    if (l.target !== "openapi-3.0") for (const m of l.seen.entries()) qp(m[1].def ?? m[1].schema);
    for (const m of l.deferred) m();
    if (l.intersections.length) {
      const m = new Map();
      for (const y of l.seen.values())
        for (const v of [y.schema, y.def]) {
          const S = v?.allOf;
          if (!Array.isArray(S)) continue;
          const b = m.get(S);
          b ? b.push(v) : m.set(S, [v]);
        }
      for (const y of l.intersections) for (const v of m.get(y) ?? []) c3(v);
    }
  }
  const s = {};
  if (
    (l.target === "draft-2020-12"
      ? (s.$schema = "https://json-schema.org/draft/2020-12/schema")
      : l.target === "draft-07"
        ? (s.$schema = "http://json-schema.org/draft-07/schema#")
        : l.target === "draft-04"
          ? (s.$schema = "http://json-schema.org/draft-04/schema#")
          : l.target,
    l.external?.uri)
  ) {
    const m = l.external.registry.get(a)?.id;
    if (!m) throw new Error("Schema is missing an `id` property");
    s.$id = l.external.uri(m);
  }
  xu(s, u.defId ? u.schema : (u.def ?? u.schema));
  const f = l.metadataRegistry.get(a)?.id;
  f !== void 0 && s.id === f && delete s.id;
  const d = l.external?.defs ?? {};
  if (!l.external || l.sharedEmitDoneFor !== l.external)
    for (const m of l.seen.entries()) {
      const y = m[1];
      y.def && y.defId && (y.def.id === y.defId && delete y.def.id, ga(d, y.defId, y.def));
    }
  (l.external && (l.sharedEmitDoneFor = l.external),
    l.external ||
      (Object.keys(d).length > 0 && (l.target === "draft-2020-12" ? (s.$defs = d) : (s.definitions = d))));
  try {
    const m = JSON.parse(JSON.stringify(s));
    return (
      Object.defineProperty(m, "~standard", {
        value: {
          ...a["~standard"],
          jsonSchema: { input: Tc(a, "input", l.processors), output: Tc(a, "output", l.processors) },
        },
        enumerable: !1,
        writable: !1,
      }),
      m
    );
  } catch {
    throw new Error("Error converting schema to JSON.");
  }
}
function jt(l, a) {
  const u = a ?? { seen: new Set() };
  if (u.seen.has(l)) return !1;
  u.seen.add(l);
  const o = l._zod.def;
  if (o.type === "transform") return !0;
  if (o.type === "array") return jt(o.element, u);
  if (o.type === "set") return jt(o.valueType, u);
  if (o.type === "lazy") return jt(o.getter(), u);
  if (
    o.type === "promise" ||
    o.type === "optional" ||
    o.type === "nonoptional" ||
    o.type === "nullable" ||
    o.type === "readonly" ||
    o.type === "default" ||
    o.type === "prefault" ||
    o.type === "catch"
  )
    return jt(o.innerType, u);
  if (o.type === "intersection") return jt(o.left, u) || jt(o.right, u);
  if (o.type === "record" || o.type === "map") return jt(o.keyType, u) || jt(o.valueType, u);
  if (o.type === "pipe") return l._zod.traits.has("$ZodCodec") ? !0 : jt(o.in, u) || jt(o.out, u);
  if (o.type === "object") {
    for (const s in o.shape) if (jt(o.shape[s], u)) return !0;
    return !1;
  }
  if (o.type === "union") {
    for (const s of o.options) if (jt(s, u)) return !0;
    return !1;
  }
  if (o.type === "tuple") {
    for (const s of o.items) if (jt(s, u)) return !0;
    return !!(o.rest && jt(o.rest, u));
  }
  return !1;
}
const r3 =
    (l, a = {}) =>
    (u) => {
      const o = Lp({ ...u, processors: a });
      return (mt(l, o), Yp(o, l), Vp(o, l));
    },
  Tc =
    (l, a, u = {}) =>
    (o) => {
      const { libraryOptions: s, target: f } = o ?? {},
        d = Lp({ ...(s ?? {}), target: f, io: a, processors: u });
      return (mt(l, d), Yp(d, l), Vp(d, l));
    },
  mi = (l, a, u) => {
    (l[a] === void 0 || u > l[a]) && (l[a] = u);
  },
  yi = (l, a, u) => {
    (l[a] === void 0 || u < l[a]) && (l[a] = u);
  },
  $g = (l, a) => {
    (mi(l, "minimum", a), yi(l, "maximum", a));
  },
  Xp = (l, a) => {
    (l.multipleOf ?? (l.multipleOf = []), l.multipleOf.includes(a) || l.multipleOf.push(a));
  },
  Qp = (l, a) => {
    (l.patterns ?? (l.patterns = new Set()), l.patterns.add(a));
  },
  Kp = (l, a) => {
    l.mime = l.mime ? l.mime.filter((u) => a.includes(u)) : [...a];
  },
  Jp = (l, a) => {
    ((l.format = a), a.includes("int") && (l.isInt = !0));
  },
  Bg = (l, a) => mi(l, "minimum", a.minimum),
  Lg = (l, a) => yi(l, "maximum", a.maximum),
  Yg = (l) => (a, u) => {
    Jp(a, u.format);
    const [o, s] = l[u.format];
    (mi(a, "minimum", o), yi(a, "maximum", s));
  },
  s3 = {
    greater_than: (l, a) => mi(l, a.inclusive ? "minimum" : "exclusiveMinimum", a.value),
    less_than: (l, a) => yi(l, a.inclusive ? "maximum" : "exclusiveMaximum", a.value),
    multiple_of: (l, a) => Xp(l, a.value),
    number_format: Yg(yp),
    bigint_format: Yg(wz),
    min_length: Bg,
    max_length: Lg,
    length_equals: (l, a) => $g(l, a.length),
    min_size: Bg,
    max_size: Lg,
    size_equals: (l, a) => $g(l, a.size),
    string_format: (l, a) => {
      (Jp(l, a.format),
        a.pattern && Qp(l, a.pattern),
        (a.format === "base64" || a.format === "base64url") && (l.contentEncoding = a.format),
        (a.local || a.precision === -1) && (l.laxFormat = !0));
    },
    mime_type: (l, a) => Kp(l, a.mime),
  };
function Mn(l) {
  const a = {},
    u = l._zod.def,
    o = l._zod.traits.has("$ZodCheck") ? [l, ...(u.checks ?? [])] : (u.checks ?? []);
  for (const f of o) s3[f._zod.def.check]?.(a, f._zod.def);
  const s = l._zod.bag;
  (s.minimum !== void 0 && mi(a, "minimum", s.minimum),
    s.exclusiveMinimum !== void 0 && mi(a, "exclusiveMinimum", s.exclusiveMinimum),
    s.maximum !== void 0 && yi(a, "maximum", s.maximum),
    s.exclusiveMaximum !== void 0 && yi(a, "exclusiveMaximum", s.exclusiveMaximum),
    s.multipleOf !== void 0 && Xp(a, s.multipleOf),
    s.format !== void 0 && (a.format ?? (a.format = s.format), s.format.includes("int") && (a.isInt = !0)),
    s.mime && Kp(a, s.mime));
  for (const f of s.patterns ?? []) Qp(a, f);
  return a;
}
const f3 = { guid: "uuid", url: "uri", datetime: "date-time", json_string: "json-string", regex: "" },
  d3 = new Map([
    [Mp, N4],
    [dd, j4],
  ]),
  h3 = (l) => d3.get(l) ?? l,
  m3 = (l, a, u, o) => {
    const s = u;
    s.type = "string";
    const { minimum: f, maximum: d, format: m, patterns: y, contentEncoding: v, laxFormat: S } = Mn(l);
    if (
      (typeof f == "number" && (s.minLength = f),
      typeof d == "number" && (s.maxLength = d),
      m &&
        ((s.format = f3[m] ?? m), s.format === "" && delete s.format, (m === "time" || S) && delete s.format),
      v && (s.contentEncoding = v),
      y && y.size > 0)
    ) {
      const b = [...y].map(h3);
      b.length === 1
        ? (s.pattern = b[0].source)
        : b.length > 1 &&
          (s.allOf = [
            ...b.map((x) => ({
              ...(a.target === "draft-07" || a.target === "draft-04" || a.target === "openapi-3.0"
                ? { type: "string" }
                : {}),
              pattern: x.source,
            })),
          ]);
    }
  },
  y3 = (l, a, u, o) => {
    const s = u,
      { minimum: f, maximum: d, multipleOf: m, exclusiveMaximum: y, exclusiveMinimum: v, isInt: S } = Mn(l);
    s.type = S ? "integer" : "number";
    const b = typeof v == "number" && v >= (f ?? Number.NEGATIVE_INFINITY),
      x = typeof y == "number" && y <= (d ?? Number.POSITIVE_INFINITY),
      N = a.target === "draft-04" || a.target === "openapi-3.0";
    if (
      (b
        ? N
          ? ((s.minimum = v), (s.exclusiveMinimum = !0))
          : (s.exclusiveMinimum = v)
        : typeof f == "number" && (s.minimum = f),
      x
        ? N
          ? ((s.maximum = y), (s.exclusiveMaximum = !0))
          : (s.exclusiveMaximum = y)
        : typeof d == "number" && (s.maximum = d),
      m)
    ) {
      const H = new Set();
      for (const ie of m)
        Number.isFinite(ie) && ie !== 0
          ? H.add(Math.abs(ie))
          : Hl(l, a, s, o, `A multipleOf divisor of ${ie} cannot be represented in JSON Schema`);
      const [L, ...B] = H;
      (L !== void 0 && (s.multipleOf = L),
        B.length && (s.allOf = [...(s.allOf ?? []), ...B.map((ie) => ({ multipleOf: ie }))]));
    }
  },
  g3 = (l, a, u, o) => {
    u.type = "boolean";
  },
  p3 = (l, a, u, o) => {
    u.not = {};
  },
  v3 = (l, a, u, o) => {},
  b3 = (l, a, u, o) => {
    const s = l._zod.def,
      f = Mf(s.entries);
    if (f.length === 0) {
      u.not = {};
      return;
    }
    (f.every((d) => typeof d == "number") && (u.type = "number"),
      f.every((d) => typeof d == "string") && (u.type = "string"),
      (u.enum = f));
  },
  _3 = (l, a, u, o) => {
    const s = l._zod.def;
    if (s.values.length === 0) {
      u.not = {};
      return;
    }
    const f = [];
    for (const d of s.values)
      if (d === void 0) {
        if (Hl(l, a, u, o, "Literal `undefined` cannot be represented in JSON Schema")) return;
      } else if (typeof d == "bigint") {
        if (Hl(l, a, u, o, "BigInt literals cannot be represented in JSON Schema")) return;
        f.push(Number(d));
      } else f.push(d);
    if (f.length !== 0)
      if (f.length === 1) {
        const d = f[0];
        ((u.type = d === null ? "null" : typeof d),
          a.target === "draft-04" || a.target === "openapi-3.0" ? (u.enum = [d]) : (u.const = d));
      } else
        (f.every((d) => typeof d == "number") && (u.type = "number"),
          f.every((d) => typeof d == "string") && (u.type = "string"),
          f.every((d) => typeof d == "boolean") && (u.type = "boolean"),
          f.every((d) => d === null) && (u.type = "null"),
          (u.enum = f));
  },
  S3 = (l, a, u, o) => {
    Hl(l, a, u, o, "Custom types cannot be represented in JSON Schema");
  },
  z3 = (l, a, u, o) => {
    Hl(l, a, u, o, "Transforms cannot be represented in JSON Schema");
  },
  T3 = (l, a, u, o) => {
    const s = u,
      f = l._zod.def,
      { minimum: d, maximum: m } = Mn(l);
    (typeof d == "number" && (s.minItems = d),
      typeof m == "number" && (s.maxItems = m),
      (s.type = "array"),
      (s.items = mt(f.element, a, { ...o, path: [...o.path, "items"] })));
  };
function Hf(l) {
  const a = l._zod.def;
  return a.type === "pipe" && a.in._zod.traits.has("$ZodTransform")
    ? Hf(a.out)
    : a.type === "catch"
      ? Hf(a.innerType)
      : l._zod.optin;
}
const x3 = (l, a, u, o) => {
    const s = u,
      f = l._zod.def,
      d = f.shape;
    if (
      Object.getOwnPropertySymbols(d).length &&
      Hl(l, a, s, o, "Symbol keys cannot be represented in JSON Schema")
    )
      return;
    ((s.type = "object"), (s.properties = {}));
    for (const v in d) ga(s.properties, v, mt(d[v], a, { ...o, path: [...o.path, "properties", v] }));
    const y = [];
    for (const v of Object.keys(d)) {
      const S = f.shape[v];
      (a.io === "input" ? Hf(S) === void 0 : S._zod.optout === void 0) && y.push(v);
    }
    (y.length > 0 && (s.required = y),
      f.catchall?._zod.def.type === "never"
        ? (s.additionalProperties = !1)
        : f.catchall
          ? f.catchall &&
            (s.additionalProperties = mt(f.catchall, a, { ...o, path: [...o.path, "additionalProperties"] }))
          : a.io === "output" && (s.additionalProperties = !1));
  },
  E3 = (l, a, u, o) => {
    const s = l._zod.def,
      f = s.inclusive === !1,
      d = s.options.map((m, y) => mt(m, a, { ...o, path: [...o.path, f ? "oneOf" : "anyOf", y] }));
    f ? (u.oneOf = d) : (u.anyOf = d);
  },
  O3 = (l, a, u, o) => {
    const s = l._zod.def,
      f = mt(s.left, a, { ...o, path: [...o.path, "allOf", 0] }),
      d = mt(s.right, a, { ...o, path: [...o.path, "allOf", 1] }),
      m = (v) => "allOf" in v && Object.keys(v).length === 1,
      y = [...(m(f) ? f.allOf : [f]), ...(m(d) ? d.allOf : [d])];
    ((u.allOf = y), a.intersections.push(y));
  },
  w3 = (l, a, u, o) => {
    const s = l._zod.def,
      f = mt(s.innerType, a, o),
      d = a.seen.get(l);
    a.target === "openapi-3.0"
      ? ((d.ref = s.innerType), (u.nullable = !0))
      : (u.anyOf = [f, { type: "null" }]);
  },
  N3 = (l, a, u, o) => {
    const s = l._zod.def;
    mt(s.innerType, a, o);
    const f = a.seen.get(l);
    f.ref = s.innerType;
  },
  hd = Symbol();
function Fp(l, a, u, o, s) {
  let f = !1;
  const d = JSON.stringify(l, (m, y) => (typeof y != "bigint" ? y : ((f = !0), null)));
  return f ? (Hl(a, u, o, s, "BigInt defaults cannot be represented in JSON Schema"), hd) : JSON.parse(d);
}
const j3 = (l, a, u, o) => {
    const s = l._zod.def;
    mt(s.innerType, a, o);
    const f = a.seen.get(l);
    f.ref = s.innerType;
    const d = Fp(s.defaultValue, l, a, u, o);
    d !== hd && (u.default = d);
  },
  A3 = (l, a, u, o) => {
    const s = l._zod.def;
    mt(s.innerType, a, o);
    const f = a.seen.get(l);
    if (((f.ref = s.innerType), a.io !== "input")) return;
    const d = Fp(s.defaultValue, l, a, u, o);
    d !== hd && (u._prefault = d);
  },
  M3 = (l, a, u, o) => {
    const s = l._zod.def;
    mt(s.innerType, a, o);
    const f = a.seen.get(l);
    f.ref = s.innerType;
    let d;
    try {
      d = s.catchValue(void 0);
    } catch {
      Hl(l, a, u, o, "Dynamic catch values are not supported in JSON Schema");
      return;
    }
    u.default = d;
  },
  C3 = (l, a, u, o) => {
    const s = l._zod.def,
      f = s.in._zod.traits.has("$ZodTransform"),
      d = a.io === "input" ? (f ? s.out : s.in) : s.out;
    mt(d, a, o);
    const m = a.seen.get(l);
    m.ref = d;
  },
  D3 = (l, a, u, o) => {
    const s = l._zod.def;
    mt(s.innerType, a, o);
    const f = a.seen.get(l);
    ((f.ref = s.innerType), (u.readOnly = !0));
  },
  Ip = (l, a, u, o) => {
    const s = l._zod.def;
    mt(s.innerType, a, o);
    const f = a.seen.get(l);
    f.ref = s.innerType;
  },
  k3 = (l, a, u, o) => {
    const s = l._zod.innerType;
    mt(s, a, o);
    const f = a.seen.get(l);
    f.ref = s;
  },
  qg = new WeakSet([Object.prototype, Error.prototype]);
function sc(l, a, u) {
  Object.defineProperty(l, a, {
    configurable: !0,
    enumerable: !1,
    get() {
      const o = u(this);
      return (Object.defineProperty(this, a, { value: o, configurable: !0, writable: !0 }), o);
    },
    set(o) {
      Object.defineProperty(this, a, { value: o, configurable: !0, writable: !0 });
    },
  });
}
const R3 = (l, a) => {
    (Jz.init(l, a), (l.name = "ZodError"));
    const u = Object.getPrototypeOf(l);
    qg.has(u) ||
      (qg.add(u),
      sc(u, "format", (o) => (s) => Wz(o, s)),
      sc(u, "flatten", (o) => (s) => Iz(o, s)),
      sc(u, "addIssue", (o) => (s) => {
        (o.issues.push(s), (o.message = JSON.stringify(o.issues, Cf, 2)));
      }),
      sc(u, "addIssues", (o) => (s) => {
        (o.issues.push(...s), (o.message = JSON.stringify(o.issues, Cf, 2)));
      }),
      Object.defineProperty(u, "isEmpty", {
        configurable: !0,
        enumerable: !1,
        get() {
          return this.issues.length === 0;
        },
      }));
  },
  rn = Z("ZodError", R3, void 0, { Parent: Error }),
  U3 = ud(rn),
  Z3 = od(rn),
  H3 = cd(rn),
  $3 = rd(rn),
  B3 = a4(rn),
  L3 = i4(rn),
  Y3 = u4(rn),
  q3 = o4(rn),
  G3 = c4(rn),
  V3 = r4(rn),
  X3 = s4(rn),
  Q3 = f4(rn);
function K3() {
  Cn.localeError || Bl(dx());
}
function md() {
  Cn.memoizer || Bl({ memoizer: rx() });
}
const Je = Z("ZodType", (l, a) => (K3(), Ke.init(l, a), (l.def = a), (l.type = a.type), l), {
    check(...l) {
      const a = this.def;
      return this.clone(
        Wt(a, {
          checks: [
            ...(a.checks ?? []),
            ...l.map((u) =>
              typeof u == "function" ? { _zod: { check: u, def: { check: "custom" }, onattach: [] } } : u,
            ),
          ],
        }),
        { parent: !0 },
      );
    },
    with(...l) {
      return this.check(...l);
    },
    clone(l, a) {
      return $l(this, l, a);
    },
    brand() {
      return this;
    },
    register(l, a) {
      return (l.add(this, a), this);
    },
    refine(l, a) {
      return this.check(QE(l, a));
    },
    superRefine(l, a) {
      return this.check(KE(l, a));
    },
    overwrite(l) {
      return this.check(vi(l));
    },
    optional() {
      return Xg(this);
    },
    exactOptional() {
      return CE(this);
    },
    nullable() {
      return Qg(this);
    },
    nullish() {
      return Xg(Qg(this));
    },
    nonoptional(l) {
      return HE(this, l);
    },
    array() {
      return yd(this);
    },
    or(l) {
      return ev([this, l]);
    },
    and(l) {
      return wE(this, l);
    },
    transform(l) {
      return Kg(this, ME(l));
    },
    default(l) {
      return RE(this, l);
    },
    prefault(l) {
      return ZE(this, l);
    },
    catch(l) {
      return BE(this, l);
    },
    pipe(l) {
      return Kg(this, l);
    },
    readonly() {
      return qE(this);
    },
    describe(l) {
      const a = this.clone();
      return (Su.add(a, { description: l }), a);
    },
    meta(...l) {
      if (l.length === 0) return Su.get(this);
      const a = this.clone();
      return (Su.add(a, l[0]), a);
    },
    isOptional() {
      return this.safeParse(void 0).success;
    },
    isNullable() {
      return this.safeParse(null).success;
    },
    apply(l, ...a) {
      return a.length === 0 ? l(this) : l(this, ...a);
    },
    get "~standard"() {
      return vp(this, "~standard", {
        ...Op(this),
        jsonSchema: { input: Tc(this, "input"), output: Tc(this, "output") },
      });
    },
    set "~standard"(l) {
      Zl(this, "~standard", l);
    },
    parse: function l(a, u) {
      return U3(this, a, u, { callee: l });
    },
    parseAsync: async function l(a, u) {
      return await Z3(this, a, u, { callee: l });
    },
    safeParse(l, a) {
      return H3(this, l, a);
    },
    async safeParseAsync(l, a) {
      return $3(this, l, a);
    },
    get spa() {
      return this?.safeParseAsync;
    },
    set spa(l) {
      Zl(this, "spa", l);
    },
    validate(l, a) {
      return t4(this, l, a);
    },
    validateAsync(l, a) {
      return l4(this, l, a);
    },
    encode: function l(a, u) {
      return B3(this, a, u, { callee: l });
    },
    decode: function l(a, u) {
      return L3(this, a, u, { callee: l });
    },
    encodeAsync: async function l(a, u) {
      return await Y3(this, a, u, { callee: l });
    },
    decodeAsync: async function l(a, u) {
      return await q3(this, a, u, { callee: l });
    },
    safeEncode(l, a) {
      return G3(this, l, a);
    },
    safeDecode(l, a) {
      return V3(this, l, a);
    },
    async safeEncodeAsync(l, a) {
      return X3(this, l, a);
    },
    async safeDecodeAsync(l, a) {
      return Q3(this, l, a);
    },
    toJSONSchema(l) {
      return r3(this, {})(l);
    },
    get description() {
      return Su.get(this)?.description;
    },
    get _def() {
      return this._zod.def;
    },
  }),
  Wp = Z(
    "_ZodString",
    (l, a) => {
      (fd.init(l, a), Je.init(l, a), (l._zod.processJSONSchema = (u, o, s) => m3(l, u, o)));
    },
    bp(
      {
        format: (l) => Mn(l).format ?? null,
        minLength: (l) => Mn(l).minimum ?? null,
        maxLength: (l) => Mn(l).maximum ?? null,
      },
      {
        regex(...l) {
          return this.check(Qx(...l));
        },
        includes(...l) {
          return this.check(Fx(...l));
        },
        startsWith(...l) {
          return this.check(Ix(...l));
        },
        endsWith(...l) {
          return this.check(Wx(...l));
        },
        min(...l) {
          return this.check(zc(...l));
        },
        max(...l) {
          return this.check($p(...l));
        },
        length(...l) {
          return this.check(Bp(...l));
        },
        nonempty(...l) {
          return this.check(zc(1, ...l));
        },
        lowercase(l) {
          return this.check(Kx(l));
        },
        uppercase(l) {
          return this.check(Jx(l));
        },
        trim() {
          return this.check(e3());
        },
        normalize(...l) {
          return this.check(Px(...l));
        },
        toLowerCase() {
          return this.check(t3());
        },
        toUpperCase() {
          return this.check(n3());
        },
        slugify() {
          return this.check(l3());
        },
      },
    ),
  ),
  J3 = Z(
    "ZodString",
    (l, a) => {
      (fd.init(l, a), Wp.init(l, a));
    },
    {
      email(l) {
        return this.check(gx(eE, l));
      },
      url(l) {
        return this.check(zx(nE, l));
      },
      jwt(l) {
        return this.check(Zx(pE, l));
      },
      emoji(l) {
        return this.check(Tx(lE, l));
      },
      guid(l) {
        return this.check(px(tE, l));
      },
      uuid(l) {
        return this.check(vx(fc, l));
      },
      uuidv4(l) {
        return this.check(bx(fc, l));
      },
      uuidv6(l) {
        return this.check(_x(fc, l));
      },
      uuidv7(l) {
        return this.check(Sx(fc, l));
      },
      nanoid(l) {
        return this.check(xx(aE, l));
      },
      cuid(l) {
        return this.check(Ex(iE, l));
      },
      cuid2(l) {
        return this.check(Ox(uE, l));
      },
      ulid(l) {
        return this.check(wx(oE, l));
      },
      base64(l) {
        return this.check(kx(mE, l));
      },
      base64url(l) {
        return this.check(Rx(yE, l));
      },
      xid(l) {
        return this.check(Nx(cE, l));
      },
      ksuid(l) {
        return this.check(jx(rE, l));
      },
      ipv4(l) {
        return this.check(Ax(sE, l));
      },
      ipv6(l) {
        return this.check(Mx(fE, l));
      },
      cidrv4(l) {
        return this.check(Cx(dE, l));
      },
      cidrv6(l) {
        return this.check(Dx(hE, l));
      },
      e164(l) {
        return this.check(Ux(gE, l));
      },
      datetime(l) {
        return this.check(Hx(F3, l));
      },
      date(l) {
        return this.check($x(I3, l));
      },
      time(l) {
        return this.check(Bx(W3, l));
      },
      duration(l) {
        return this.check(Lx(P3, l));
      },
    },
  );
function ma(l) {
  return yx(J3, l);
}
const Fe = Z("ZodStringFormat", (l, a) => {
    (Xe.init(l, a), Wp.init(l, a));
  }),
  F3 = Z("ZodISODateTime", (l, a) => {
    (vT.init(l, a), Fe.init(l, a));
  }),
  I3 = Z("ZodISODate", (l, a) => {
    (bT.init(l, a), Fe.init(l, a));
  }),
  W3 = Z("ZodISOTime", (l, a) => {
    (_T.init(l, a), Fe.init(l, a));
  }),
  P3 = Z("ZodISODuration", (l, a) => {
    (ST.init(l, a), Fe.init(l, a));
  }),
  eE = Z("ZodEmail", (l, a) => {
    (aT.init(l, a), Fe.init(l, a));
  }),
  tE = Z("ZodGUID", (l, a) => {
    (nT.init(l, a), Fe.init(l, a));
  }),
  fc = Z("ZodUUID", (l, a) => {
    (lT.init(l, a), Fe.init(l, a));
  }),
  nE = Z("ZodURL", (l, a) => {
    (sT.init(l, a), Fe.init(l, a));
  }),
  lE = Z("ZodEmoji", (l, a) => {
    (fT.init(l, a), Fe.init(l, a));
  }),
  aE = Z("ZodNanoID", (l, a) => {
    (dT.init(l, a), Fe.init(l, a));
  }),
  iE = Z("ZodCUID", (l, a) => {
    (hT.init(l, a), Fe.init(l, a));
  }),
  uE = Z("ZodCUID2", (l, a) => {
    (mT.init(l, a), Fe.init(l, a));
  }),
  oE = Z("ZodULID", (l, a) => {
    (yT.init(l, a), Fe.init(l, a));
  }),
  cE = Z("ZodXID", (l, a) => {
    (gT.init(l, a), Fe.init(l, a));
  }),
  rE = Z("ZodKSUID", (l, a) => {
    (pT.init(l, a), Fe.init(l, a));
  }),
  sE = Z("ZodIPv4", (l, a) => {
    (zT.init(l, a), Fe.init(l, a));
  }),
  fE = Z("ZodIPv6", (l, a) => {
    (xT.init(l, a), Fe.init(l, a));
  }),
  dE = Z("ZodCIDRv4", (l, a) => {
    (ET.init(l, a), Fe.init(l, a));
  }),
  hE = Z("ZodCIDRv6", (l, a) => {
    (wT.init(l, a), Fe.init(l, a));
  }),
  mE = Z("ZodBase64", (l, a) => {
    (NT.init(l, a), Fe.init(l, a));
  }),
  yE = Z("ZodBase64URL", (l, a) => {
    (AT.init(l, a), Fe.init(l, a));
  }),
  gE = Z("ZodE164", (l, a) => {
    (MT.init(l, a), Fe.init(l, a));
  }),
  pE = Z("ZodJWT", (l, a) => {
    (DT.init(l, a), Fe.init(l, a));
  }),
  Pp = Z(
    "ZodNumber",
    (l, a) => {
      (Cp.init(l, a),
        Je.init(l, a),
        (l._zod.processJSONSchema = (u, o, s) => y3(l, u, o, s)),
        (l.isFinite = !0));
    },
    bp(
      {
        minValue: (l) => {
          const { minimum: a, exclusiveMinimum: u } = Mn(l);
          return Math.max(a ?? Number.NEGATIVE_INFINITY, u ?? Number.NEGATIVE_INFINITY);
        },
        maxValue: (l) => {
          const { maximum: a, exclusiveMaximum: u } = Mn(l);
          return Math.min(a ?? Number.POSITIVE_INFINITY, u ?? Number.POSITIVE_INFINITY);
        },
        isInt: (l) => {
          const { isInt: a, multipleOf: u } = Mn(l);
          return !!a || !!u?.some(Number.isSafeInteger);
        },
        format: (l) => Mn(l).format ?? null,
      },
      {
        gt(l, a) {
          return this.check(kg(l, a));
        },
        gte(l, a) {
          return this.check(Ef(l, a));
        },
        min(l, a) {
          return this.check(Ef(l, a));
        },
        lt(l, a) {
          return this.check(Dg(l, a));
        },
        lte(l, a) {
          return this.check(xf(l, a));
        },
        max(l, a) {
          return this.check(xf(l, a));
        },
        int(l) {
          return this.check(Gg(l));
        },
        safe(l) {
          return this.check(Gg(l));
        },
        positive(l) {
          return this.check(kg(0, l));
        },
        nonnegative(l) {
          return this.check(Ef(0, l));
        },
        negative(l) {
          return this.check(Dg(0, l));
        },
        nonpositive(l) {
          return this.check(xf(0, l));
        },
        multipleOf(l, a) {
          return this.check(Rg(l, a));
        },
        step(l, a) {
          return this.check(Rg(l, a));
        },
        finite() {
          return this;
        },
      },
    ),
  );
function $f(l) {
  return Yx(Pp, l);
}
const vE = Z("ZodNumberFormat", (l, a) => {
  (kT.init(l, a), Pp.init(l, a));
});
function Gg(l) {
  return qx(vE, l);
}
const bE = Z("ZodBoolean", (l, a) => {
  (RT.init(l, a), Je.init(l, a), (l._zod.processJSONSchema = (u, o, s) => g3(l, u, o)));
});
function Jn(l) {
  return Gx(bE, l);
}
const _E = Z("ZodUnknown", (l, a) => {
  (UT.init(l, a), Je.init(l, a), (l._zod.processJSONSchema = (u, o, s) => v3()));
});
function Vg() {
  return Vx(_E);
}
const SE = Z("ZodNever", (l, a) => {
  (ZT.init(l, a), Je.init(l, a), (l._zod.processJSONSchema = (u, o, s) => p3(l, u, o)));
});
function zE(l) {
  return Xx(SE, l);
}
const TE = Z(
  "ZodArray",
  (l, a) => {
    (md(),
      BT.init(l, a),
      Je.init(l, a),
      (l._zod.processJSONSchema = (u, o, s) => T3(l, u, o, s)),
      (l.element = a.element));
  },
  {
    min(l, a) {
      return this.check(zc(l, a));
    },
    nonempty(l) {
      return this.check(zc(1, l));
    },
    max(l, a) {
      return this.check($p(l, a));
    },
    length(l, a) {
      return this.check(Bp(l, a));
    },
    unwrap() {
      return this.element;
    },
  },
);
function yd(l, a) {
  return a3(TE, l, a);
}
const xE = Z(
  "ZodObject",
  (l, a) => {
    (md(),
      qT.init(l, a),
      Je.init(l, a),
      (l._zod.processJSONSchema = (u, o, s) => x3(l, u, o, s)),
      Lz(l, "shape", (u) => u._zod.def.shape, !1));
  },
  {
    keyof() {
      return NE(Object.keys(this._zod.def.shape));
    },
    catchall(l) {
      return this.clone(Wt(this._zod.def, { catchall: l }));
    },
    passthrough() {
      return this.clone(Wt(this._zod.def, { catchall: Vg() }));
    },
    loose() {
      return this.clone(Wt(this._zod.def, { catchall: Vg() }));
    },
    strict() {
      return this.clone(Wt(this._zod.def, { catchall: zE() }));
    },
    strip() {
      return this.clone(Wt(this._zod.def, { catchall: void 0 }));
    },
    extend(l) {
      return Az(this, l);
    },
    safeExtend(l) {
      return Mz(this, l);
    },
    merge(l) {
      return Cz(this, l);
    },
    pick(l) {
      return Nz(this, l);
    },
    omit(l) {
      return jz(this, l);
    },
    partial(...l) {
      return yg(tv, this, l[0]);
    },
    exactPartial(...l) {
      return yg(nv, this, l[0], "exactPartial");
    },
    required(...l) {
      return Dz(lv, this, l[0]);
    },
  },
);
function si(l, a) {
  const u = { type: "object", shape: l ?? {}, ...le(a) };
  return new xE(u);
}
const EE = Z("ZodUnion", (l, a) => {
  (GT.init(l, a),
    Je.init(l, a),
    (l._zod.processJSONSchema = (u, o, s) => E3(l, u, o, s)),
    (l.options = a.options));
});
function ev(l, a) {
  return new EE({ type: "union", options: l, ...le(a) });
}
const OE = Z("ZodIntersection", (l, a) => {
  (VT.init(l, a), Je.init(l, a), (l._zod.processJSONSchema = (u, o, s) => O3(l, u, o, s)));
});
function wE(l, a) {
  return new OE({ type: "intersection", left: l, right: a });
}
const Bf = Z("ZodEnum", (l, a) => {
  (XT.init(l, a),
    Je.init(l, a),
    (l._zod.processJSONSchema = (o, s, f) => b3(l, o, s)),
    (l.enum = a.entries),
    (l.options = [...l._zod.values]));
  const u = new Set(Object.keys(a.entries));
  ((l.extract = (o, s) => {
    const f = {};
    for (const d of o)
      if (u.has(d)) f[d] = a.entries[d];
      else throw new Error(`Key ${d} not found in enum`);
    return new Bf({ ...a, checks: [], ...le(s), entries: f });
  }),
    (l.exclude = (o, s) => {
      const f = { ...a.entries };
      for (const d of o)
        if (u.has(d)) delete f[d];
        else throw new Error(`Key ${d} not found in enum`);
      return new Bf({ ...a, checks: [], ...le(s), entries: f });
    }));
});
function NE(l, a) {
  const u = Array.isArray(l) ? Object.fromEntries(l.map((o) => [o, o])) : l;
  return new Bf({ type: "enum", entries: u, ...le(a) });
}
const jE = Z("ZodLiteral", (l, a) => {
  (QT.init(l, a),
    Je.init(l, a),
    (l._zod.processJSONSchema = (u, o, s) => _3(l, u, o, s)),
    (l.values = new Set(a.values)),
    Object.defineProperty(l, "value", {
      get() {
        if (a.values.length > 1)
          throw new Error("This schema contains multiple valid literal values. Use `.values` instead.");
        return a.values[0];
      },
    }));
});
function gd(l, a) {
  return new jE({ type: "literal", values: Array.isArray(l) ? l : [l], ...le(a) });
}
const AE = Z("ZodTransform", (l, a) => {
  (md(),
    KT.init(l, a),
    Je.init(l, a),
    (l._zod.processJSONSchema = (u, o, s) => z3(l, u, o, s)),
    (l._zod.parse = (u, o) => {
      if (o.direction === "backward") throw new _p(l.constructor.name);
      u.addIssue = (f) => {
        if (typeof f == "string") u.issues.push(Ou(f, u.value, a));
        else {
          const d = f;
          (d.fatal && (d.continue = !1),
            d.code ?? (d.code = "custom"),
            "input" in d || (d.input = u.value),
            d.inst ?? (d.inst = l),
            u.issues.push(Ou(d)));
        }
      };
      const s = a.transform(u.value, u);
      return s instanceof Promise ? s.then((f) => ((u.value = f), u)) : ((u.value = s), u);
    }));
});
function ME(l) {
  return new AE({ type: "transform", transform: l });
}
const tv = Z("ZodOptional", (l, a) => {
  (Rp.init(l, a),
    Je.init(l, a),
    (l._zod.processJSONSchema = (u, o, s) => Ip(l, u, o, s)),
    (l.unwrap = () => l._zod.def.innerType));
});
function Xg(l) {
  return new tv({ type: "optional", innerType: l });
}
const nv = Z("ZodExactOptional", (l, a) => {
  (JT.init(l, a),
    Je.init(l, a),
    (l._zod.processJSONSchema = (u, o, s) => Ip(l, u, o, s)),
    (l.unwrap = () => l._zod.def.innerType));
});
function CE(l) {
  return new nv({ type: "optional", innerType: l });
}
const DE = Z("ZodNullable", (l, a) => {
  (FT.init(l, a),
    Je.init(l, a),
    (l._zod.processJSONSchema = (u, o, s) => w3(l, u, o, s)),
    (l.unwrap = () => l._zod.def.innerType));
});
function Qg(l) {
  return new DE({ type: "nullable", innerType: l });
}
const kE = Z("ZodDefault", (l, a) => {
  (IT.init(l, a),
    Je.init(l, a),
    (l._zod.processJSONSchema = (u, o, s) => j3(l, u, o, s)),
    (l.unwrap = () => l._zod.def.innerType),
    (l.removeDefault = l.unwrap));
});
function RE(l, a) {
  return new kE({
    type: "default",
    innerType: l,
    get defaultValue() {
      return typeof a == "function" ? a() : hp(a);
    },
  });
}
const UE = Z("ZodPrefault", (l, a) => {
  (WT.init(l, a),
    Je.init(l, a),
    (l._zod.processJSONSchema = (u, o, s) => A3(l, u, o, s)),
    (l.unwrap = () => l._zod.def.innerType));
});
function ZE(l, a) {
  return new UE({
    type: "prefault",
    innerType: l,
    get defaultValue() {
      return typeof a == "function" ? a() : hp(a);
    },
  });
}
const lv = Z("ZodNonOptional", (l, a) => {
  (PT.init(l, a),
    Je.init(l, a),
    (l._zod.processJSONSchema = (u, o, s) => N3(l, u, o, s)),
    (l.unwrap = () => l._zod.def.innerType));
});
function HE(l, a) {
  return new lv({ type: "nonoptional", innerType: l, ...le(a) });
}
const $E = Z("ZodCatch", (l, a) => {
  (ex.init(l, a),
    Je.init(l, a),
    (l._zod.processJSONSchema = (u, o, s) => M3(l, u, o, s)),
    (l.unwrap = () => l._zod.def.innerType),
    (l.removeCatch = l.unwrap));
});
function BE(l, a) {
  return new $E({ type: "catch", innerType: l, catchValue: typeof a == "function" ? a : qz(a) });
}
const LE = Z("ZodPipe", (l, a) => {
  (tx.init(l, a),
    Je.init(l, a),
    (l._zod.processJSONSchema = (u, o, s) => C3(l, u, o, s)),
    (l.in = a.in),
    (l.out = a.out));
});
function Kg(l, a) {
  return new LE({ type: "pipe", in: l, out: a });
}
const YE = Z("ZodReadonly", (l, a) => {
  (nx.init(l, a),
    Je.init(l, a),
    (l._zod.processJSONSchema = (u, o, s) => D3(l, u, o, s)),
    (l.unwrap = () => l._zod.def.innerType));
});
function qE(l) {
  return new YE({ type: "readonly", innerType: l });
}
const GE = Z("ZodLazy", (l, a) => {
  (lx.init(l, a),
    Je.init(l, a),
    (l._zod.processJSONSchema = (u, o, s) => k3(l, u, o, s)),
    (l.unwrap = () => l._zod.def.getter()));
});
function VE(l) {
  return new GE({ type: "lazy", getter: l });
}
const XE = Z("ZodCustom", (l, a) => {
  (ax.init(l, a), Je.init(l, a), (l._zod.processJSONSchema = (u, o, s) => S3(l, u, o, s)));
});
function QE(l, a = {}) {
  return i3(XE, l, a);
}
function KE(l, a) {
  return u3(l, a);
}
const Lf = ma().refine(F_, { message: "Unknown palette color" }),
  jl = $f().finite(),
  JE = si({
    type: gd("shape"),
    id: ma().min(1),
    name: ma().max(200),
    shapeId: ma().refine((l) => !!Gf(l), { message: "Unknown shape" }),
    geometry: si({
      kind: gd("vec"),
      aspect: jl.positive(),
      subs: yd(si({ s: yd(jl).length(2), g: yd(yd(jl)).max(2e4) })).min(1).max(2e3),
    })
      .refine((g) => g.subs.every((sp) => sp.g.every((q) => q.length === 2 || q.length === 6)), { message: "Bad geometry" })
      .optional(),
    pixelate: jl.min(0).max(1).optional(),
    x: jl,
    y: jl,
    width: jl.positive(),
    height: jl.positive(),
    rotation: jl,
    flipX: Jn(),
    flipY: Jn(),
    fill: si({ enabled: Jn(), color: Lf, pattern: ma().refine((v) => v in ssPatterns, { message: "Unknown pattern" }).optional() }),
    stroke: si({ enabled: Jn(), color: Lf, width: jl.min(0).max(500) }),
    opacity: jl.min(0).max(1),
    cornerRadius: jl.min(0).optional(),
    rounding: jl.min(0).max(1).optional(),
    visible: Jn(),
    locked: Jn(),
  }).refine((n) => n.shapeId !== "custom" || !!n.geometry, { message: "Custom shape without geometry" }),
  ssImageSchema = si({
    type: gd("image"),
    id: ma().min(1),
    name: ma().max(200),
    src: ma().refine((l) => /^data:image\/(png|jpeg|webp|gif);base64,[A-Za-z0-9+/=\s]+$/.test(l), {
      message: "Image must be an embedded PNG, JPG or WebP",
    }),
    naturalWidth: jl.positive(),
    naturalHeight: jl.positive(),
    x: jl,
    y: jl,
    width: jl.positive(),
    height: jl.positive(),
    rotation: jl,
    flipX: Jn(),
    flipY: Jn(),
    opacity: jl.min(0).max(1),
    visible: Jn(),
    locked: Jn(),
  }),
  ssTextSchema = si({
    type: gd("text"),
    id: ma().min(1),
    name: ma().max(200),
    text: ma().min(1).max(200),
    font: ma().refine((l) => l in ssFonts, { message: "Unknown font" }),
    fontSize: jl.positive().max(2000),
    color: Lf,
    allCaps: Jn(),
    arc: jl.min(-1).max(1).optional(),
    chunky: jl.min(0).max(1).optional(),
    x: jl,
    y: jl,
    width: jl.positive(),
    height: jl.positive(),
    rotation: jl,
    flipX: Jn(),
    flipY: Jn(),
    opacity: jl.min(0).max(1),
    visible: Jn(),
    locked: Jn(),
  }),
  av = VE(() =>
    ev([
      JE,
      ssImageSchema,
      ssTextSchema,
      si({
        type: gd("group"),
        id: ma().min(1),
        name: ma().max(200),
        children: yd(av).min(1),
        visible: Jn(),
        locked: Jn(),
        collapsed: Jn().default(!1),
        tag: ma().max(6).optional(),
        pixelate: jl.min(0).max(1).optional(),
      }),
    ]),
  ),
  FE = si({
    format: ma().refine((v) => v === a1 || ssLegacyFormats.includes(v), { message: "Not a Shaper project" }),
    version: $f().int().min(1),
    name: ma().max(200).default("Untitled"),
    artboard: si({ size: $f(), background: Lf.nullable() }),
    layers: yd(av),
    settings: si({ grid: Jn().optional() }).optional(),
  });
function ssSerializeLayers(l) {
  return l.map((n) => {
    if (n.type === "group") return { ...n, children: ssSerializeLayers(n.children) };
    if (n.type !== "shape") return n;
    const g = Gf(n.shapeId)?.geometry,
      r = n.rounding ?? 0;
    return { ...n, rounding: r, cornerRadius: g && r > 0 ? r * ssPolyMaxRadius(g, n.width, n.height) : 0 };
  });
}
function ssHasNewTypes(l) {
  return l.some((n) => (n.type === "group" ? ssHasNewTypes(n.children) : n.type !== "shape"));
}
function ssMigrateLayers(l) {
  return l.map((n) =>
    n.type === "group"
      ? { ...n, children: ssMigrateLayers(n.children) }
      : n.type === "shape" && n.rounding === void 0
        ? (({ cornerRadius: c, ...rest }) => ({
            ...rest,
            rounding: ssRoundingFromRadius(n.shapeId, n.width, n.height, c ?? 0),
          }))(n)
        : n.type === "shape"
          ? (({ cornerRadius: c, ...rest }) => rest)(n)
          : n,
  );
}
// .shaper project file (JSON). "version" is the format version: 1 = shapes/groups only,
// 2 = adds images and text, 3 = adds Unite/Subtract geometry, Pixelate and halftone fills.
function ssUsesV3(l) {
  return l.some((n) =>
    n.type === "group" ? n.pixelate > 0 || ssUsesV3(n.children) : n.type === "shape" && (n.shapeId === "custom" || n.pixelate > 0 || !!n.fill.pattern),
  );
}
// 4 = adds Arc and Chunky text.
function ssUsesV4(l) {
  return l.some((n) => (n.type === "group" ? ssUsesV4(n.children) : n.type === "text" && (!!n.arc || !!n.chunky)));
}
function iv(l, a) {
  return {
    format: a1,
    version: ssUsesV4(l.layers) ? 4 : ssUsesV3(l.layers) ? 3 : ssHasNewTypes(l.layers) ? 2 : 1,
    app: "Shaper",
    name: a,
    artboard: { size: At, background: l.background },
    settings: { grid: !!F.getState().grid },
    layers: ssSerializeLayers(l.layers),
  };
}
function uv(l) {
  let a;
  try {
    a = JSON.parse(l);
  } catch {
    return { ok: !1, error: "This file is not valid JSON." };
  }
  const u = FE.safeParse(a);
  if (!u.success) {
    const S = u.error.issues[0];
    return {
      ok: !1,
      error: `This is not a valid Shaper project (${S.path.join(".") || "file"}: ${S.message}).`,
    };
  }
  const o = u.data;
  if (o.version > i1) return { ok: !1, error: "This project was made with a newer version of Shaper." };
  const s = o.layers,
    f = new Set();
  let d = !1;
  const m = (S) =>
    S.forEach((b) => {
      (f.has(b.id) && (d = !0), f.add(b.id), b.type === "group" && m(b.children));
    });
  if ((m(s), d)) return { ok: !1, error: "This project contains duplicate layer ids." };
  if (ssTopCount(s) > Mt) return { ok: !1, error: `This project has more than ${Mt} layers.` };
  if (Dl(s) > ssMaxObjects) return { ok: !1, error: `This project has more than ${ssMaxObjects} objects.` };
  const y = At / (o.artboard.size || At),
    v = ssAssignTags(ssMigrateLayers(y === 1 ? s : ov(s, y)));
  return { ok: !0, doc: { background: o.artboard.background, layers: v }, name: o.name };
}
function ov(l, a) {
  return l.map((u) =>
    u.type === "group"
      ? { ...u, children: ov(u.children, a) }
      : {
          ...u,
          x: u.x * a,
          y: u.y * a,
          width: u.width * a,
          height: u.height * a,
          ...(u.cornerRadius !== void 0 ? { cornerRadius: u.cornerRadius * a } : {}),
          ...(u.stroke ? { stroke: { ...u.stroke, width: u.stroke.width * a } } : {}),
          ...(u.type === "text" ? { fontSize: u.fontSize * a } : {}),
        },
  );
}
const Jg = ".shaper";
let fa = null;
function cv() {
  fa = null;
}
function Fg(l) {
  return (l.trim() || "Untitled").replace(/[\\/:*?"<>|]+/g, "-");
}
async function rv(l, a) {
  const u = window.claude;
  if (u?.use)
    try {
      const f = await u.use("downloads");
      if (f) return (await f.save({ filename: a, data: l }), !0);
    } catch {
      return !1;
    }
  const o = URL.createObjectURL(l),
    s = document.createElement("a");
  return (
    (s.href = o),
    (s.download = a),
    document.body.appendChild(s),
    s.click(),
    s.remove(),
    setTimeout(() => URL.revokeObjectURL(o), 2e3),
    !0
  );
}
async function Yf(l) {
  const a = F.getState(),
    u = new Blob([JSON.stringify(iv(a.doc, a.projectName), null, 2)], { type: "application/json" }),
    o = window;
  try {
    if (!fa || l) {
      if (!o.showSaveFilePicker) throw new Error("unsupported");
      fa = await o.showSaveFilePicker({
        suggestedName: Fg(a.projectName) + Jg,
        types: [{ description: "Shaper project", accept: { "application/x-shaper+json": [".shaper"] } }],
      });
      const f = fa.name.replace(/\.shaper$|\.shapesmith\.json$|\.json$/i, "");
      f && a.setProjectName(f);
    }
    const s = await fa.createWritable();
    return (
      await s.write(u),
      await s.close(),
      F.getState().markSaved(),
      F.getState().showToast(`Saved “${fa.name}”`),
      !0
    );
  } catch (s) {
    return s instanceof DOMException && s.name === "AbortError"
      ? !1
      : ((fa = null),
        (await rv(u, Fg(a.projectName) + Jg))
          ? (F.getState().markSaved(), F.getState().showToast("Project downloaded"), !0)
          : (F.getState().showToast("Project was not saved."), !1));
  }
}
function IE() {
  return new Promise((l) => {
    const a = document.createElement("input");
    ((a.type = "file"),
      (a.accept = ".shaper,.json,application/json"),
      (a.onchange = async () => {
        const u = a.files?.[0];
        if (!u) return l(null);
        if (u.size > 6e7) return l({ ok: !1, error: "That file is too large to be a Shaper project." });
        const o = uv(await u.text());
        (o.ok &&
          (!o.name || o.name === "Untitled") &&
          (o.name = u.name.replace(/\.shaper$|\.shapesmith\.json$|\.json$/i, "")),
          l(o));
      }),
      a.click());
  });
}
const WE = "Shaper";
async function PE() {
  const l = F.getState();
  (l.dirty &&
    (l.doc.layers.length > 0 || l.past.length > 0) &&
    !(await td({
      title: "Start a new project?",
      message: "Your current project has unsaved changes that will be lost (undo history is cleared too).",
      confirmLabel: "Discard and start new",
      danger: !0,
    }))) ||
    (cv(), F.getState().newProject());
}
async function sv() {
  const l = F.getState();
  if (
    l.dirty &&
    (l.doc.layers.length > 0 || l.past.length > 0) &&
    !(await td({
      title: "Open another project?",
      message: "Your current project has unsaved changes that will be lost.",
      confirmLabel: "Discard and open",
      danger: !0,
    }))
  )
    return;
  const a = await IE();
  if (a) {
    if (!a.ok) {
      F.getState().showToast(a.error);
      return;
    }
    (cv(), F.getState().loadProject(a.doc, a.name), F.getState().showToast(`Opened “${a.name}”`));
  }
}
function e5() {
  const l = F((d) => d.past.length > 0),
    a = F((d) => d.future.length > 0),
    u = F((d) => d.projectName),
    o = F((d) => d.dirty),
    s = F.getState(),
    f = Ul((d) => d.setOpen);
  return p.jsxs("header", {
    className: "topbar",
    children: [
      p.jsxs("div", {
        className: "brand",
        children: [
          p.jsx("svg", {
            className: "brand-logo",
            viewBox: "0 0 1539.24 290.56",
            role: "img",
            "aria-label": WE,
            fill: "currentColor",
            children: [
            p.jsx("path", { d: "M1254.23,178.54l-82.27.09c-4.62,0-7.46,4.44-7.46,7.96,0,4.42,3.31,8.09,8.35,8.11l82.77.23c17.03.05,28.94,16.06,28.89,31.87l-.08,31.37c-.04,15.33-12.29,30.66-28.83,30.68l-161.84.21c-16.89.03-31.74-12.96-31.73-30.32l.07-225.01c0-17.31,14.54-29.55,30.82-32.2l163.46-.03c15.25,2.35,27.4,13.55,27.45,29.08l.1,34.04c.05,14.68-12.95,28.96-28.23,29l-81.97.24c-4.87.01-8.63,2.52-9.11,7.08s2.97,8.9,8.19,8.89l77.78-.12c14.22-.02,25.59,9.16,28.47,23.27C1283.27,153.63,1276.57,174.16,1254.23,178.54Z" }, 0),
            p.jsx("path", { d: "M1453.83,289.14c-7.16,0-15.05-4.3-18.87-9.6l-34.73-48.16-.24,25.55c-.18,18.98-15.72,32.45-34.45,32.24l-38.86-.43c-18.74-.2-30.71-16.01-30.7-33.91l.13-219.15c-.56-17.86,11.19-31.03,28.81-34.26l122.44.61c37.09.19,67.81,25.85,81.22,59.29,18.53,50.47.27,104.9-47.67,129.28l56.29,74.46c3.56,4.71,1.99,12.04-1.11,16.54-2.55,3.7-7.86,7.61-13.61,7.61L1453.83,289.14ZM1439.08,124.89l-.04-42.98c0-2.81-2.71-5.76-5.48-5.77l-42.84-.08c-3.7-.01-6.61,2.63-6.61,6.37v42.71c0,3.26,2.65,6.17,6.07,6.17h42.76C1436.33,131.31,1439.09,128.43,1439.08,124.89Z" }, 1),
            p.jsx("path", { d: "M808.3,289.18l-258.07.05c-8.65,0-16.01-5.39-19.89-11.31-4.65-7.09-5.81-15.94-1.9-23.72l51.7-102.91,70.04-132.38c5.62-10.61,15.59-17.65,27.9-17.35,9.36.23,18.76,5.17,23.3,13.75l91.16,172.08,35.1,68.79c3.42,6.69,2.44,15.02-1.43,21.28C823.11,282.47,816.73,289.18,808.3,289.18ZM708.37,211.83c2.2,0,4.91-2.04,5.61-3.38s.9-4.84.09-6.3l-30.61-55.33c-.95-1.7-3.54-3.49-5.09-3.61s-4.11.99-5.41,2.06l-32.38,57.55c-1.54,3.63,1.28,8.92,5.69,8.92L708.37,211.83Z" }, 2),
            p.jsx("path", { d: "M926.34,256.49c-.12,16.6-14.58,30.4-30.4,32.12l-17.16.44c-13.7.36-27.09-6.23-33.12-18.92l-26.67-56.19c-2.46-5.17-5.52-11.81-5.51-17.89l.26-163.6c.02-16.57,16.98-30.65,33.05-30.62l109.89.22c42.76,1.33,78.56,30.05,91.48,70.02,9.61,29.76,7.33,61.49-7.42,89.1-16.82,31.47-48.99,52.74-84.79,52.8l-29.33.05L926.34,256.49ZM944.26,137.4c12.86-4.95,20.77-17.14,21.1-30.07.34-13.18-7.04-25.32-19.22-30.91-13.87-6.37-29.79-2.12-39.14,9.24-9.52,11.55-9.88,28.15-1.18,40.25S929.87,142.94,944.26,137.4Z" }, 3),
            p.jsx("path", { d: "M247.49,262.88c-14.02,14.74-32.88,27.09-53.42,27.13l-154.58.3c-17.7.03-31.88-13.78-36.8-29.82-3.46-11.29-3.29-22.86-1.14-34.51,3.38-18.39,18.67-33.8,37.99-33.95l69.35-.57c2.85-2.48,2.58-9.18-.13-11.52l-24.92-.44c-27.72-1.71-51.8-17.16-67.32-39.59C-2.86,111.89-4.91,77.43,11.34,47.33,25.66,20.8,52.56.43,84,.39l150.1-.23c23.58-.03,39.81,20.26,38.85,42.6-.37,8.5.26,15.85-2.15,23.87-5.15,17.22-19.94,31.1-38.66,31.2l-64.87.35c-2.61,2.68-3.33,8.67-.02,10.74,1.98,1.24,6.92,1.22,9.87,1.04,29.32-1.76,57.17,10,75.43,33.1,9.69,12.25,16.81,26.37,19.15,42.15C275.86,213.13,267.47,241.86,247.49,262.88Z" }, 4),
            p.jsx("path", { d: "M521.97,283.4c-6.87-10.48-7.79-23.08-2.46-33.69l26.3-52.36.26-155.43c.04-22.15-15.27-39.6-37.84-41.5l-26.23-.42c-22.99.31-40.78,17.82-41.71,40.77l-.13,48.2-49.65.1-.12-48.3c-.05-21.75-15.91-38.44-37.65-40.62-9.61-.01-18.72-.42-28.59.19-21.21,1.32-38.25,18.69-38.26,40.57l-.04,211.19c0,20.62,16.06,38.02,36.23,38.18l31.77.26c20.96-2.02,36.43-18.33,36.53-39.4l.09-53.37,49.72.03.07,52.27c-.44,21.54,15.05,38.4,36.44,40.49l31.53-.22c5.72-.04,11.17-1.42,16.05-3.84C523.43,285.47,522.65,284.43,521.97,283.4Z" }, 5),
            ],
          }),
        ],
      }),
      p.jsxs("div", {
        className: "tb-group",
        children: [
          p.jsx(Ee, { icon: p.jsx(LS, { size: 16 }), label: "New project", onClick: PE }),
          p.jsx(Ee, {
            icon: p.jsx(B1, { size: 16 }),
            label: "Open project",
            shortcut: `${we}O`,
            onClick: sv,
          }),
          p.jsx(Ee, {
            icon: p.jsx(nz, { size: 16 }),
            label: "Save project",
            shortcut: `${we}S`,
            onClick: () => Yf(!1),
          }),
          p.jsx(Ee, {
            icon: p.jsx(tz, { size: 16 }),
            label: "Save project as…",
            shortcut: `${we}${Tt}S`,
            onClick: () => Yf(!0),
          }),
        ],
      }),
      p.jsxs("div", {
        className: "tb-group",
        children: [
          p.jsx(Ee, {
            icon: p.jsx(az, { size: 16 }),
            label: "Undo",
            shortcut: `${we}Z`,
            disabled: !l,
            onClick: s.undo,
          }),
          p.jsx(Ee, {
            icon: p.jsx(WS, { size: 16 }),
            label: "Redo",
            shortcut: `${we}${Tt}Z`,
            disabled: !a,
            onClick: s.redo,
          }),
        ],
      }),
      p.jsxs("div", {
        className: "project-name",
        children: [
          p.jsx("input", {
            "aria-label": "Project name",
            "data-tip": "Project name",
            value: u,
            maxLength: 80,
            onChange: (d) => F.setState({ projectName: d.target.value, dirty: !0 }),
            onBlur: (d) => s.setProjectName(d.target.value.trim()),
            onKeyDown: (d) => d.key === "Enter" && d.currentTarget.blur(),
          }),
          o &&
            p.jsx("span", {
              className: "dirty-dot",
              "data-tip": "Unsaved changes (autosaved in this browser)",
            }),
        ],
      }),
      p.jsx("div", { className: "tb-spacer" }),
      p.jsx(Ee, {
        icon: p.jsx(XS, { size: 16 }),
        label: "Keyboard shortcuts",
        shortcut: "?",
        onClick: () => f("shortcuts"),
      }),
      p.jsxs("button", {
        className: "btn btn-primary",
        onClick: () => f("export"),
        "data-tip": `Export PNG, JPG, SVG or .shaper  ${we}E`,
        children: [p.jsx(HS, { size: 15 }), " Export"],
      }),
    ],
  });
}
function t5() {
  const l = F((f) => f.view.zoom),
    a = F((f) => f.snapping),
    u = F((f) => f.grid),
    o = F((f) => f.centerGuides),
    s = F.getState();
  return p.jsxs("footer", {
    className: "bottombar",
    children: [
      p.jsx(Ee, {
        icon: p.jsx(cz, { size: 15 }),
        label: "Zoom out",
        shortcut: `${we}−`,
        onClick: () => s.zoomBy(1 / 1.25),
      }),
      p.jsx("div", {
        className: "zoom-field",
        children: p.jsx(Ml, {
          label: "",
          value: l * 100,
          suffix: "%",
          min: 1,
          max: 1600,
          tip: "Zoom level",
          onCommit: (f) => s.setZoom(f / 100),
        }),
      }),
      p.jsx(Ee, {
        icon: p.jsx(oz, { size: 15 }),
        label: "Zoom in",
        shortcut: `${we}+`,
        onClick: () => s.zoomBy(1.25),
      }),
      p.jsx(Ee, {
        icon: p.jsx(IS, { size: 15 }),
        label: "Fit artboard to screen",
        shortcut: `${we}0`,
        onClick: s.fitToScreen,
      }),
      p.jsx("span", { className: "bb-sep" }),
      p.jsxs("span", {
        className: "bb-info",
        "data-tip": "Internal artboard units. Export size is chosen separately.",
        children: ["Artboard ", At, " × ", At],
      }),
      p.jsx("div", { className: "tb-spacer" }),
      p.jsxs("span", { className: "bb-hint", children: ["Space + drag to pan · ", we, " + scroll to zoom"] }),
      p.jsx("span", { className: "bb-sep" }),
      p.jsx(Ee, {
        icon: p.jsx(FS, { size: 15 }),
        label: a ? "Snapping on" : "Snapping off",
        active: a,
        onClick: () => s.toggle("snapping"),
      }),
      p.jsx(Ee, {
        icon: p.jsx(ZS, { size: 15 }),
        label: o ? "Hide center guides" : "Show center guides",
        active: o,
        onClick: () => s.toggle("centerGuides"),
      }),
    ],
  });
}
const n5 = [512, 1024, 2048, 4096];
function l5(l) {
  return new Promise((a, u) => {
    const o = new Image();
    ((o.onload = () => a(o)), (o.onerror = () => u(new Error("Could not render artwork"))), (o.src = l));
  });
}
async function fv(l, a) {
  const o = a.format === "png" && a.transparent ? null : (l.background ?? "white"),
    s = W_(l, { pixelSize: a.size, background: o }),
    f = await l5("data:image/svg+xml;charset=utf-8," + encodeURIComponent(s)),
    d = document.createElement("canvas");
  ((d.width = a.size), (d.height = a.size));
  const m = d.getContext("2d");
  return (
    (m.imageSmoothingEnabled = !0),
    (m.imageSmoothingQuality = "high"),
    m.drawImage(f, 0, 0, a.size, a.size),
    d
  );
}
async function a5(l, a) {
  const u = await fv(l, a),
    o = a.format === "png" ? "image/png" : "image/jpeg";
  return new Promise((s, f) => u.toBlob((d) => (d ? s(d) : f(new Error("Export failed"))), o, 0.95));
}
function i5() {
  const l = Ul((P) => P.setOpen),
    a = F((P) => P.doc),
    u = F((P) => P.projectName),
    [o, s] = se.useState(u && u !== "Untitled" ? u : "shaper-artwork"),
    [f, d] = se.useState(1024),
    [m, y] = se.useState("png"),
    [v, S] = se.useState(a.background === null),
    [b, x] = se.useState(null),
    [N, H] = se.useState(!1),
    [L, B] = se.useState(null),
    ie = (m === "png" || m === "svg") && v,
    raster = m === "png" || m === "jpg";
  se.useEffect(() => {
    let P = !1;
    return (
      fv(a, { size: 512, format: m === "jpg" ? "jpg" : "png", transparent: m === "png" || m === "svg" ? v : !1 })
        .then((je) => !P && x(je.toDataURL(m === "jpg" ? "image/jpeg" : "image/png", 0.9)))
        .catch(() => !P && B("Preview could not be rendered.")),
      () => {
        P = !0;
      }
    );
  }, [a, m, v]);
  const G = async () => {
    (H(!0), B(null));
    try {
      const je = (o.trim() || "shaper-artwork").replace(/[\\/:*?"<>|]+/g, "-").replace(/\.(png|jpe?g|svg|shaper)$/i, ""),
        ext = m,
        P =
          m === "svg"
            ? new Blob([W_(a, { pixelSize: At, background: v ? null : (a.background ?? null), pretty: !0, title: u })], { type: "image/svg+xml" })
            : m === "shaper"
              ? new Blob([JSON.stringify(iv(a, u), null, 2)], { type: "application/x-shaper+json" })
              : await a5(a, { size: f, format: m, transparent: v });
      if (!(await rv(P, `${je}.${ext}`))) {
        B("The file was not saved.");
        return;
      }
      (m === "shaper" && F.getState().markSaved(),
        F.getState().showToast(raster ? `Exported ${je}.${ext} (${f} × ${f})` : `Exported ${je}.${ext}`),
        l(null));
    } catch {
      B("Export failed. Try a smaller size.");
    } finally {
      H(!1);
    }
  };
  return p.jsx(ed, {
    title: "Export",
    width: 560,
    onClose: () => l(null),
    footer: p.jsxs(p.Fragment, {
      children: [
        p.jsx("button", { className: "btn", onClick: () => l(null), children: "Cancel" }),
        p.jsx("button", {
          className: "btn btn-primary",
          onClick: G,
          disabled: N,
          "data-autofocus": !0,
          children: N ? "Exporting…" : m === "shaper" ? "Save .shaper" : `Export ${m.toUpperCase()}`,
        }),
      ],
    }),
    children: p.jsxs("div", {
      className: "export-layout",
      children: [
        p.jsx("div", {
          className: `export-preview ${ie ? "checker" : ""}`,
          children: b && p.jsx("img", { src: b, alt: "Export preview" }),
        }),
        p.jsxs("div", {
          className: "export-form",
          children: [
            p.jsxs("label", {
              className: "form-label",
              children: [
                "File name",
                p.jsx("input", { className: "text-input", value: o, onChange: (P) => s(P.target.value) }),
              ],
            }),
            p.jsxs("div", {
              className: "form-label",
              children: [
                "Format",
                p.jsx("div", {
                  className: "segmented",
                  role: "radiogroup",
                  "aria-label": "Format",
                  children: ["png", "jpg", "svg", "shaper"].map((P) =>
                    p.jsx(
                      "button",
                      {
                        role: "radio",
                        "aria-checked": m === P,
                        className: m === P ? "is-active" : "",
                        onClick: () => y(P),
                        children: P.toUpperCase(),
                      },
                      P,
                    ),
                  ),
                }),
              ],
            }),
            raster && p.jsxs("div", {
              className: "form-label",
              children: [
                "Size (pixels)",
                p.jsx("div", {
                  className: "segmented",
                  role: "radiogroup",
                  "aria-label": "Size",
                  children: n5.map((P) =>
                    p.jsx(
                      "button",
                      {
                        role: "radio",
                        "aria-checked": f === P,
                        className: f === P ? "is-active" : "",
                        onClick: () => d(P),
                        children: P,
                      },
                      P,
                    ),
                  ),
                }),
              ],
            }),
            m !== "shaper" && p.jsxs("label", {
              className: `check-label ${m === "jpg" ? "is-disabled" : ""}`,
              children: [
                p.jsx("input", {
                  type: "checkbox",
                  checked: ie,
                  disabled: m === "jpg",
                  onChange: (P) => S(P.target.checked),
                }),
                "Transparent background",
              ],
            }),
            p.jsxs("p", {
              className: "hint",
              children:
                m === "svg"
                  ? [
                      "Genuine vector artwork: every shape stays an editable path (Rounded Edges, Pixelate and Unite results included), groups stay groups, Serif and Sans text become outlines, and images are embedded. ",
                      ie ? "No background rectangle." : "The canvas background is included.",
                    ]
                  : m === "shaper"
                    ? ["Native editable project file. Reopen it in Shaper with Open to keep editing everything, including text, groups and their letters, Rounded Edges and imported images."]
                    : [
                        m === "jpg"
                          ? "JPG has no transparency; a transparent canvas exports on white."
                          : ie
                            ? "The background is left out; only your artwork is exported."
                            : "The canvas background is included.",
                        " Output is ",
                        f,
                        " × ",
                        f,
                        " px, drawn from the vector artwork at full resolution.",
                      ],
            }),
            L && p.jsx("p", { className: "error-text", children: L }),
          ],
        }),
      ],
    }),
  });
}
const u5 = [
  [`${we} Z`, "Undo"],
  [`${we} ${Tt} Z`, "Redo"],
  [`${we} D`, "Duplicate"],
  [`${we} C / X / V`, "Copy / Cut / Paste"],
  [`${we} G`, "Group"],
  [`${we} ${Tt} G`, "Ungroup"],
  [`${we} A`, "Select all"],
  [`${we} S`, "Save project"],
  [`${we} ${Tt} S`, "Save project as"],
  [`${we} O`, "Open project"],
  [`${we} E`, "Export"],
  [`${we} ↑ / ↓`, "Scale up / down 5% (around centre)"],
  [`${we} ← / →`, "Opacity −5 / +5 points"],
  ["R", "Rotate tool (drag to rotate · R or Esc to exit)"],
  [`${Tt} X`, "Swap Fill and Outline colours"],
  ["1 / 2 / 3", "Add triangle / square / circle"],
  ["Delete / Backspace", "Delete selection"],
  ["Esc", "Deselect / leave Rotate tool"],
  ["Arrow keys", "Nudge 1 unit"],
  [`${Tt} Arrow keys`, "Nudge 10 units"],
  [`${we} ] / [`, "Bring forward / Send backward"],
  [`${we} ${Tt} ] / [`, "Bring to front / Send to back"],
  [`${Tt} H / ${Tt} V`, "Flip horizontal / vertical"],
  [`${Tt} Click`, "Add to / remove from selection"],
  [`${Tt} + drag handle`, "Scale proportionally"],
  [`${Tt} + drag object`, "Move along one axis"],
  [`${sg} + rotate`, "Free rotation (no 22.5° snap)"],
  [`${sg} + drag object`, "Duplicate while dragging"],
  ["Double-click object", "Select inside group"],
  ["Space + drag", "Pan workspace"],
  [`${we} + scroll`, "Zoom at cursor"],
  [`${we} 0`, "Fit artboard to screen"],
  [`${we} + / −`, "Zoom in / out"],
  ["?", "Show this list"],
];
function o5() {
  const l = Ul((a) => a.setOpen);
  return p.jsx(ed, {
    title: "Keyboard shortcuts",
    width: 520,
    onClose: () => l(null),
    children: p.jsx("dl", {
      className: "shortcut-list",
      children: u5.map(([a, u]) =>
        p.jsxs(
          "div",
          {
            className: "shortcut-row",
            children: [
              p.jsx("dt", { children: p.jsx("kbd", { children: a }) }),
              p.jsx("dd", { children: u }),
            ],
          },
          a + u,
        ),
      ),
    }),
  });
}
function c5() {
  const l = F((o) => o.toast),
    [a, u] = se.useState(!1);
  return (
    se.useEffect(() => {
      if (!l) return;
      u(!0);
      const o = window.setTimeout(() => u(!1), 3600);
      return () => window.clearTimeout(o);
    }, [l]),
    !l || !a
      ? null
      : p.jsx("div", { className: "toast", role: "status", "aria-live": "polite", children: l.message }, l.id)
  );
}
const Ig = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };

// ===================== v5: centralised keyboard shortcuts =====================
// One window listener, one table. Every shortcut says which modifiers it needs, whether key
// auto-repeat is allowed, and what it runs. Continuous keys (nudge, scale, opacity) share one
// "hold" gesture so a burst of key presses is a single undo step, and that gesture is always closed
// before any other command runs (on keyup, modifier release, window blur, another shortcut, or a
// short idle timeout, because macOS does not send keyup for keys released while Command is held).
const ssScaleStep = 1.05; // Cmd/Ctrl + Up multiplies the size by this; Cmd/Ctrl + Down divides by it
const ssOpacityStep = 0.05; // Cmd/Ctrl + Left/Right: percentage points per press
const ssHold = { kind: null, timer: 0 };
function ssHoldEnd() {
  if (!ssHold.kind) return;
  (clearTimeout(ssHold.timer), (ssHold.kind = null), F.getState().endGesture());
}
function ssHoldStep(kind, make) {
  ssHold.kind !== kind && (ssHoldEnd(), F.getState().beginGesture(), (ssHold.kind = kind));
  const cur = F.getState(),
    L = make(cur);
  (L && L !== cur.doc.layers && cur.updateGesture({ ...cur.doc, layers: L }),
    clearTimeout(ssHold.timer),
    (ssHold.timer = setTimeout(ssHoldEnd, 700)));
}
function ssMapIds(layers, ids, fn) {
  let changed = !1;
  const set = new Set(ids),
    walk = (l) =>
      l.map((n) => {
        if (set.has(n.id)) {
          const m = fn(n);
          return (m !== n && (changed = !0), m);
        }
        return n.type === "group" ? { ...n, children: walk(n.children) } : n;
      }),
    out = walk(layers);
  return changed ? out : layers;
}
function ssKeyScale(cur, k) {
  const s = gn(cur);
  if (!s.length) return null;
  const f = Wn(cur.doc.layers, s);
  if (!f) return null;
  const d = c1(f);
  return fi(cur.doc.layers, s, (m) => o1(m, d, k, k));
}
function ssKeyOpacity(cur, delta) {
  const s = gn(cur);
  return s.length
    ? ssMapIds(cur.doc.layers, s, (n) => {
        const v = Math.round(Math.min(1, Math.max(0, (n.opacity ?? 1) + delta)) * 100) / 100;
        return v === (n.opacity ?? 1) ? n : { ...n, opacity: v };
      })
    : null;
}
function ssSwapFillStroke() {
  const st = F.getState(),
    shapes = da(st.doc.layers, gn(st)).filter((n) => n.type === "shape");
  if (!shapes.length) return (gn(st).length && st.showToast("Swap Fill and Outline works on shapes (not text or images)."), !1);
  st.updateShapes(
    shapes.map((n) => n.id),
    (n) =>
      n.type !== "shape"
        ? n
        : { ...n, fill: { ...n.fill, enabled: n.stroke.enabled, color: n.stroke.color }, stroke: { ...n.stroke, enabled: n.fill.enabled, color: n.fill.color } },
  );
  return !0;
}
function ssAddBasic(i) {
  const d = ssLib.filter((x) => x.category === "basic")[i];
  d && F.getState().addShape(d.id);
}
function ssSetTool(t) {
  F.setState({ ssTool: t });
}
// Letter / digit name that survives Shift, Option and non-Latin layouts
function ssKeyName(e) {
  const k = e.key || "";
  if (k.length === 1) {
    const l = k.toLowerCase();
    if (/^[a-z0-9\[\]=+\-?]$/.test(l)) return l;
  }
  const c = e.code || "";
  return /^Key[A-Z]$/.test(c)
    ? c.slice(3).toLowerCase()
    : /^Digit\d$/.test(c)
      ? c.slice(5)
      : c === "BracketLeft"
        ? "["
        : c === "BracketRight"
          ? "]"
          : k;
}
function ssIsTyping(e) {
  const t = e.target;
  if (e.isComposing || e.keyCode === 229 || h1(t)) return !0;
  // sliders keep their own arrow / Home / End / Page keys
  return t instanceof HTMLInputElement && t.type === "range" && !(e.metaKey || e.ctrlKey) && /^(Arrow|Home|End|Page)/.test(e.key);
}
// mod: Cmd (macOS) / Ctrl (Windows, Linux). shift: true / false / undefined = either.
// repeat: allow key auto-repeat. hold: continuous gesture kind.
const ssShortcuts = [
  { mod: 1, k: "z", repeat: 1, run: (f, e) => (e.shiftKey ? f.redo() : f.undo()) },
  { mod: 1, k: "y", repeat: 1, run: (f) => f.redo() },
  { mod: 1, k: "d", run: (f) => f.duplicateSelection() },
  { mod: 1, k: "c", run: (f) => f.copySelection() },
  { mod: 1, k: "x", run: (f) => f.cutSelection() },
  { mod: 1, k: "v", run: (f) => f.paste() },
  { mod: 1, k: "g", run: (f, e) => (e.shiftKey ? f.ungroupSelection() : f.groupSelection()) },
  { mod: 1, k: "a", run: (f) => f.selectAll() },
  { mod: 1, k: "s", run: (f, e) => Yf(e.shiftKey) },
  { mod: 1, k: "o", run: () => sv() },
  { mod: 1, k: "e", run: () => Ul.getState().setOpen("export") },
  { mod: 1, k: "0", run: (f) => f.fitToScreen() },
  { mod: 1, k: "=", repeat: 1, run: (f) => f.zoomBy(1.25) },
  { mod: 1, k: "+", repeat: 1, run: (f) => f.zoomBy(1.25) },
  { mod: 1, k: "-", repeat: 1, run: (f) => f.zoomBy(1 / 1.25) },
  { mod: 1, k: "]", run: (f, e) => f.reorderSelection(e.shiftKey ? "front" : "forward") },
  { mod: 1, k: "[", run: (f, e) => f.reorderSelection(e.shiftKey ? "back" : "backward") },
  { mod: 1, k: "ArrowUp", repeat: 1, hold: "scale", step: (cur) => ssKeyScale(cur, ssScaleStep) },
  { mod: 1, k: "ArrowDown", repeat: 1, hold: "scale", step: (cur) => ssKeyScale(cur, 1 / ssScaleStep) },
  { mod: 1, k: "ArrowLeft", repeat: 1, hold: "opacity", step: (cur) => ssKeyOpacity(cur, -ssOpacityStep) },
  { mod: 1, k: "ArrowRight", repeat: 1, hold: "opacity", step: (cur) => ssKeyOpacity(cur, ssOpacityStep) },
  { k: "Delete", run: (f) => f.deleteSelection() },
  { k: "Backspace", run: (f) => f.deleteSelection() },
  { k: "Escape", run: (f) => (f.ssTool ? ssSetTool(null) : f.clearSelection()) },
  { k: "?", run: () => Ul.getState().setOpen("shortcuts") },
  { shift: !0, k: "h", run: (f) => f.flipSelection("x") },
  { shift: !0, k: "v", run: (f) => f.flipSelection("y") },
  { shift: !0, k: "x", run: () => ssSwapFillStroke() },
  { shift: !1, k: "r", run: (f) => ssSetTool(f.ssTool === "rotate" ? null : "rotate") },
  { shift: !1, k: "v", run: () => ssSetTool(null) },
  { shift: !1, k: "1", run: () => ssAddBasic(0) },
  { shift: !1, k: "2", run: () => ssAddBasic(1) },
  { shift: !1, k: "3", run: () => ssAddBasic(2) },
  ...Object.entries(Ig).map(([k, v]) => ({
    k,
    repeat: 1,
    hold: "nudge",
    step: (cur, e) => {
      const S = cur.selection.filter((N) => !In(cur.doc.layers, N)),
        b = e.shiftKey ? 10 : 1;
      return S.length ? Rl(cur.doc.layers, S, v[0] * b, v[1] * b) : null;
    },
  })),
];
function ssMatchShortcut(e) {
  const mod = e.metaKey || e.ctrlKey,
    name = /^Arrow|^Delete$|^Backspace$|^Escape$/.test(e.key) ? e.key : ssKeyName(e);
  return ssShortcuts.find(
    (sc) => sc.k === name && !!sc.mod === mod && (sc.shift === void 0 || sc.shift === e.shiftKey) && (sc.mod || !e.altKey),
  );
}
function r5() {
  se.useEffect(() => {
    const down = (e) => {
        if (e.defaultPrevented) return;
        const s = Ul.getState();
        if (s.open || s.confirm || CtxMenuStore.getState().menu) return;
        // Cmd/Ctrl+D has no meaning inside a number field (X, Y, W, H, %, …): commit the value and
        // duplicate, instead of silently ignoring it and letting the browser open "Bookmark this page".
        const numDup =
          e.target instanceof HTMLInputElement && !!e.target.closest(".num-field") && (e.metaKey || e.ctrlKey) && !e.altKey && ssKeyName(e) === "d";
        numDup && e.target.blur();
        if (!numDup && ssIsTyping(e)) return;
        const sc = ssMatchShortcut(e);
        if (!sc) return;
        // the shortcut belongs to Shaper: stop the browser's own action (bookmark, back, select-all …)
        e.preventDefault();
        if (e.repeat && !sc.repeat) return;
        if (sc.hold) {
          const st = F.getState();
          if (!gn(st).length) return;
          return ssHoldStep(sc.hold, (cur) => sc.step(cur, e));
        }
        ssHoldEnd();
        sc.run(F.getState(), e);
      },
      up = (e) => {
        // releasing the held key or its modifier ends the burst
        (Ig[e.key] || e.key === "Meta" || e.key === "Control" || e.key === "Shift") && ssHoldEnd();
      };
    return (
      window.addEventListener("keydown", down),
      window.addEventListener("keyup", up),
      window.addEventListener("blur", ssHoldEnd),
      () => {
        (window.removeEventListener("keydown", down),
          window.removeEventListener("keyup", up),
          window.removeEventListener("blur", ssHoldEnd),
          ssHoldEnd());
      }
    );
  }, []);
}
const CtxMenuStore = Wg((l) => ({ menu: null, open: (m) => l({ menu: m }), close: () => l({ menu: null }) }));
const ssIcons = {
  cut: ye({
    name: "scissors",
    size: 24,
    node: [
      ["circle", { cx: "6", cy: "6", r: "3", key: "a" }],
      ["path", { d: "M8.12 8.12 12 12", key: "b" }],
      ["path", { d: "M20 4 8.12 15.88", key: "c" }],
      ["circle", { cx: "6", cy: "18", r: "3", key: "d" }],
      ["path", { d: "M14.8 14.8 20 20", key: "e" }],
    ],
  }),
  paste: ye({
    name: "clipboard",
    size: 24,
    node: [
      ["rect", { width: "8", height: "4", x: "8", y: "2", rx: "1", ry: "1", key: "a" }],
      ["path", { d: "M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2", key: "b" }],
    ],
  }),
  duplicate: ye({
    name: "copy-plus",
    size: 24,
    node: [
      ["line", { x1: "15", x2: "15", y1: "12", y2: "18", key: "a" }],
      ["line", { x1: "12", x2: "18", y1: "15", y2: "15", key: "b" }],
      ["rect", { width: "14", height: "14", x: "8", y: "8", rx: "2", ry: "2", key: "c" }],
      ["path", { d: "M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2", key: "d" }],
    ],
  }),
  shrink: ye({
    name: "minimize-2",
    size: 24,
    node: [
      ["path", { d: "m14 10 7-7", key: "a" }],
      ["path", { d: "M20 10h-6V4", key: "b" }],
      ["path", { d: "m3 21 7-7", key: "c" }],
      ["path", { d: "M4 14h6v6", key: "d" }],
    ],
  }),
  grow: ye({
    name: "maximize-2",
    size: 24,
    node: [
      ["path", { d: "M15 3h6v6", key: "a" }],
      ["path", { d: "m21 3-7 7", key: "b" }],
      ["path", { d: "m3 21 7-7", key: "c" }],
      ["path", { d: "M9 21H3v-6", key: "d" }],
    ],
  }),
  selectAll: ye({
    name: "square-dashed",
    size: 24,
    node: [
      ["path", { d: "M5 3a2 2 0 0 0-2 2", key: "a" }],
      ["path", { d: "M19 3a2 2 0 0 1 2 2", key: "b" }],
      ["path", { d: "M21 19a2 2 0 0 1-2 2", key: "c" }],
      ["path", { d: "M5 21a2 2 0 0 1-2-2", key: "d" }],
      ["path", { d: "M9 3h1", key: "e" }],
      ["path", { d: "M9 21h1", key: "f" }],
      ["path", { d: "M14 3h1", key: "g" }],
      ["path", { d: "M14 21h1", key: "h" }],
      ["path", { d: "M3 9v1", key: "i" }],
      ["path", { d: "M21 9v1", key: "j" }],
      ["path", { d: "M3 14v1", key: "k" }],
      ["path", { d: "M21 14v1", key: "l" }],
    ],
  }),
  background: ye({
    name: "palette",
    size: 24,
    node: [
      [
        "path",
        {
          d: "M12 22a1 1 0 0 1 0-20 10 9 0 0 1 10 9 5 5 0 0 1-5 5h-2.25a1.75 1.75 0 0 0-1.4 2.8l.3.4a1.75 1.75 0 0 1-1.4 2.8z",
          key: "a",
        },
      ],
      ["circle", { cx: "13.5", cy: "6.5", r: ".5", fill: "currentColor", key: "b" }],
      ["circle", { cx: "17.5", cy: "10.5", r: ".5", fill: "currentColor", key: "c" }],
      ["circle", { cx: "6.5", cy: "12.5", r: ".5", fill: "currentColor", key: "d" }],
      ["circle", { cx: "8.5", cy: "7.5", r: ".5", fill: "currentColor", key: "e" }],
    ],
  }),
};
const ssKey = (...k) => (Pf ? k.join("") : k.join("+"));
function ssOrderKey(layers) {
  const r = [];
  return (wu(layers, (n) => r.push(n.id)), r.join("|"));
}
function ssClipboardOk(c) {
  const ok = (n) =>
    !!n &&
    (n.type === "image" || n.type === "text"
      ? !0
      : n.type === "shape"
      ? !!Gf(n.shapeId)
      : n.type === "group" && Array.isArray(n.children) && n.children.every(ok));
  return Array.isArray(c) && c.length > 0 && c.every(ok);
}
function ssOpenMenu(e, kind) {
  (e.preventDefault(),
    e.stopPropagation(),
    CtxMenuStore.getState().open({ x: e.clientX, y: e.clientY, kind, key: Date.now() }));
}
function ssOpenCanvasMenu(e) {
  const st = F.getState(),
    L = st.doc.layers,
    t = document.elementFromPoint(e.clientX, e.clientY) ?? e.target;
  let id = (e.currentTarget.contains(t) && t.getAttribute?.("data-id")) || null;
  if (t.getAttribute && t.getAttribute("data-handle") && st.selection.length) return ssOpenMenu(e, "object");
  if (!id) {
    const svg = e.currentTarget,
      paths = [...svg.querySelectorAll('[data-id][pointer-events="none"]')].reverse();
    for (const el of paths) {
      const m = el.getScreenCTM?.();
      if (!m) continue;
      const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
      let hit = !1;
      try {
        hit = el.isPointInFill(pt) || el.isPointInStroke(pt);
      } catch {}
      if (hit) {
        id = el.getAttribute("data-id");
        break;
      }
    }
  }
  if (id && ct(L, id)) {
    const z = oS(L, id, st.selection);
    if (z) st.selection.includes(z) || st.select([z]);
    else {
      const chain = [...(gi(L, id) ?? []).map((n) => n.id), id];
      if (!chain.some((c) => st.selection.includes(c))) {
        const lk = chain.find((c) => ct(L, c)?.locked) ?? chain[0];
        st.select([lk]);
      }
    }
    return ssOpenMenu(e, "object");
  }
  (st.clearSelection(), ssOpenMenu(e, "empty"));
}
function ssOpenLayerMenu(e, id) {
  const st = F.getState();
  (st.selection.includes(id) || st.select([id]), ssOpenMenu(e, "object"));
}
function ssOpenLayerListMenu(e) {
  e.target === e.currentTarget && (F.getState().clearSelection(), ssOpenMenu(e, "empty"));
}
function ssOpenPanelMenu(e) {
  ssOpenMenu(e, F.getState().selection.length ? "object" : "empty");
}
function ssBuildItems(kind, st) {
  const L = st.doc.layers,
    all = Kn(L, st.selection),
    s = gn(st),
    count = ssTopCount(L),
    leaves = Dl(L),
    clipOk = ssClipboardOk(st.clipboard),
    clipN = clipOk ? st.clipboard.length : 0,
    selN = ssTopAdded(L, s),
    limit = `Would exceed the ${Mt}-layer limit (${count}/${Mt})`,
    none = s.length ? null : all.length ? "Selection is locked" : "Nothing selected",
    paste = {
      id: "paste",
      label: "Paste",
      icon: ssIcons.paste,
      shortcut: ssKey(we, "V"),
      disabled: !clipOk || count + clipN > Mt || leaves + Dl(st.clipboard ?? []) > ssMaxObjects,
      reason: clipOk ? limit : "Clipboard is empty",
      run: () => st.paste(),
    };
  if (kind === "empty")
    return [
      paste,
      {
        id: "selectAll",
        label: "Select All",
        icon: ssIcons.selectAll,
        shortcut: ssKey(we, "A"),
        disabled: !L.some((n) => n.visible && !n.locked),
        reason: "No selectable objects",
        run: () => st.selectAll(),
      },
      "sep",
      { id: "background", label: "Background Color", icon: ssIcons.background, submenu: "background" },
    ];
  const orderNoop = (dir) => !s.length || ssOrderKey(B_(L, s, dir)) === ssOrderKey(L),
    arrange = (id, label, icon, shortcut, dir, edge) => ({
      id,
      label,
      icon,
      shortcut,
      disabled: orderNoop(dir),
      reason: none ?? `Already ${edge}`,
      run: () => st.reorderSelection(dir),
    }),
    tx = (id, label, icon, shortcut, run) => ({
      id,
      label,
      icon,
      shortcut,
      disabled: !s.length,
      reason: none,
      run,
    }),
    allLocked = all.length > 0 && all.every((i) => In(L, i)),
    hasGroup = s.some((i) => ct(L, i)?.type === "group");
  return [
    tx("cut", "Cut", ssIcons.cut, ssKey(we, "X"), () => st.cutSelection()),
    {
      id: "copy",
      label: "Copy",
      icon: US,
      shortcut: ssKey(we, "C"),
      disabled: !all.length,
      reason: "Nothing selected",
      run: () => st.copySelection(),
    },
    paste,
    {
      id: "duplicate",
      label: "Duplicate",
      icon: ssIcons.duplicate,
      shortcut: ssKey(we, "D"),
      disabled: !s.length || count + selN > Mt || leaves + Dl(s.map((i) => ct(L, i)).filter(Boolean)) > ssMaxObjects,
      reason: none ?? limit,
      run: () => st.duplicateSelection(),
    },
    "sep",
    {
      id: "group",
      label: "Group",
      icon: VS,
      shortcut: ssKey(we, "G"),
      disabled: s.length < 2,
      reason: "Select two or more objects to group",
      run: () => st.groupSelection(),
    },
    {
      id: "ungroup",
      label: "Ungroup",
      icon: iz,
      shortcut: ssKey(we, Tt, "G"),
      disabled: !hasGroup,
      reason: "Select a group to ungroup",
      run: () => st.ungroupSelection(),
    },
    "sep",
    {
      id: "unite",
      label: "Unite",
      icon: ssUniteIcon,
      shortcut: null,
      disabled: !!ssPathfinderState(L, s, "unite"),
      reason: ssPathfinderState(L, s, "unite"),
      run: () => st.pathfinder("unite"),
    },
    {
      id: "subtract",
      label: "Subtract",
      icon: ssSubtractIcon,
      shortcut: null,
      disabled: !!ssPathfinderState(L, s),
      reason: ssPathfinderState(L, s),
      run: () => st.pathfinder("subtract"),
    },
    {
      id: "divide",
      label: "Divide",
      icon: ssDivideIcon,
      shortcut: null,
      disabled: !!ssPathfinderState(L, s),
      reason: ssPathfinderState(L, s),
      run: () => st.pathfinder("divide"),
    },
    "sep",
    tx("shrink", "Shrink 50%", ssIcons.shrink, null, () => st.scaleSelection(0.5)),
    tx("grow", "Grow 50%", ssIcons.grow, null, () => st.scaleSelection(1.5)),
    tx("flipH", "Flip Horizontal", kS, ssKey(Tt, "H"), () => st.flipSelection("x")),
    tx("flipV", "Flip Vertical", RS, ssKey(Tt, "V"), () => st.flipSelection("y")),
    tx("rotCW", "Rotate 90° Clockwise", ez, null, () => st.rotateSelectionBy(90)),
    tx("rotCCW", "Rotate 90° Counterclockwise", PS, null, () => st.rotateSelectionBy(-90)),
    "sep",
    arrange("front", "Bring to Front", CS, ssKey(we, Tt, "]"), "front", "at the front"),
    arrange("forward", "Bring Forward", DS, ssKey(we, "]"), "forward", "at the front"),
    arrange("backward", "Send Backward", MS, ssKey(we, "["), "backward", "at the back"),
    arrange("back", "Send to Back", AS, ssKey(we, Tt, "["), "back", "at the back"),
    "sep",
    {
      id: "lock",
      label: allLocked ? "Unlock" : "Lock",
      icon: allLocked ? KS : JS,
      shortcut: null,
      disabled: !all.length,
      reason: "Nothing selected",
      run: () => st.setSelectionLocked(!allLocked),
    },
    tx("delete", "Delete", lz, Pf ? "⌫" : "Del", () => st.deleteSelection()),
  ];
}
function ShapesmithContextMenu() {
  const menu = CtxMenuStore((m) => m.menu);
  return menu ? p.jsx(ssMenuBody, { menu }, menu.key) : null;
}
function ssMenuBody({ menu }) {
  const ref = se.useRef(null),
    flyRef = se.useRef(null),
    rowRefs = se.useRef({}),
    st = F((x) => x),
    bg = F((x) => x.doc.background),
    items = ssBuildItems(menu.kind, st),
    rows = items.filter((i) => i !== "sep"),
    [active, setActive] = se.useState(-1),
    [pos, setPos] = se.useState({ x: menu.x, y: menu.y, ready: !1 }),
    [sub, setSub] = se.useState(null),
    [subPos, setSubPos] = se.useState(null),
    close = CtxMenuStore.getState().close,
    activeRef = se.useRef(active);
  activeRef.current = active;
  const enabledIdx = rows.map((r, i) => (r.disabled ? -1 : i)).filter((i) => i >= 0),
    run = (r) => {
      if (!r || r.disabled) return;
      if (r.submenu) return openSub(r, !0);
      (close(), r.run());
    },
    openSub = (r, focus) => {
      const el = rowRefs.current[r.id];
      if (!el) return;
      const b = el.getBoundingClientRect();
      (setSub({ id: r.id, focus }),
        setSubPos({ top: b.top - 5, left: b.right + 2, right: b.left - 2, ready: !1 }));
    };
  (se.useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const m = 4,
      w = el.offsetWidth,
      h = el.offsetHeight,
      W = window.innerWidth,
      H = window.innerHeight;
    let x = menu.x,
      y = menu.y;
    (x + w > W - m && (x = Math.max(m, x - w)),
      x + w > W - m && (x = Math.max(m, W - w - m)),
      y + h > H - m && (y = Math.max(m, y - h)),
      y + h > H - m && (y = Math.max(m, H - h - m)),
      setPos({ x, y, ready: !0 }),
      el.focus({ preventScroll: !0 }));
  }, []),
    se.useLayoutEffect(() => {
      const el = flyRef.current;
      if (!el || !subPos || subPos.ready) return;
      const m = 4,
        w = el.offsetWidth,
        h = el.offsetHeight,
        W = window.innerWidth,
        H = window.innerHeight;
      let left = subPos.left,
        top = subPos.top;
      (left + w > W - m && (left = Math.max(m, subPos.right - w)),
        top + h > H - m && (top = Math.max(m, H - h - m)),
        setSubPos({ ...subPos, left, top, ready: !0 }));
    }, [subPos, sub]),
    se.useEffect(() => {
      const el = flyRef.current;
      if (!el || !subPos?.ready || !sub?.focus) return;
      const btns = el.querySelectorAll("button"),
        cur = [...btns].find((b) => b.getAttribute("aria-checked") === "true");
      (cur ?? btns[0])?.focus({ preventScroll: !0 });
    }, [subPos?.ready, sub]),
    se.useEffect(() => {
      const inside = (t) => ref.current?.contains(t) || flyRef.current?.contains(t),
        down = (e) => {
          inside(e.target) || close();
        },
        wheel = (e) => {
          inside(e.target) || close();
        },
        key = (e) => {
          (e.stopPropagation(), e.key !== "Tab" || e.preventDefault());
          const inFly = flyRef.current?.contains(document.activeElement);
          if (inFly) {
            const btns = [...flyRef.current.querySelectorAll("button")],
              i = btns.indexOf(document.activeElement),
              go = (j) => {
                (e.preventDefault(), btns[Math.max(0, Math.min(btns.length - 1, j))]?.focus());
              },
              back = () => {
                (e.preventDefault(),
                  setSub(null),
                  setSubPos(null),
                  ref.current?.focus({ preventScroll: !0 }));
              };
            if (e.key === "Escape") return back();
            if (e.key === "ArrowLeft") return i === 0 || (i - 1) % 10 === 0 ? back() : go(i - 1);
            if (e.key === "ArrowRight") return go(i + 1);
            if (e.key === "ArrowDown") return go(i === 0 ? 1 : i + 10 <= btns.length - 1 ? i + 10 : i);
            if (e.key === "ArrowUp") return i === 0 ? e.preventDefault() : go(i <= 10 ? 0 : i - 10);
            if (e.key === "Enter" || e.key === " ")
              return (e.preventDefault(), document.activeElement.click());
            return;
          }
          const a = activeRef.current,
            pi = enabledIdx.indexOf(a);
          if (e.key === "Escape") return (e.preventDefault(), close());
          if (e.key === "ArrowDown")
            return (
              e.preventDefault(),
              setActive(enabledIdx[pi < 0 ? 0 : (pi + 1) % enabledIdx.length] ?? -1)
            );
          if (e.key === "ArrowUp")
            return (
              e.preventDefault(),
              setActive(
                enabledIdx[
                  pi < 0 ? enabledIdx.length - 1 : (pi - 1 + enabledIdx.length) % enabledIdx.length
                ] ?? -1,
              )
            );
          if (e.key === "Home") return (e.preventDefault(), setActive(enabledIdx[0] ?? -1));
          if (e.key === "End")
            return (e.preventDefault(), setActive(enabledIdx[enabledIdx.length - 1] ?? -1));
          if (e.key === "ArrowRight" && rows[a]?.submenu) return (e.preventDefault(), openSub(rows[a], !0));
          if (e.key === "Enter" || e.key === " ") return (e.preventDefault(), run(rows[a]));
          e.key.length === 1 && e.preventDefault();
        },
        dismiss = () => close();
      return (
        document.addEventListener("pointerdown", down, !0),
        window.addEventListener("wheel", wheel, { capture: !0, passive: !0 }),
        window.addEventListener("keydown", key, !0),
        window.addEventListener("resize", dismiss),
        window.addEventListener("blur", dismiss),
        () => {
          (document.removeEventListener("pointerdown", down, !0),
            window.removeEventListener("wheel", wheel, { capture: !0 }),
            window.removeEventListener("keydown", key, !0),
            window.removeEventListener("resize", dismiss),
            window.removeEventListener("blur", dismiss));
        }
      );
    }));
  let ri = -1;
  const subRow = rows.find((r) => r.submenu && sub?.id === r.id);
  return p.jsxs(p.Fragment, {
    children: [
      p.jsx("div", {
        ref,
        className: "ctx-menu",
        role: "menu",
        tabIndex: -1,
        "aria-label": menu.kind === "empty" ? "Artboard actions" : "Object actions",
        "aria-activedescendant": active >= 0 ? `ctx-${rows[active].id}` : void 0,
        style: { left: pos.x, top: pos.y, visibility: pos.ready ? "visible" : "hidden" },
        onContextMenu: (e) => e.preventDefault(),
        onMouseLeave: () => sub || setActive(-1),
        children: items.map((r, k) => {
          if (r === "sep") return p.jsx("div", { className: "ctx-sep", role: "separator" }, "sep" + k);
          const i = ++ri,
            Icon = r.icon,
            on = i === active || (r.submenu && sub?.id === r.id);
          return p.jsxs(
            "div",
            {
              id: `ctx-${r.id}`,
              ref: (el) => (rowRefs.current[r.id] = el),
              role: "menuitem",
              "aria-disabled": r.disabled || void 0,
              "aria-haspopup": r.submenu ? "true" : void 0,
              "aria-expanded": r.submenu ? sub?.id === r.id : void 0,
              className: `ctx-item ${on ? "is-active" : ""} ${r.disabled ? "is-disabled" : ""}`,
              "data-tip": r.disabled && r.reason ? r.reason : void 0,
              onMouseEnter: () => {
                if (r.disabled) return (setActive(-1), setSub(null), setSubPos(null));
                (setActive(i),
                  r.submenu ? sub?.id !== r.id && openSub(r, !1) : (setSub(null), setSubPos(null)));
              },
              onClick: () => run(r),
              children: [
                p.jsx("span", {
                  className: "ctx-icon",
                  "aria-hidden": "true",
                  children: Icon && p.jsx(Icon, { size: 14 }),
                }),
                p.jsx("span", { className: "ctx-label", children: r.label }),
                r.shortcut && p.jsx("span", { className: "ctx-shortcut", children: r.shortcut }),
                r.submenu &&
                  p.jsx("span", {
                    className: "ctx-arrow",
                    "aria-hidden": "true",
                    children: p.jsx(C1, { size: 12 }),
                  }),
              ],
            },
            r.id,
          );
        }),
      }),
      subRow &&
        subPos &&
        p.jsx("div", {
          ref: flyRef,
          className: "ctx-menu ctx-flyout",
          role: "menu",
          "aria-label": "Background color",
          style: { left: subPos.left, top: subPos.top, visibility: subPos.ready ? "visible" : "hidden" },
          onContextMenu: (e) => e.preventDefault(),
          onMouseEnter: () => setActive(rows.indexOf(subRow)),
          children: p.jsx(Af, {
            label: "Background color",
            value: bg,
            onChange: (c) => {
              (close(), st.setBackground(c));
            },
            noneOption: {
              selected: bg === null,
              onSelect: () => {
                (close(), st.setBackground(null));
              },
              label: "Transparent",
            },
          }),
        }),
    ],
  });
}

// Serif and Sans Serif are bundled as vector glyph outlines (Crimson Text Bold, Montserrat Bold;
// SIL Open Font License) so text looks identical on every device and exports as true outlines.
// Cursive uses the device's own script font (no openly licensed script font is bundled yet).
const ssFontData = { serif: /*@FONT_SERIF@*/ null, sans: /*@FONT_SANS@*/ null };
const ssFonts = {
  serif: { label: "Serif", family: '"Crimson Text", Georgia, "Times New Roman", serif', weight: 700, outline: "Crimson Text Bold" },
  sans: { label: "Sans Serif", family: 'Montserrat, "Helvetica Neue", Arial, sans-serif', weight: 700, outline: "Montserrat Bold" },
  cursive: {
    label: "Cursive",
    family: '"Snell Roundhand", "Segoe Script", "Brush Script MT", "Apple Chancery", "URW Chancery L", cursive',
    weight: 400,
  },
};
const ssTypeIcon = ye({
    name: "type",
    size: 24,
    node: [
      ["path", { d: "M4 7V4h16v3", key: "a" }],
      ["path", { d: "M9 20h6", key: "b" }],
      ["path", { d: "M12 4v16", key: "c" }],
    ],
  }),
  ssImageIcon = ye({
    name: "image",
    size: 24,
    node: [
      ["rect", { width: "18", height: "18", x: "3", y: "3", rx: "2", ry: "2", key: "a" }],
      ["circle", { cx: "9", cy: "9", r: "2", key: "b" }],
      ["path", { d: "m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21", key: "c" }],
    ],
  });
function ssDisplayText(n) {
  return n.allCaps ? n.text.toUpperCase() : n.text;
}
function ssFontCss(n) {
  const f = ssFonts[n.font] ?? ssFonts.sans;
  return { family: f.family, weight: f.weight };
}
const ssMeasureCache = new Map();
let ssMeasureCtx = null;
const ssOutlineCache = new Map();
// Vector outline of a text object at its font size: baseline at y = 0, pen starts at x = 0.
// v6: Arc bends the baseline into a circular arc (each glyph rotated to the curve, spacing kept along
// the baseline); Chunky expands the letterforms outward with round corners (extra tracking keeps
// letters apart). Both are live: the original text, font and size are never changed.
const ssArcMax = Math.PI, // 100% arc = half circle
  ssChunkMax = 0.065; // 100% chunky = this many ems added on every side of each stroke
function ssTextOutline(n) {
  const f = ssFontData[n.font],
    t = ssDisplayText(n);
  if (!f || !t) return null;
  for (const ch of t) if (!f.glyphs[ch]) return null;
  const arc = Math.max(-1, Math.min(1, n.arc || 0)),
    chunk = Math.max(0, Math.min(1, n.chunky || 0)),
    // while a slider is being dragged Chunky is computed at a lighter resolution (fast preview)
    draft = chunk > 0 && !!F.getState().gestureBase,
    key = `${n.font}|${n.fontSize}|${t}|${arc.toFixed(3)}|${chunk.toFixed(3)}${draft ? "|draft" : ""}`;
  let r = ssOutlineCache.get(key);
  if (r) return r;
  const s = n.fontSize / f.upm,
    grow = chunk * ssChunkMax * n.fontSize,
    track = grow * 1.1,
    gl = [];
  let x = 0,
    prev = "";
  for (const ch of t) {
    const [adv, path, bb] = f.glyphs[ch];
    prev && f.kern[prev + ch] && (x += f.kern[prev + ch] * s);
    (gl.push({ x, adv: adv * s, path, bb }), (x += adv * s + track), (prev = ch));
  }
  const total = Math.max(1e-6, x - track),
    curved = Math.abs(arc) >= 0.002;
  let d = "",
    x0 = 1 / 0,
    y0 = 1 / 0,
    x1 = -1 / 0,
    y1 = -1 / 0;
  if (!curved) {
    for (const g of gl) {
      if (g.path) {
        let k = 0;
        d += g.path.replace(/-?\d+(?:\.\d+)?/g, (v) => ssFmt(k++ % 2 === 0 ? g.x + v * s : v * s));
      }
      g.bb && ((x0 = Math.min(x0, g.x + g.bb[0] * s)), (y0 = Math.min(y0, g.bb[1] * s)), (x1 = Math.max(x1, g.x + g.bb[2] * s)), (y1 = Math.max(y1, g.bb[3] * s)));
    }
  } else {
    const th = arc * ssArcMax,
      R = total / Math.abs(th),
      sg = Math.sign(arc);
    for (const g of gl) {
      if (!g.path) continue;
      const cx = g.x + g.adv / 2,
        phi = (cx - total / 2) / R,
        co = Math.cos(sg * phi),
        si = Math.sin(sg * phi),
        Px = total / 2 + R * Math.sin(phi),
        Py = sg * R * (1 - Math.cos(phi));
      d += g.path.replace(/(-?\d+(?:\.\d+)?)\s*,?\s*(-?\d+(?:\.\d+)?)/g, (_, a, b) => {
        const u = g.x + a * s - cx,
          v = b * s;
        return ssFmt(Px + u * co - v * si) + " " + ssFmt(Py + u * si + v * co);
      });
    }
  }
  if (d && (curved || grow > 0)) {
    let bb = ssPathBounds(d);
    grow > 0 && ((d = ssDilatePath(d, grow, bb, draft ? 3e5 : 1.6e6)), (bb = ssPathBounds(d)));
    ((x0 = bb.x0), (y0 = bb.y0), (x1 = bb.x1), (y1 = bb.y1));
  }
  x0 === 1 / 0 && ((x0 = 0), (x1 = Math.max(x, n.fontSize * 0.3)), (y0 = -n.fontSize * 0.75), (y1 = n.fontSize * 0.2));
  r = { d, x0, y0, x1, y1 };
  return (ssOutlineCache.size > 500 && ssOutlineCache.clear(), ssOutlineCache.set(key, r), r);
}
function ssMeasureText(n) {
  const ol = ssTextOutline(n);
  if (ol) return { w: Math.max(1, ol.x1 - ol.x0), h: Math.max(1, ol.y1 - ol.y0), left: -ol.x0, asc: -ol.y0 };
  const t = ssDisplayText(n) || " ",
    { family: fam, weight: wt } = ssFontCss(n),
    key = `${n.font}|${n.fontSize}|${t}`;
  let r = ssMeasureCache.get(key);
  if (r) return r;
  ssMeasureCtx || (ssMeasureCtx = document.createElement("canvas").getContext("2d"));
  ssMeasureCtx.font = `${wt} ${n.fontSize}px ${fam}`;
  const m = ssMeasureCtx.measureText(t),
    left = m.actualBoundingBoxLeft ?? 0,
    right = m.actualBoundingBoxRight ?? m.width,
    asc = m.actualBoundingBoxAscent ?? n.fontSize * 0.75,
    desc = m.actualBoundingBoxDescent ?? n.fontSize * 0.2;
  let w = left + right,
    h = asc + desc;
  // Whitespace-only strings have no ink: fall back to the advance width and a nominal line height.
  if (!(w > 0.5) || !(h > 0.5))
    ((w = Math.max(m.width, n.fontSize * 0.3)), (h = n.fontSize * 0.95), (r = { w, h, left: 0, asc: n.fontSize * 0.75 }));
  else r = { w, h, left, asc };
  return (ssMeasureCache.size > 2e3 && ssMeasureCache.clear(), ssMeasureCache.set(key, r), r);
}
// Recompute a text node's box after its text/font/size/caps change, keeping any stretch the user applied.
function ssRetext(n, patch) {
  const old = ssMeasureText(n),
    next = { ...n, ...patch },
    sx = n.width / old.w,
    sy = n.height / old.h,
    m = ssMeasureText(next);
  if (patch.fontSize !== void 0) {
    const k = sx / sy;
    return { ...next, width: Math.max(1, m.w * k), height: Math.max(1, m.h) };
  }
  return { ...next, width: Math.max(1, m.w * sx), height: Math.max(1, m.h * sy) };
}
function ssEffectiveFontSize(n) {
  return n.fontSize * (n.height / ssMeasureText(n).h);
}
function ssEscape(t) {
  return String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
function ssTextLayout(n) {
  const m = ssMeasureText(n);
  return {
    sx: n.width / m.w,
    sy: n.height / m.h,
    x: -m.w / 2 + m.left,
    y: -m.h / 2 + m.asc,
    ...ssFontCss(n),
  };
}
function ssLeafSvgString(n) {
  if (n.type === "shape") return I_(n);
  if (n.type === "image")
    return `<g transform="${If(n)}" opacity="${n.opacity}"><image href="${n.src}" xlink:href="${n.src}" x="${-n.width / 2}" y="${-n.height / 2}" width="${n.width}" height="${n.height}" preserveAspectRatio="none"/></g>`;
  if (n.type === "text") {
    const L = ssTextLayout(n);
    const ol = ssTextOutline(n);
    if (ol)
      return `<g transform="${If(n)}"${n.opacity < 1 ? ` opacity="${n.opacity}"` : ""}><path transform="scale(${ssFmt(L.sx * 1e4) / 1e4} ${ssFmt(L.sy * 1e4) / 1e4}) translate(${ssFmt(L.x)} ${ssFmt(L.y)})" d="${ol.d}" fill="${pc(n.color)}"/></g>`;
    return `<g transform="${If(n)}" opacity="${n.opacity}"><g transform="scale(${L.sx} ${L.sy})"><text x="${L.x}" y="${L.y}" font-family="${ssEscape(L.family)}" font-weight="${L.weight}" font-size="${n.fontSize}" fill="${pc(n.color)}" xml:space="preserve">${ssEscape(ssDisplayText(n))}</text></g></g>`;
  }
  return "";
}
function SsLeaf({ n, locked: lk, thumb }) {
  if (n.type === "shape") return thumb ? null : p.jsx(sS, { s: n, locked: lk });
  const hit =
    !thumb &&
    p.jsx("rect", {
      "data-id": n.id,
      x: -n.width / 2,
      y: -n.height / 2,
      width: n.width,
      height: n.height,
      fill: "transparent",
      pointerEvents: lk ? "none" : "all",
    });
  if (n.type === "image")
    return p.jsxs("g", {
      transform: If(n),
      opacity: n.opacity,
      children: [
        p.jsx("image", {
          href: n.src,
          x: -n.width / 2,
          y: -n.height / 2,
          width: n.width,
          height: n.height,
          preserveAspectRatio: "none",
          pointerEvents: "none",
        }),
        hit,
      ],
    });
  return p.jsx(SsTextLeaf, { n, hit });
}
// Text leaf subscribes to the gesture flag so a draft-quality Chunky preview is redrawn at full
// quality as soon as the slider is released.
function SsTextLeaf({ n, hit }) {
  (F((x) => (n.chunky ? !!x.gestureBase : !1)));
  const L = ssTextLayout(n);
  return p.jsxs("g", {
    transform: If(n),
    opacity: n.opacity,
    children: [
      p.jsx("g", {
        transform: `scale(${L.sx} ${L.sy})`,
        pointerEvents: "none",
        children: ssTextOutline(n)
          ? p.jsx("path", { d: ssTextOutline(n).d, transform: `translate(${L.x} ${L.y})`, fill: pc(n.color), "data-text": ssDisplayText(n) })
          : p.jsx("text", {
          "data-text": ssDisplayText(n),
          x: L.x,
          y: L.y,
          fontFamily: L.family,
          fontWeight: L.weight,
          fontSize: n.fontSize,
          fill: pc(n.color),
          style: { whiteSpace: "pre" },
          children: ssDisplayText(n),
        }),
      }),
      hit,
    ],
  });
}

// ---- Visible bounds (geometry + outline), used by Align and Distribute ----
const ssPathPtsCache = new Map();
function ssPathPoints(d) {
  let pts = ssPathPtsCache.get(d);
  if (pts) return pts;
  pts = [];
  const toks = d.match(/[MLCZ]|-?\d*\.?\d+(?:e-?\d+)?/gi) ?? [];
  let i = 0,
    cx = 0,
    cy = 0,
    cmd = "";
  const num = () => parseFloat(toks[i++]);
  while (i < toks.length) {
    /[MLCZ]/i.test(toks[i]) && (cmd = toks[i++].toUpperCase());
    if (cmd === "Z") continue;
    if (cmd === "M" || cmd === "L") ((cx = num()), (cy = num()), pts.push([cx, cy]));
    else if (cmd === "C") {
      const x1 = num(),
        y1 = num(),
        x2 = num(),
        y2 = num(),
        x = num(),
        y = num();
      for (let k = 1; k <= 16; k++) {
        const t = k / 16,
          u = 1 - t;
        pts.push([
          u * u * u * cx + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t * x,
          u * u * u * cy + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t * y,
        ]);
      }
      ((cx = x), (cy = y));
    } else i++;
  }
  return (ssPathPtsCache.size > 2e3 && ssPathPtsCache.clear(), ssPathPtsCache.set(d, pts), pts);
}
function ssLeafBounds(n, layers) {
  let pts,
    pad = 0;
  if (n.type === "shape") {
    const px = ssPixFor(n, layers);
    pts = ssPathPoints(px ? px.fill + px.stroke : Ff(n, layers));
    const st = Wf(n);
    st.stroke !== "none" && !px && (pad = st.strokeWidth / 2);
  } else
    pts = [
      [-n.width / 2, -n.height / 2],
      [n.width / 2, -n.height / 2],
      [n.width / 2, n.height / 2],
      [-n.width / 2, n.height / 2],
    ];
  const fx = n.flipX ? -1 : 1,
    fy = n.flipY ? -1 : 1,
    r = (n.rotation * Math.PI) / 180,
    c = Math.cos(r),
    s = Math.sin(r);
  let a = 1 / 0,
    b = 1 / 0,
    e = -1 / 0,
    g = -1 / 0;
  for (const [px, py] of pts) {
    const x = px * fx,
      y = py * fy,
      X = n.x + x * c - y * s,
      Y = n.y + x * s + y * c;
    (X < a && (a = X), Y < b && (b = Y), X > e && (e = X), Y > g && (g = Y));
  }
  return a === 1 / 0 ? null : { x: a - pad, y: b - pad, w: e - a + 2 * pad, h: g - b + 2 * pad };
}
function ssVisibleBounds(layers, ids) {
  let a = 1 / 0,
    b = 1 / 0,
    e = -1 / 0,
    g = -1 / 0;
  for (const n of da(layers, ids)) {
    if (!n.visible) continue;
    const r = ssLeafBounds(n, layers);
    r && ((a = Math.min(a, r.x)), (b = Math.min(b, r.y)), (e = Math.max(e, r.x + r.w)), (g = Math.max(g, r.y + r.h)));
  }
  if (a === 1 / 0) return Wn(layers, ids);
  return { x: a, y: b, w: e - a, h: g - b };
}

// ---- Image import ----
const ssImageTypes = ["image/png", "image/jpeg", "image/webp"],
  ssMaxImageSide = 2048,
  ssMaxImageBytes = 1.5 * 1024 * 1024;
function ssReadAsDataURL(file) {
  return new Promise((ok, bad) => {
    const r = new FileReader();
    ((r.onload = () => ok(String(r.result))), (r.onerror = () => bad(r.error)), r.readAsDataURL(file));
  });
}
function ssLoadImage(src) {
  return new Promise((ok, bad) => {
    const i = new Image();
    ((i.onload = () => ok(i)), (i.onerror = () => bad(new Error("decode"))), (i.src = src));
  });
}
async function ssPrepareImage(file) {
  const type = (file.type || "").toLowerCase();
  if (!ssImageTypes.includes(type)) throw new Error("Only PNG, JPG and WebP images are supported.");
  let src = await ssReadAsDataURL(file),
    img;
  try {
    img = await ssLoadImage(src);
  } catch {
    throw new Error("This image could not be read. It may be damaged.");
  }
  let w = img.naturalWidth,
    h = img.naturalHeight;
  if (!w || !h) throw new Error("This image has no size.");
  if (Math.max(w, h) > ssMaxImageSide || file.size > ssMaxImageBytes) {
    // Downscale/re-encode locally so projects stay small; transparency is kept for PNG/WebP.
    const k = Math.min(1, ssMaxImageSide / Math.max(w, h));
    ((w = Math.max(1, Math.round(w * k))), (h = Math.max(1, Math.round(h * k))));
    const cv = document.createElement("canvas");
    ((cv.width = w), (cv.height = h));
    const cx = cv.getContext("2d");
    ((cx.imageSmoothingQuality = "high"), cx.drawImage(img, 0, 0, w, h));
    if (type === "image/jpeg") src = cv.toDataURL("image/jpeg", 0.9);
    else {
      const webp = cv.toDataURL("image/webp", 0.92);
      src = webp.startsWith("data:image/webp") ? webp : cv.toDataURL("image/png");
    }
  }
  return { src, w, h, name: (file.name || "Image").replace(/\.[^.]+$/, "").slice(0, 60) || "Image" };
}
function ssPickImage() {
  if (!ic(() => F.getState(), 1, 1)) return;
  const inp = document.createElement("input");
  ((inp.type = "file"),
    (inp.accept = "image/png,image/jpeg,image/webp,.png,.jpg,.jpeg,.webp"),
    (inp.style.display = "none"),
    (inp.onchange = async () => {
      const file = inp.files?.[0];
      if ((inp.remove(), !file)) return;
      try {
        const r = await ssPrepareImage(file);
        F.getState().addImage(r);
      } catch (e) {
        F.getState().showToast(e?.message || "This image could not be added.");
      }
    }),
    document.body.appendChild(inp),
    inp.click());
}

// ---- Grid: 64 x 64 across the artboard ----
const ssGridDivisions = 32;
function ssGridPath() {
  let d = "";
  for (let i = 1; i < ssGridDivisions; i++) {
    const v = ht((nt * i) / ssGridDivisions);
    d += `M${v} 0V${nt}M0 ${v}H${nt}`;
  }
  return d;
}
const ssGridD = ssGridPath();

// ---- Properties: Text section ----
function SsTextProps({ nodes, ids }) {
  const st = F.getState(),
    one = nodes.length === 1 ? nodes[0] : null,
    inputRef = se.useRef(null),
    font = sa(nodes, (n) => n.font),
    caps = sa(nodes, (n) => n.allCaps),
    color = sa(nodes, (n) => n.color),
    size = sa(nodes, (n) => Math.round(ssEffectiveFontSize(n))),
    textIds = nodes.map((n) => n.id),
    edit = (fn, live = !1) => st.updateShapes(textIds, (n) => (n.type === "text" ? fn(n) : n), live);
  se.useEffect(() => {
    const h = () => {
      const el = inputRef.current;
      el && (el.focus(), el.select());
    };
    return (window.addEventListener("ss-edit-text", h), () => window.removeEventListener("ss-edit-text", h));
  }, []);
  return p.jsxs("section", {
    className: "prop-section",
    children: [
      p.jsx("div", { className: "section-title", children: "Text" }),
      one &&
        p.jsx("input", {
          ref: inputRef,
          className: "text-input",
          type: "text",
          value: one.text,
          maxLength: 200,
          "aria-label": "Edit text",
          placeholder: "Type a headline",
          onChange: (e) => {
            const v = e.target.value;
            if (!v) return;
            edit((n) => {
              const next = ssRetext(n, { text: v });
              return n.name === n.text.slice(0, 60) ? { ...next, name: v.slice(0, 60) } : next;
            }, !0);
          },
          onBlur: () => F.getState().endGesture(),
          onKeyDown: (e) => {
            (e.key === "Enter" || e.key === "Escape") && e.currentTarget.blur();
          },
        }),
      p.jsx("div", {
        className: "seg",
        role: "radiogroup",
        "aria-label": "Font",
        children: Object.entries(ssFonts).map(([k, f]) =>
          p.jsx(
            "button",
            {
              type: "button",
              role: "radio",
              "aria-checked": font === k,
              className: `seg-btn ${font === k ? "is-on" : ""}`,
              style: { fontFamily: f.family, fontWeight: f.weight },
              onClick: () => edit((n) => ssRetext(n, { font: k })),
              children: f.label,
            },
            k,
          ),
        ),
      }),
      p.jsxs("div", {
        className: "field-row",
        children: [
          p.jsx("div", { className: "text-size", children: p.jsx(Ml, {
            label: "Size",
            value: size,
            min: 4,
            max: 1000,
            suffix: "pt",
            tip: "Font size",
            onCommit: (v) => edit((n) => ssRetext(n, { fontSize: Math.max(4, Math.min(1000, v)) })),
          }) }),
          p.jsx("button", {
            type: "button",
            className: `btn caps-btn ${caps === !0 ? "is-on" : ""}`,
            "aria-pressed": caps === !0,
            "data-tip": "All caps (your original capitalisation is kept)",
            onClick: () => edit((n) => ssRetext(n, { allCaps: caps !== !0 })),
            children: "All Caps",
          }),
        ],
      }),
      p.jsx(Af, {
        label: "Text color",
        value: color,
        onChange: (c) => {
          (edit((n) => ({ ...n, color: c })), st.setNewStyle({ fill: { enabled: !0, color: c } }));
        },
      }),
    ],
  });
}
function SsAddRow() {
  const full = F((x) => ssTopCount(x.doc.layers) >= Mt);
  return p.jsxs("div", {
    className: "add-row",
    children: [
      p.jsxs("button", {
        type: "button",
        className: "btn add-btn",
        "aria-disabled": full,
        "data-tip": full ? "Layer limit reached" : "Add a headline or short phrase",
        onClick: () => F.getState().addText(),
        children: [p.jsx(ssTypeIcon, { size: 14 }), "Add Text"],
      }),
      p.jsxs("button", {
        type: "button",
        className: "btn add-btn",
        "aria-disabled": full,
        "data-tip": full ? "Layer limit reached" : "PNG, JPG or WebP from your device",
        onClick: ssPickImage,
        children: [p.jsx(ssImageIcon, { size: 14 }), "Add Image"],
      }),
    ],
  });
}

const ssLibData = /*@SHAPE_LIBRARY@*/ null;
// ---- Universal Rounded Edges engine ----
// Geometry is stored once (normalized 0..1 subpaths of line / cubic segments) and the rounded
// version is always derived from that original, never from a previously rounded result.
const ssCornerMinAngle = (6 * Math.PI) / 180;
function ssSegLen(p, g) {
  if (g.length === 2) return Math.hypot(g[0] - p[0], g[1] - p[1]);
  let l = 0,
    q = p;
  for (let k = 1; k <= 16; k++) {
    const t = k / 16,
      u = 1 - t,
      r = [
        u * u * u * p[0] + 3 * u * u * t * g[0] + 3 * u * t * t * g[2] + t * t * t * g[4],
        u * u * u * p[1] + 3 * u * u * t * g[1] + 3 * u * t * t * g[3] + t * t * t * g[5],
      ];
    ((l += Math.hypot(r[0] - q[0], r[1] - q[1])), (q = r));
  }
  return l;
}
function ssUnit(x, y) {
  const l = Math.hypot(x, y);
  return l < 1e-12 ? null : [x / l, y / l];
}
function ssStartTan(p, g) {
  if (g.length === 2) return ssUnit(g[0] - p[0], g[1] - p[1]);
  return ssUnit(g[0] - p[0], g[1] - p[1]) || ssUnit(g[2] - p[0], g[3] - p[1]) || ssUnit(g[4] - p[0], g[5] - p[1]);
}
function ssEndTan(p, g) {
  if (g.length === 2) return ssUnit(g[0] - p[0], g[1] - p[1]);
  return ssUnit(g[4] - g[2], g[5] - g[3]) || ssUnit(g[4] - g[0], g[5] - g[1]) || ssUnit(g[4] - p[0], g[5] - p[1]);
}
// Cubic helpers
function ssCubicAt(p, g, t) {
  const u = 1 - t;
  return [
    u * u * u * p[0] + 3 * u * u * t * g[0] + 3 * u * t * t * g[2] + t * t * t * g[4],
    u * u * u * p[1] + 3 * u * u * t * g[1] + 3 * u * t * t * g[3] + t * t * t * g[5],
  ];
}
function ssCubicSplit(p, g, t) {
  // returns [left, right] as {p, g}
  const L = (a, b) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t],
    P1 = [g[0], g[1]],
    P2 = [g[2], g[3]],
    P3 = [g[4], g[5]],
    a = L(p, P1),
    b = L(P1, P2),
    c = L(P2, P3),
    d = L(a, b),
    e = L(b, c),
    f = L(d, e);
  return [
    { p, g: [a[0], a[1], d[0], d[1], f[0], f[1]] },
    { p: f, g: [e[0], e[1], c[0], c[1], P3[0], P3[1]] },
  ];
}
function ssParamAtLength(p, g, s, total) {
  if (s <= 0) return 0;
  if (s >= total) return 1;
  let acc = 0,
    q = p;
  const N = 32;
  for (let k = 1; k <= N; k++) {
    const t = k / N,
      r = ssCubicAt(p, g, t),
      l = Math.hypot(r[0] - q[0], r[1] - q[1]);
    if (acc + l >= s) return (k - 1) / N + ((s - acc) / (l || 1)) / N;
    ((acc += l), (q = r));
  }
  return 1;
}
// Sub-segment of a segment between arc-length positions a (from start) and b (from start)
function ssSubSeg(p, g, len, a, b) {
  const end = g.slice(-2);
  if (g.length === 2) {
    const k0 = len ? a / len : 0,
      k1 = len ? b / len : 1,
      P = [p[0] + (end[0] - p[0]) * k0, p[1] + (end[1] - p[1]) * k0],
      Q = [p[0] + (end[0] - p[0]) * k1, p[1] + (end[1] - p[1]) * k1];
    return { p: P, g: [Q[0], Q[1]] };
  }
  const t1 = ssParamAtLength(p, g, b, len);
  let seg = t1 < 1 ? ssCubicSplit(p, g, t1)[0] : { p, g };
  const t0 = ssParamAtLength(p, g, a, len);
  if (t0 > 0) {
    const tt = t1 > 0 ? t0 / t1 : 0;
    seg = ssCubicSplit(seg.p, seg.g, Math.min(1, Math.max(0, tt)))[1];
  }
  return seg;
}
const ssFmt = (v) => Math.round(v * 100) / 100;
function ssSegToD(g) {
  return g.length === 2
    ? `L${ssFmt(g[0])} ${ssFmt(g[1])}`
    : `C${ssFmt(g[0])} ${ssFmt(g[1])} ${ssFmt(g[2])} ${ssFmt(g[3])} ${ssFmt(g[4])} ${ssFmt(g[5])}`;
}
// Scale normalized subpaths to a W x H box centred on the origin, as closed segment loops.
function ssScaleSubs(subs, W, H) {
  const X = (v) => (v - 0.5) * W,
    Y = (v) => (v - 0.5) * H;
  return subs.map((sp) => {
    const s = [X(sp.s[0]), Y(sp.s[1])],
      g = sp.g.map((q) => (q.length === 2 ? [X(q[0]), Y(q[1])] : [X(q[0]), Y(q[1]), X(q[2]), Y(q[3]), X(q[4]), Y(q[5])]));
    // close explicitly and drop zero-length segments
    const last = g.length ? g[g.length - 1].slice(-2) : s;
    Math.hypot(last[0] - s[0], last[1] - s[1]) > 1e-9 && g.push([s[0], s[1]]);
    const out = [];
    let cur = s;
    for (const q of g) {
      const e = q.slice(-2),
        deg = q.length === 2 ? Math.hypot(e[0] - cur[0], e[1] - cur[1]) < 1e-9 : ssSegLen(cur, q) < 1e-9;
      deg || (out.push(q), (cur = e));
    }
    return { s, g: out };
  });
}
function ssPlainD(subs) {
  let d = "";
  for (const sp of subs) {
    if (!sp.g.length) continue;
    d += `M${ssFmt(sp.s[0])} ${ssFmt(sp.s[1])}`;
    for (const q of sp.g) d += ssSegToD(q);
    d += "Z";
  }
  return d;
}
function ssSegInfo(p, g) {
  return { p, g, len: ssSegLen(p, g), ta: ssStartTan(p, g), tb: ssEndTan(p, g) };
}
const ssAngle = (a, b) => (a && b ? Math.acos(Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1]))) : 0);
// Collapse tiny built-in corner fillets (short, sharply turning runs between longer segments) into
// a sharp vertex at the intersection of the neighbouring tangents, remembering the original fillet size.
function ssCollapseMicro(segs, microLen) {
  const n = segs.length,
    micro = segs.map((s) => s.len < microLen),
    used = new Array(n).fill(!1),
    out = [],
    minTrim = new Map();
  if (micro.every(Boolean) || !micro.some(Boolean)) return { segs, minTrim };
  // find runs of micro segments bounded by non-micro segments
  const runs = [];
  for (let i = 0; i < n; i++) {
    if (!micro[i] || micro[(i - 1 + n) % n]) continue;
    let j = i,
      L = 0;
    while (micro[j % n] && j - i < n) ((L += segs[j % n].len), j++);
    runs.push({ a: i, b: j - 1, L });
  }
  const collapse = new Map();
  for (const r of runs) {
    if (r.L > microLen * 1.5) continue;
    const prev = segs[(r.a - 1 + n) % n],
      next = segs[(r.b + 1) % n],
      A = prev.g.slice(-2),
      B = next.p,
      ta = prev.tb,
      tb = next.ta;
    if (!ta || !tb || ssAngle(ta, tb) < (25 * Math.PI) / 180) continue;
    // intersect A + t*ta with B - s*tb
    const den = ta[0] * tb[1] - ta[1] * tb[0];
    if (Math.abs(den) < 1e-6) continue;
    const dx = B[0] - A[0],
      dy = B[1] - A[1],
      t = (dx * tb[1] - dy * tb[0]) / den,
      u = (ta[0] * dy - ta[1] * dx) / den;
    if (!(t >= -1e-9 && u >= -1e-9) || t > 3 * microLen || u > 3 * microLen) continue;
    const V = [A[0] + ta[0] * t, A[1] + ta[1] * t];
    for (let k = r.a; k <= r.b; k++) used[k % n] = !0;
    collapse.set(r.a % n, { A, V, B, d0: Math.max(t, u) });
  }
  if (!collapse.size) return { segs, minTrim };
  for (let i = 0; i < n; i++) {
    const c = collapse.get(i);
    if (c) {
      Math.hypot(c.V[0] - c.A[0], c.V[1] - c.A[1]) > 1e-9 && out.push(ssSegInfo(c.A, [c.V[0], c.V[1]]));
      minTrim.set(out.length, c.d0); // vertex at the start of the next pushed segment is V
      Math.hypot(c.B[0] - c.V[0], c.B[1] - c.V[1]) > 1e-9 && out.push(ssSegInfo(c.V, [c.B[0], c.B[1]]));
    }
    used[i] || out.push(segs[i]);
  }
  // re-key minTrim to vertex indices of the new list (vertex k = start of out[k])
  const fixed = new Map();
  for (const [k, d0] of minTrim) fixed.set(k % out.length, d0);
  return { segs: out, minTrim: fixed };
}
// Point and forward tangent at arc-length position s along a chain of segments.
function ssChainAt(chain, s) {
  let acc = 0;
  for (const c of chain) {
    if (s <= acc + c.len || c === chain[chain.length - 1]) {
      const loc = Math.max(0, Math.min(c.len, s - acc));
      if (c.g.length === 2) {
        const k = c.len ? loc / c.len : 0,
          e = c.g;
        return { pt: [c.p[0] + (e[0] - c.p[0]) * k, c.p[1] + (e[1] - c.p[1]) * k], tan: c.ta };
      }
      const t = ssParamAtLength(c.p, c.g, loc, c.len),
        pt = ssCubicAt(c.p, c.g, t),
        h = 1e-4,
        q = ssCubicAt(c.p, c.g, Math.min(1, t + h)),
        r = ssCubicAt(c.p, c.g, Math.max(0, t - h));
      return { pt, tan: ssUnit(q[0] - r[0], q[1] - r[1]) || c.ta };
    }
    acc += c.len;
  }
  const c = chain[chain.length - 1];
  return { pt: c.g.slice(-2), tan: c.tb };
}
function ssChainPart(chain, a, b) {
  let acc = 0,
    d = "";
  for (const c of chain) {
    const s0 = acc,
      s1 = acc + c.len;
    acc = s1;
    if (s1 <= a + 1e-9 || s0 >= b - 1e-9) continue;
    const lo = Math.max(0, a - s0),
      hi = Math.min(c.len, b - s0);
    if (hi - lo < 1e-6) continue;
    d += ssSegToD(lo <= 1e-9 && hi >= c.len - 1e-9 ? c.g : ssSubSeg(c.p, c.g, c.len, lo, hi).g);
  }
  return d;
}
function ssFillet(A, ta, B, tb) {
  const chord = Math.hypot(B[0] - A[0], B[1] - A[1]);
  if (chord < 1e-9) return "";
  let phi = ssAngle(ta, tb);
  phi < 1e-3 && (phi = 1e-3);
  const R = chord / (2 * Math.sin(phi / 2)),
    h = Math.min((4 / 3) * Math.tan(phi / 4) * R, chord * 1.2);
  return `C${ssFmt(A[0] + ta[0] * h)} ${ssFmt(A[1] + ta[1] * h)} ${ssFmt(B[0] - tb[0] * h)} ${ssFmt(B[1] - tb[1] * h)} ${ssFmt(B[0])} ${ssFmt(B[1])}`;
}
// Arc length (up to cap) from one end of a chain over which the tangent stays within ~32 degrees of
// the tangent at that end.
const ssRunAngle = (32 * Math.PI) / 180,
  ssMaxShare = 0.72;
function ssStraightRun(chain, fromStart, cap) {
  const segs = fromStart ? chain : [...chain].reverse(),
    ref = fromStart ? chain[0].ta : chain[chain.length - 1].tb;
  if (!ref) return 0;
  let acc = 0;
  for (const c of segs) {
    if (c.g.length === 2) {
      if (ssAngle(ref, c.ta) > ssRunAngle) return acc;
      if ((acc += c.len) >= cap) return cap;
      continue;
    }
    const N = 24;
    let prevPt = fromStart ? c.p : c.g.slice(-2);
    for (let k = 1; k <= N; k++) {
      const t = fromStart ? k / N : 1 - k / N,
        pt = ssCubicAt(c.p, c.g, t),
        tan = ssUnit((pt[0] - prevPt[0]) * (fromStart ? 1 : -1), (pt[1] - prevPt[1]) * (fromStart ? 1 : -1));
      if (tan && ssAngle(ref, tan) > ssRunAngle) return acc;
      acc += Math.hypot(pt[0] - prevPt[0], pt[1] - prevPt[1]);
      if (acc >= cap) return cap;
      prevPt = pt;
    }
  }
  return Math.min(acc, cap);
}
// Radius of curvature at the start (atStart) or end of a segment; Infinity for straight lines.
function ssCurvRadius(c, atStart) {
  if (c.g.length === 2) return 1 / 0;
  const P0 = c.p,
    P1 = [c.g[0], c.g[1]],
    P2 = [c.g[2], c.g[3]],
    P3 = [c.g[4], c.g[5]],
    d1 = atStart ? [3 * (P1[0] - P0[0]), 3 * (P1[1] - P0[1])] : [3 * (P3[0] - P2[0]), 3 * (P3[1] - P2[1])],
    d2 = atStart
      ? [6 * (P2[0] - 2 * P1[0] + P0[0]), 6 * (P2[1] - 2 * P1[1] + P0[1])]
      : [6 * (P3[0] - 2 * P2[0] + P1[0]), 6 * (P3[1] - 2 * P2[1] + P1[1])],
    cr = Math.abs(d1[0] * d2[1] - d1[1] * d2[0]),
    sp = Math.hypot(d1[0], d1[1]);
  return sp < 1e-9 ? 1 / 0 : cr < 1e-12 ? 1 / 0 : (sp * sp * sp) / cr;
}
function ssCurvRadiusAt(p, g, t) {
  const u = 1 - t,
    d1 = [
      3 * u * u * (g[0] - p[0]) + 6 * u * t * (g[2] - g[0]) + 3 * t * t * (g[4] - g[2]),
      3 * u * u * (g[1] - p[1]) + 6 * u * t * (g[3] - g[1]) + 3 * t * t * (g[5] - g[3]),
    ],
    d2 = [6 * u * (g[2] - 2 * g[0] + p[0]) + 6 * t * (g[4] - 2 * g[2] + g[0]), 6 * u * (g[3] - 2 * g[1] + p[1]) + 6 * t * (g[5] - 2 * g[3] + g[1])],
    cr = Math.abs(d1[0] * d2[1] - d1[1] * d2[0]),
    sp = Math.hypot(d1[0], d1[1]);
  return sp < 1e-9 || cr < 1e-12 ? 1 / 0 : (sp * sp * sp) / cr;
}
function ssSplitTightCurves(segs, tight) {
  const out = [];
  for (const c of segs) {
    if (c.g.length === 2) {
      out.push(c);
      continue;
    }
    let best = -1,
      bestR = tight;
    for (let k = 2; k <= 30; k++) {
      const t = k / 32,
        r = ssCurvRadiusAt(c.p, c.g, t);
      r < bestR && ((bestR = r), (best = t));
    }
    if (best < 0) {
      out.push(c);
      continue;
    }
    const [a, b] = ssCubicSplit(c.p, c.g, best);
    out.push(ssSegInfo(a.p, a.g), ssSegInfo(b.p, b.g));
  }
  return out;
}
function ssRoundedD(subs, W, H, frac, opts) {
  const S = ssScaleSubs(subs, W, H);
  if (!(frac > 0)) return ssPlainD(S);
  frac = Math.min(1, frac);
  // Built-in fillets shorter than this collapse to a corner before rounding. Custom geometry (Unite,
  // Subtract, Divide and bake results) uses a longer reach so earlier rounding can be softened again.
  const microLen = (opts?.soft ? 0.25 : 0.06) * Math.max(W, H);
  let d = "";
  for (const sp of S) {
    if (!sp.g.length) continue;
    let segs = [],
      cur = sp.s;
    for (const g of sp.g) (segs.push(ssSegInfo(cur, g)), (cur = g.slice(-2)));
    if (segs.length < 2) {
      d += ssPlainD([sp]);
      continue;
    }
    // Rectilinear outlines (pixelated or baked pixel art) keep every step: no micro-fillet collapse.
    const rect =
      opts?.rect ||
      (sp.g.every((g) => g.length === 2) && segs.every((sg) => sg.ta && (Math.abs(sg.ta[0]) < 1e-9 || Math.abs(sg.ta[1]) < 1e-9)));
    // split curves at interior points of very tight curvature (visually sharp tips drawn as one curve)
    rect || (segs = ssSplitTightCurves(segs, 0.022 * Math.max(W, H)));
    const col = rect ? { segs, minTrim: new Map() } : ssCollapseMicro(segs, microLen);
    segs = col.segs;
    const n = segs.length,
      tight = 0.022 * Math.max(W, H),
      isCorner = segs.map(
        (s, i) =>
          ssAngle(segs[(i - 1 + n) % n].tb, s.ta) > ssCornerMinAngle ||
          col.minTrim.has(i) ||
          Math.min(ssCurvRadius(segs[(i - 1 + n) % n], !1), ssCurvRadius(s, !0)) < tight,
      );
    if (!isCorner.some(Boolean)) {
      d += ssPlainD([sp]);
      continue;
    }
    // rotate so the first segment starts at a corner, then split into edges (smooth chains between corners)
    const first = isCorner.indexOf(!0),
      order = Array.from({ length: n }, (_, k) => (first + k) % n),
      edges = [];
    for (const i of order) (isCorner[i] && edges.push({ v: i, chain: [] }), edges[edges.length - 1].chain.push(segs[i]));
    for (const e of edges) e.len = e.chain.reduce((a, c) => a + c.len, 0);
    const m = edges.length,
      share = m === 1 ? 0.25 : 0.5,
      trim = edges.map((e, k) => {
        const prev = edges[(k - 1 + m) % m],
          // safe limit: never more than half an edge, and only along the part of each edge that
          // stays close to the corner's tangent (so curves keep their character)
          avail = Math.min(
            prev.len * share,
            e.len * share,
            ssStraightRun(prev.chain, !1, prev.len * share),
            ssStraightRun(e.chain, !0, e.len * share),
          ),
          // keep part of every edge at 100% so the silhouette stays recognisable
          // sharp spikes recede much further than right angles for the same trim, so scale the
          // limit by the corner angle (a 90-degree corner gets the full limit)
          phi = ssAngle(prev.chain[prev.chain.length - 1].tb, e.chain[0].ta),
          alpha = Math.max(0.05, Math.PI - phi),
          kAng = Math.min(1, 0.4142 / Math.tan(Math.PI / 4 - alpha / 4)),
          // pixel steps may round almost fully (100% turns a one-cell step into a soft bump)
          safe = avail * (rect ? 0.96 : ssMaxShare) * kAng,
          d0 = Math.min(avail, col.minTrim.get(e.v) ?? 0);
        return d0 >= safe ? d0 : d0 + frac * (safe - d0);
      });
    const startOf = (k) => ssChainAt(edges[k].chain, trim[k]);
    let p0 = startOf(0).pt;
    d += `M${ssFmt(p0[0])} ${ssFmt(p0[1])}`;
    for (let k = 0; k < m; k++) {
      const e = edges[k],
        nk = (k + 1) % m,
        a = trim[k],
        b = Math.max(a, e.len - trim[nk]);
      d += ssChainPart(e.chain, a, b);
      const end = ssChainAt(e.chain, b),
        nx = startOf(nk);
      d += ssFillet(end.pt, end.tan, nx.pt, nx.tan);
    }
    d += "Z";
  }
  return d;
}

// ===================== v3: custom shape library =====================
const ssCats = [
  { id: "basic", name: "Basic" },
  { id: "geometry", name: "Geometry" },
  { id: "stars", name: "Stars" },
  { id: "edges", name: "Edges" },
  { id: "complex", name: "Complex" },
  { id: "organic", name: "Organic" },
  { id: "repeats", name: "Repeats" },
  { id: "extra", name: "Extra" },
];
const ssLib = ssLibData.map((d) => ({
  id: d.id,
  name: d.name,
  category: d.cat,
  fillRule: "nonzero",
  geometry: { kind: "vec", aspect: d.aspect, subs: d.subpaths },
}));
for (const d of ssLib) l1.set(d.id, d);
// Normalised subpaths for any geometry kind (custom library, legacy polygons, legacy paths).
const ssSubsCache = new WeakMap();
function ssGeomSubs(geom) {
  let r = ssSubsCache.get(geom);
  if (r) return r;
  if (geom.kind === "vec") r = geom.subs;
  else if (geom.kind === "poly") r = geom.rings.map((ring) => ({ s: ring[0], g: ring.slice(1).map((p) => [p[0], p[1]]) }));
  else {
    r = [];
    let cur = null;
    for (const m of geom.segs)
      m.t === "M"
        ? ((cur = { s: [m.x, m.y], g: [] }), r.push(cur))
        : m.t === "L"
          ? cur?.g.push([m.x, m.y])
          : m.t === "C" && cur?.g.push([m.x1, m.y1, m.x2, m.y2, m.x, m.y]);
    r = r.filter((sp) => sp.g.length);
  }
  return (ssSubsCache.set(geom, r), r);
}

// ===================== v3: group letters =====================
function ssTagName(i) {
  let s = "";
  i++;
  while (i > 0) ((i--, (s = String.fromCharCode(65 + (i % 26)) + s)), (i = Math.floor(i / 26)));
  return s;
}
// Every group gets a letter (A, B, C ... Z, AA ...). Existing letters are kept; groups without one,
// or with a duplicate, get the first free letter. Returns the same array when nothing changes.
function ssAssignTags(layers) {
  const used = new Set(),
    need = [];
  const walk = (l) => {
    for (const n of l)
      if (n.type === "group") {
        n.tag && !used.has(n.tag) ? used.add(n.tag) : need.push(n.id);
        walk(n.children);
      }
  };
  walk(layers);
  if (!need.length) return layers;
  const give = new Map();
  let i = 0;
  for (const id of need) {
    while (used.has(ssTagName(i))) i++;
    const t = ssTagName(i);
    (used.add(t), give.set(id, t));
  }
  const map = (l) =>
    l.map((n) => (n.type !== "group" ? n : { ...n, ...(give.has(n.id) ? { tag: give.get(n.id) } : {}), children: map(n.children) }));
  return map(layers);
}

// ===================== v3: small shared controls =====================
function SsSlider({ label, value, min = 0, max = 100, suffix = "%", disabled, reason, onInput, onCommit }) {
  const end = () => F.getState().endGesture();
  return p.jsxs("div", {
    className: `ss-slider ${disabled ? "is-disabled" : ""}`,
    "data-tip": disabled ? reason : void 0,
    children: [
      p.jsx("input", {
        type: "range",
        min,
        max,
        step: 1,
        value: value ?? min,
        disabled,
        "aria-label": label,
        onChange: (e) => onInput(parseFloat(e.target.value)),
        onPointerUp: end,
        onKeyUp: end,
        onBlur: end,
      }),
      p.jsx(Ml, { label: "", value, min, max, suffix, disabled, tip: label, placeholder: disabled ? "" : "–", onCommit }),
    ],
  });
}
function SsGroup({ title, className = "", children }) {
  return p.jsxs("div", {
    className: `cp-group ${className}`,
    role: "group",
    "aria-label": title,
    children: [p.jsx("div", { className: "cp-title", children: title }), p.jsx("div", { className: "cp-body", children })],
  });
}

// ===================== v3: Control Panel (top) =====================
function SsTypeBar() {
  const doc = F((x) => x.doc),
    sel = F((x) => x.selection),
    st = F.getState(),
    textRef = se.useRef(null),
    ids = sel.filter((i) => !In(doc.layers, i)),
    leaves = da(doc.layers, ids),
    texts = leaves.filter((n) => n.type === "text"),
    oneText = texts.length === 1 ? texts[0] : null,
    textIds = texts.map((n) => n.id),
    editText = (fn, live = !1) => st.updateShapes(textIds, (n) => (n.type === "text" ? fn(n) : n), live),
    font = sa(texts, (n) => n.font),
    caps = sa(texts, (n) => n.allCaps),
    fsize = sa(texts, (n) => Math.round(ssEffectiveFontSize(n)));
  se.useEffect(() => {
    const h = () => {
      const el = textRef.current;
      el && !el.disabled && (el.focus(), el.select());
    };
    return (window.addEventListener("ss-edit-text", h), () => window.removeEventListener("ss-edit-text", h));
  }, []);
  return p.jsx("div", {
    className: "type-bar",
    role: "toolbar",
    "aria-label": "Type",
    children: p.jsxs(SsGroup, {
      title: "Type",
      className: `cp-type ${texts.length ? "" : "is-off"}`,
      children: [
          p.jsx("input", {
          ref: textRef,
          className: "cp-text",
          type: "text",
          maxLength: 200,
          "aria-label": "Edit text",
          disabled: !oneText,
          placeholder: texts.length > 1 ? "Multiple" : "Text",
          value: oneText ? oneText.text : "",
          "data-tip": oneText ? void 0 : texts.length > 1 ? "Select one text object to edit its words" : "Select a text object",
          onChange: (e) => {
            const v = e.target.value;
            v &&
              editText((n) => {
                const next = ssRetext(n, { text: v });
                return n.name === n.text.slice(0, 60) ? { ...next, name: v.slice(0, 60) } : next;
              }, !0);
          },
          onBlur: () => F.getState().endGesture(),
          onKeyDown: (e) => {
            (e.key === "Enter" || e.key === "Escape") && e.currentTarget.blur();
          },
        }),
        p.jsx("select", {
          className: "cp-font",
          "aria-label": "Font",
          disabled: !texts.length,
          value: font ?? "",
          style: font ? { fontFamily: ssFonts[font].family, fontWeight: ssFonts[font].weight } : void 0,
          onChange: (e) => editText((n) => ssRetext(n, { font: e.target.value })),
          children: [
            !font && p.jsx("option", { value: "", disabled: !0, children: texts.length ? "Mixed" : "Font" }, "x"),
            ...Object.entries(ssFonts).map(([k, f]) =>
              p.jsx("option", { value: k, style: { fontFamily: f.family }, children: f.label }, k),
            ),
          ],
        }),
        p.jsx("div", {
          className: "cp-size",
          children: p.jsx(Ml, {
            label: "",
            value: texts.length ? fsize : null,
            min: 4,
            max: 1000,
            suffix: "pt",
            tip: "Font size",
            disabled: !texts.length,
            placeholder: texts.length ? "Mixed" : "",
            onCommit: (v) => editText((n) => ssRetext(n, { fontSize: Math.max(4, Math.min(1000, v)) })),
          }),
        }),
        p.jsx("button", {
          type: "button",
          className: `icon-btn caps-toggle ${caps === !0 ? "is-active" : ""}`,
          "aria-pressed": caps === !0,
          "aria-label": "All caps",
          "data-tip": "All caps (original capitalisation is kept)",
          disabled: !texts.length,
          onClick: () => editText((n) => ssRetext(n, { allCaps: caps !== !0 })),
          children: "AA",
        }),
      ],
    }),
  });
}
const ssUniteIcon = ye({
    name: "unite",
    size: 24,
    node: [["path", { d: "M3 3h11v6h7v12H9v-6H3z", key: "a" }]],
  }),
  ssSubtractIcon = ye({
    name: "subtract",
    size: 24,
    node: [
      ["path", { d: "M3 3h11v6H9v6H3z", key: "a" }],
      ["path", { d: "M9 9h12v12H9z", strokeDasharray: "2 2", key: "b" }],
    ],
  }),
  ssDivideIcon = ye({
    name: "divide",
    size: 24,
    node: [
      ["path", { d: "M3 3h11v6H9v6H3z", key: "a" }],
      ["path", { d: "M9 9h5v6H9z", key: "b" }],
      ["path", { d: "M14 9h7v12H9v-6h5z", key: "c" }],
    ],
  }),
  ssPixelIcon = ye({
    name: "pixel",
    size: 24,
    node: [
      ["rect", { x: "3", y: "3", width: "6", height: "6", key: "a" }],
      ["rect", { x: "9", y: "9", width: "6", height: "6", key: "b" }],
      ["rect", { x: "15", y: "3", width: "6", height: "6", key: "c" }],
      ["rect", { x: "3", y: "15", width: "6", height: "6", key: "d" }],
      ["rect", { x: "15", y: "15", width: "6", height: "6", key: "e" }],
    ],
  });
function ssPathfinderState(layers, ids, op) {
  const leaves = da(layers, ids).filter((n) => n.visible);
  if (leaves.some((n) => n.type !== "shape")) return "Pathfinder works on shapes only, not text or images";
  if (op === "unite" && leaves.length === 1) return null; // one shape: bake its current look
  if (leaves.length < 2) return op === "unite" ? "Select one or more shapes" : "Select two or more shapes";
  return null;
}
const ssRotateToolIcon = p.jsxs("svg", {
  width: 15,
  height: 15,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": "true",
  children: [
    p.jsx("path", { d: "M20 12a8 8 0 1 1-2.34-5.66" }),
    p.jsx("path", { d: "M20 4v4.5h-4.5" }),
    p.jsx("circle", { cx: 12, cy: 12, r: 1.6, fill: "currentColor" }),
  ],
});
function SsControlBar() {
  const tool = F((x) => x.ssTool),
    doc = F((x) => x.doc),
    sel = F((x) => x.selection),
    st = F.getState(),
    [lock, setLock] = se.useState(!1),
    [alignRef, setAlignRef] = se.useState(null),
    textRef = se.useRef(null),
    ids = sel.filter((i) => !In(doc.layers, i)),
    leaves = da(doc.layers, ids),
    has = leaves.length > 0,
    single = ids.length === 1 && leaves.length === 1 ? leaves[0] : null,
    box = has ? Kf(leaves) : null,
    X = single ? single.x : box ? box.x + box.w / 2 : null,
    Y = single ? single.y : box ? box.y + box.h / 2 : null,
    Wd = single ? single.width : box ? box.w : null,
    Ht = single ? single.height : box ? box.h : null,
    upd = (fn, live = !1) => st.updateShapes(ids, fn, live),
    lockP = lock || (has && ssKeepsAspect(doc.layers, ids)),
    resize = (w, h) => {
      let nw = w ?? Wd,
        nh = h ?? Ht;
      lockP && (w !== null ? (nh = (Ht * w) / Wd) : h !== null && (nw = (Wd * h) / Ht));
      if (single) upd((n) => ({ ...n, width: Math.max(1, nw), height: Math.max(1, nh) }));
      else {
        const c = { x: box.x + box.w / 2, y: box.y + box.h / 2 };
        upd((n) => o1(n, c, Math.max(1, nw) / Wd, Math.max(1, nh) / Ht));
      }
    },
    texts = leaves.filter((n) => n.type === "text"),
    oneText = texts.length === 1 ? texts[0] : null,
    textIds = texts.map((n) => n.id),
    editText = (fn, live = !1) => st.updateShapes(textIds, (n) => (n.type === "text" ? fn(n) : n), live),
    font = sa(texts, (n) => n.font),
    caps = sa(texts, (n) => n.allCaps),
    fsize = sa(texts, (n) => Math.round(ssEffectiveFontSize(n))),
    shapes = leaves.filter((n) => n.type === "shape"),
    opacity = sa(leaves, (n) => Math.round(n.opacity * 100)),
    rounding = sa(shapes, (n) => Math.round((n.rounding ?? 0) * 100)),
    topNodes = Kn(doc.layers, ids).map((i) => ct(doc.layers, i)).filter((n) => n && (n.type === "group" || n.type === "shape")),
    pixIds = topNodes.map((n) => n.id),
    pixOK = topNodes.length > 0,
    pixel = sa(topNodes, (n) => Math.round((n.pixelate ?? 0) * 100)),
    pfWhy = ssPathfinderState(doc.layers, ids),
    pfUnite = ssPathfinderState(doc.layers, ids, "unite"),
    pfOne = !pfUnite && da(doc.layers, ids).filter((n) => n.visible).length === 1,
    selKey = ids.join("|"),
    effRef = alignRef ?? (ids.length >= 2 ? "selection" : "canvas"),
    alignOff = !has || (effRef === "selection" && ids.length < 2),
    alignWhy = !has ? "Select something to align" : "Select two or more objects to align to the selection";
  se.useEffect(() => setAlignRef(null), [selKey]);
  const A = (mode, Icon, label) =>
    p.jsx(Ee, {
      icon: p.jsx(Icon, { size: 15 }),
      label,
      disabled: alignOff,
      disabledReason: alignWhy,
      onClick: () => st.align(mode, effRef),
    });
  return p.jsxs("div", {
    className: "control-panel",
    role: "toolbar",
    "aria-label": "Control panel",
    children: [
      p.jsxs(SsGroup, {
        title: "Transform",
        className: `cp-transform ${has ? "" : "is-off"}`,
        children: [
          p.jsx(Ml, { label: "X", value: X, disabled: !has, tip: "X position (centre)", onCommit: (v) => upd((n) => Nf(n, v - X, 0)) }),
          p.jsx(Ml, { label: "Y", value: Y, disabled: !has, tip: "Y position (centre)", onCommit: (v) => upd((n) => Nf(n, 0, v - Y)) }),
          p.jsx(Ml, { label: "W", value: Wd, min: 1, disabled: !has, tip: "Width", onCommit: (v) => resize(v, null) }),
          p.jsx(Ml, { label: "H", value: Ht, min: 1, disabled: !has, tip: "Height", onCommit: (v) => resize(null, v) }),
          p.jsx(Ee, {
            icon: lockP ? p.jsx(QS, { size: 15 }) : p.jsx(uz, { size: 15 }),
            label: lockP ? "Proportional scaling on" : "Proportional scaling off",
            active: lockP,
            disabled: !has,
            onClick: () => setLock(!lock),
          }),
          p.jsx("div", {
            className: "cp-rot",
            children: single
              ? p.jsx(Ml, {
                  label: "↻",
                  value: single.rotation,
                  suffix: "°",
                  decimals: 1,
                  tip: "Rotation. Dragging the handle snaps to 22.5°; hold Alt/Option for free rotation",
                  onCommit: (v) => upd((n) => ({ ...n, rotation: di(v) })),
                })
              : p.jsx(Ml, {
                  label: "↻",
                  value: null,
                  placeholder: has ? "by…" : "",
                  suffix: "°",
                  decimals: 1,
                  disabled: !has,
                  tip: "Rotate selection by (degrees)",
                  onCommit: (v) => st.rotateSelectionBy(v),
                }),
          }),
          p.jsx(Ee, {
            icon: ssRotateToolIcon,
            label: "Rotate tool",
            shortcut: "R",
            className: "rotate-tool-btn",
            active: tool === "rotate",
            onClick: () => ssSetTool(tool === "rotate" ? null : "rotate"),
          }),
          p.jsx(Ee, { icon: p.jsx(PS, { size: 15 }), label: "Rotate −22.5°", disabled: !has, onClick: () => st.rotateSelectionBy(-22.5) }),
          p.jsx(Ee, { icon: p.jsx(ez, { size: 15 }), label: "Rotate +22.5°", disabled: !has, onClick: () => st.rotateSelectionBy(22.5) }),
          p.jsx(Ee, { icon: p.jsx(kS, { size: 15 }), label: "Flip horizontal", shortcut: `${Tt}H`, disabled: !has, onClick: () => st.flipSelection("x") }),
          p.jsx(Ee, { icon: p.jsx(RS, { size: 15 }), label: "Flip vertical", shortcut: `${Tt}V`, disabled: !has, onClick: () => st.flipSelection("y") }),
        ],
      }),
      p.jsxs(SsGroup, {
        title: "Align",
        className: `cp-align ${has ? "" : "is-off"}`,
        children: [
          A("left", NS, "Align left"),
          A("hcenter", TS, "Align horizontal centres"),
          A("right", ES, "Align right"),
          A("top", wS, "Align top"),
          A("vcenter", zS, "Align vertical centres"),
          A("bottom", xS, "Align bottom"),
          p.jsx("div", {
            className: "cp-seg",
            role: "radiogroup",
            "aria-label": "Align to",
            children: [
              ["selection", "Selection", "Align to the selection's combined edges"],
              ["canvas", "Canvas", "Align to the canvas"],
            ].map(([k, lbl, tip]) =>
              p.jsx(
                "button",
                {
                  type: "button",
                  role: "radio",
                  "aria-checked": effRef === k,
                  className: effRef === k ? "is-on" : "",
                  disabled: !has,
                  "data-tip": tip,
                  onClick: () => setAlignRef(k),
                  children: lbl,
                },
                k,
              ),
            ),
          }),
        ],
      }),
      p.jsx(SsGroup, {
        title: "Opacity",
        className: `cp-opacity ${has ? "" : "is-off"}`,
        children: p.jsx(SsSlider, {
          label: "Opacity",
          value: has ? opacity : null,
          disabled: !has,
          reason: "Select something to change its opacity",
          onInput: (v) => upd((n) => ({ ...n, opacity: v / 100 }), !0),
          onCommit: (v) => upd((n) => ({ ...n, opacity: Math.max(0, Math.min(100, v)) / 100 })),
        }),
      }),
      p.jsx(SsGroup, {
        title: "Rounded Edges",
        className: `cp-round ${shapes.length ? "" : "is-off"}`,
        children: p.jsx(SsSlider, {
          label: "Rounded Edges",
          value: shapes.length ? rounding : null,
          disabled: !shapes.length,
          reason: has ? "Rounded Edges applies to vector shapes, not images or text" : "Select a shape to round its corners",
          onInput: (v) =>
            st.updateShapes(
              shapes.map((n) => n.id),
              (n) => (n.type === "shape" ? { ...n, rounding: v / 100 } : n),
              !0,
            ),
          onCommit: (v) =>
            st.updateShapes(
              shapes.map((n) => n.id),
              (n) => (n.type === "shape" ? { ...n, rounding: Math.max(0, Math.min(100, v)) / 100 } : n),
            ),
        }),
      }),
      p.jsx(SsGroup, {
        title: "Pixelate",
        className: `cp-pixel ${pixOK ? "" : "is-off"}`,
        children: p.jsx(SsSlider, {
          label: "Pixelate",
          value: pixOK ? pixel : null,
          disabled: !pixOK,
          reason: has ? "Pixelate applies to shapes and groups, not images or text" : "Select a shape or group to pixelate it",
          onInput: (v) => st.setNodesProp(pixIds, (n) => ({ ...n, pixelate: v / 100 }), !0),
          onCommit: (v) => st.setNodesProp(pixIds, (n) => ({ ...n, pixelate: Math.max(0, Math.min(100, v)) / 100 })),
        }),
      }),
      p.jsx(SsContextTools, {}),
    ],
  });
}

// ===================== v6: contextual tools (Image + Type) and raster helpers =====================
// Everything here runs locally in the browser with plain canvas maths: no libraries, no network.

function ssCanvas(w, h) {
  const c = document.createElement("canvas");
  return ((c.width = w), (c.height = h), c);
}
// Euclidean distance (pixels) from each pixel to the nearest pixel whose mask is 1.
// Exact linear-time algorithm (Felzenszwalb & Huttenlocher, 2012).
function ssEDT(mask, w, h) {
  const INF = 1e20,
    N = Math.max(w, h),
    f = new Float64Array(N),
    d = new Float64Array(N),
    v = new Int32Array(N),
    z = new Float64Array(N + 1),
    g = new Float64Array(w * h);
  for (let i = 0; i < w * h; i++) g[i] = mask[i] ? 0 : INF;
  const pass = (n) => {
    let k = 0;
    ((v[0] = 0), (z[0] = -INF), (z[1] = INF));
    for (let q = 1; q < n; q++) {
      let s = (f[q] + q * q - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]);
      while (s <= z[k]) (k--, (s = (f[q] + q * q - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k])));
      (k++, (v[k] = q), (z[k] = s), (z[k + 1] = INF));
    }
    k = 0;
    for (let q = 0; q < n; q++) {
      while (z[k + 1] < q) k++;
      d[q] = (q - v[k]) * (q - v[k]) + f[v[k]];
    }
  };
  for (let x = 0; x < w; x++) {
    for (let y = 0; y < h; y++) f[y] = g[y * w + x];
    pass(h);
    for (let y = 0; y < h; y++) g[y * w + x] = d[y];
  }
  for (let y = 0; y < h; y++) {
    const o = y * w;
    for (let x = 0; x < w; x++) f[x] = g[o + x];
    pass(w);
    for (let x = 0; x < w; x++) g[o + x] = d[x];
  }
  const out = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) out[i] = Math.sqrt(g[i]);
  return out;
}
// Iso-contours (marching squares) of a field sampled on an nx × ny grid. Returns closed loops in
// sample coordinates with the region field > level on the LEFT (same convention as the boolean
// engine), so outer loops and holes have opposite orientation and fill correctly with nonzero.
// The field must be <= level along its border so every loop closes.
function ssMarchingLoops(fd, nx, ny, level) {
  const NH = (nx - 1) * ny,
    next = new Int32Array(NH + nx * (ny - 1)).fill(-1),
    hId = (x, y) => y * (nx - 1) + x,
    vId = (x, y) => NH + y * nx + x;
  for (let y = 0; y < ny - 1; y++)
    for (let x = 0; x < nx - 1; x++) {
      const a = fd[y * nx + x],
        b = fd[y * nx + x + 1],
        c = fd[(y + 1) * nx + x + 1],
        e = fd[(y + 1) * nx + x],
        k = (a > level ? 8 : 0) | (b > level ? 4 : 0) | (c > level ? 2 : 0) | (e > level ? 1 : 0);
      if (k === 0 || k === 15) continue;
      const T = hId(x, y),
        B = hId(x, y + 1),
        L = vId(x, y),
        R = vId(x + 1, y),
        // segments listed with the inside on the right; stored reversed (inside on the left)
        s = (p, q) => (next[q] = p);
      switch (k) {
        case 1: s(L, B); break;
        case 2: s(B, R); break;
        case 3: s(L, R); break;
        case 4: s(R, T); break;
        case 6: s(B, T); break;
        case 7: s(L, T); break;
        case 8: s(T, L); break;
        case 9: s(T, B); break;
        case 11: s(T, R); break;
        case 12: s(R, L); break;
        case 13: s(R, B); break;
        case 14: s(B, L); break;
        case 5:
          (a + b + c + e) / 4 > level ? (s(L, T), s(R, B)) : (s(L, B), s(R, T));
          break;
        case 10:
          (a + b + c + e) / 4 > level ? (s(T, R), s(B, L)) : (s(T, L), s(B, R));
          break;
      }
    }
  const pt = (id) => {
    if (id < NH) {
      const y = Math.floor(id / (nx - 1)),
        x = id - y * (nx - 1),
        a = fd[y * nx + x],
        b = fd[y * nx + x + 1];
      return [x + (level - a) / (b - a), y];
    }
    const k = id - NH,
      y = Math.floor(k / nx),
      x = k - y * nx,
      a = fd[y * nx + x],
      b = fd[(y + 1) * nx + x];
    return [x, y + (level - a) / (b - a)];
  };
  const loops = [];
  for (let id = 0; id < next.length; id++) {
    if (next[id] < 0) continue;
    const loop = [];
    let c = id;
    while (next[c] >= 0) {
      loop.push(pt(c));
      const n = next[c];
      ((next[c] = -1), (c = n));
    }
    loop.length >= 3 && loops.push(loop);
  }
  return loops;
}
// Douglas-Peucker for a closed polygon.
function ssSimplifyClosed(pts, eps) {
  const n = pts.length;
  if (n < 8) return pts;
  let far = 0,
    fd = -1;
  for (let i = 1; i < n; i++) {
    const d = (pts[i][0] - pts[0][0]) ** 2 + (pts[i][1] - pts[0][1]) ** 2;
    d > fd && ((fd = d), (far = i));
  }
  const keep = new Uint8Array(n),
    stack = [
      [0, far],
      [far, n],
    ];
  keep[0] = keep[far] = 1;
  while (stack.length) {
    const [i, j] = stack.pop(),
      A = pts[i],
      B = pts[j % n],
      dx = B[0] - A[0],
      dy = B[1] - A[1],
      L = Math.hypot(dx, dy) || 1e-12;
    let md = -1,
      mi = -1;
    for (let k = i + 1; k < j; k++) {
      const P = pts[k],
        d = Math.abs((P[0] - A[0]) * dy - (P[1] - A[1]) * dx) / L;
      d > md && ((md = d), (mi = k));
    }
    md > eps && ((keep[mi] = 1), stack.push([i, mi], [mi, j]));
  }
  return pts.filter((_, i) => keep[i]);
}
// Flip connected regions (4-connected) of value `val` smaller than minArea; regions touching the
// border are kept when keepBorder is set (the background around a traced image).
function ssDropSmall(mask, w, h, val, minArea, keepBorder) {
  const seen = new Uint8Array(w * h),
    q = new Int32Array(w * h);
  for (let s = 0; s < w * h; s++) {
    if (seen[s] || mask[s] !== val) continue;
    let head = 0,
      tail = 0,
      border = !1;
    ((q[tail++] = s), (seen[s] = 1));
    while (head < tail) {
      const i = q[head++],
        x = i % w,
        y = (i - x) / w;
      (x === 0 || y === 0 || x === w - 1 || y === h - 1) && (border = !0);
      (x > 0 && !seen[i - 1] && mask[i - 1] === val && ((seen[i - 1] = 1), (q[tail++] = i - 1)),
        x < w - 1 && !seen[i + 1] && mask[i + 1] === val && ((seen[i + 1] = 1), (q[tail++] = i + 1)),
        y > 0 && !seen[i - w] && mask[i - w] === val && ((seen[i - w] = 1), (q[tail++] = i - w)),
        y < h - 1 && !seen[i + w] && mask[i + w] === val && ((seen[i + w] = 1), (q[tail++] = i + w)));
    }
    if (tail < minArea && !(keepBorder && border)) for (let k = 0; k < tail; k++) mask[q[k]] = 1 - val;
  }
}
function ssBoxBlur(src, w, h) {
  const t = new Float32Array(w * h),
    o = new Float32Array(w * h);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      t[i] = (src[x > 0 ? i - 1 : i] + src[i] + src[x < w - 1 ? i + 1 : i]) / 3;
    }
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      o[i] = (t[y > 0 ? i - w : i] + t[i] + t[y < h - 1 ? i + w : i]) / 3;
    }
  return o;
}
function ssLoopsToD(loops) {
  return loops.map((r) => "M" + r.map((p) => ssFmt(p[0]) + " " + ssFmt(p[1])).join("L") + "Z").join("");
}
// A custom shape built from outline sub-paths given in the source object's own centred coordinates.
// Keeps the source's position, rotation, flips and opacity; geometry is normalised to its bounds.
function ssCustomFromLocal(src, subs, patch = {}) {
  let x0 = 1 / 0,
    y0 = 1 / 0,
    x1 = -1 / 0,
    y1 = -1 / 0;
  for (const sp of subs) for (const [x, y] of ssFlattenSub(sp, 0.2)) ((x0 = Math.min(x0, x)), (y0 = Math.min(y0, y)), (x1 = Math.max(x1, x)), (y1 = Math.max(y1, y)));
  if (!(x1 > x0) || !(y1 > y0)) return null;
  const w = x1 - x0,
    h = y1 - y0,
    R = (v) => Math.round(v * 1e6) / 1e6,
    nx = (x) => R((x - x0) / w),
    ny = (y) => R((y - y0) / h),
    c = ssToWorld(src)([(x0 + x1) / 2, (y0 + y1) / 2]),
    base =
      src.type === "shape"
        ? (({ pixelate: _p, ...rest }) => rest)(src)
        : {
            type: "shape",
            name: src.name,
            fill: { enabled: !0, color: "black" },
            stroke: { enabled: !1, color: "black", width: 8 },
            opacity: src.opacity,
            visible: src.visible,
            locked: !1,
          };
  return {
    ...base,
    id: yc("s"),
    shapeId: "custom",
    geometry: {
      kind: "vec",
      aspect: w / h,
      subs: subs.map((sp) => ({ s: [nx(sp.s[0]), ny(sp.s[1])], g: sp.g.map((g) => (g.length === 2 ? [nx(g[0]), ny(g[1])] : [nx(g[0]), ny(g[1]), nx(g[2]), ny(g[3]), nx(g[4]), ny(g[5])])) })),
    },
    x: c[0],
    y: c[1],
    width: w,
    height: h,
    rotation: src.rotation,
    flipX: src.flipX,
    flipY: src.flipY,
    rounding: 0,
    ...patch,
  };
}
// Replace one node (anywhere in the tree) by another.
function ssReplaceNode(layers, id, node) {
  const walk = (l) => l.map((n) => (n.id === id ? node : n.type === "group" ? { ...n, children: walk(n.children) } : n));
  return walk(layers);
}

// ---------- Image tools ----------
function ssImagePixels(img, maxSide, background) {
  const k = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight)),
    w = Math.max(1, Math.round(img.naturalWidth * k)),
    h = Math.max(1, Math.round(img.naturalHeight * k)),
    c = ssCanvas(w, h),
    x = c.getContext("2d", { willReadFrequently: !0 });
  (background && ((x.fillStyle = background), x.fillRect(0, 0, w, h)), (x.imageSmoothingQuality = "high"), x.drawImage(img, 0, 0, w, h));
  return { c, x, w, h, data: x.getImageData(0, 0, w, h) };
}
function ssEncode(c, src) {
  // keep the original kind: photos stay JPEG (small), anything that may be transparent stays PNG
  return /^data:image\/jpeg/.test(src) ? c.toDataURL("image/jpeg", 0.92) : c.toDataURL("image/png");
}
// Black & White: Rec. 709 luminance of the sRGB values; alpha untouched.
async function ssGrayImage(n) {
  const img = await ssLoadImage(n.src),
    { c, x, data } = ssImagePixels(img, 4096),
    d = data.data;
  for (let i = 0; i < d.length; i += 4) {
    const y = Math.round(0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]);
    d[i] = d[i + 1] = d[i + 2] = y;
  }
  return (x.putImageData(data, 0, 0), { ...n, src: ssEncode(c, n.src) });
}
// sRGB (0-255) -> CIE Lab (D65)
const ssLinLUT = (() => {
  const t = new Float32Array(256);
  for (let i = 0; i < 256; i++) {
    const c = i / 255;
    t[i] = c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  }
  return t;
})();
function ssLab(r, g, b) {
  const R = ssLinLUT[r],
    G = ssLinLUT[g],
    B = ssLinLUT[b],
    f = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116),
    X = f((0.4124 * R + 0.3576 * G + 0.1805 * B) / 0.95047),
    Y = f(0.2126 * R + 0.7152 * G + 0.0722 * B),
    Z = f((0.0193 * R + 0.1192 * G + 0.9505 * B) / 1.08883);
  return [116 * Y - 16, 500 * (X - Y), 200 * (Y - Z)];
}
const ssHexRGB = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
// Six-colour posterize: k-means (k = 6) in Lab, each cluster mapped to the nearest colour of
// Shaper's own palette (f1), kept distinct where that preserves contrast, then flat areas cleaned
// with a 3×3 majority filter. Output is a PNG with the original transparency.
async function ssPosterizeImage(n) {
  const img = await ssLoadImage(n.src),
    { c, x, w, h, data } = ssImagePixels(img, 1400),
    d = data.data,
    N = w * h,
    lab = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    const L = ssLab(d[i * 4], d[i * 4 + 1], d[i * 4 + 2]);
    ((lab[i * 3] = L[0]), (lab[i * 3 + 1] = L[1]), (lab[i * 3 + 2] = L[2]));
  }
  // sample opaque pixels
  const opaque = [];
  for (let i = 0; i < N; i++) d[i * 4 + 3] >= 16 && opaque.push(i);
  if (!opaque.length) return null;
  const step = Math.max(1, Math.floor(opaque.length / 24000)),
    S = opaque.filter((_, k) => k % step === 0),
    K = Math.min(6, S.length),
    dist = (i, cc) => (lab[i * 3] - cc[0]) ** 2 + (lab[i * 3 + 1] - cc[1]) ** 2 + (lab[i * 3 + 2] - cc[2]) ** 2;
  // k-means++ seeding (deterministic: farthest-point after the median-lightness pixel)
  const centers = [];
  {
    const byL = [...S].sort((a, b) => lab[a * 3] - lab[b * 3]),
      first = byL[byL.length >> 1];
    centers.push([lab[first * 3], lab[first * 3 + 1], lab[first * 3 + 2]]);
    const best = new Float64Array(S.length).fill(1 / 0);
    while (centers.length < K) {
      let far = -1,
        fd = -1;
      for (let k = 0; k < S.length; k++) {
        const dd = Math.min(best[k], dist(S[k], centers[centers.length - 1]));
        ((best[k] = dd), dd > fd && ((fd = dd), (far = S[k])));
      }
      if (fd <= 1) break;
      centers.push([lab[far * 3], lab[far * 3 + 1], lab[far * 3 + 2]]);
    }
  }
  const counts = new Array(centers.length).fill(0);
  for (let it = 0; it < 14; it++) {
    const acc = centers.map(() => [0, 0, 0, 0]);
    for (const i of S) {
      let bi = 0,
        bd = 1 / 0;
      for (let k = 0; k < centers.length; k++) {
        const dd = dist(i, centers[k]);
        dd < bd && ((bd = dd), (bi = k));
      }
      const a = acc[bi];
      ((a[0] += lab[i * 3]), (a[1] += lab[i * 3 + 1]), (a[2] += lab[i * 3 + 2]), a[3]++);
    }
    acc.forEach((a, k) => a[3] && ((centers[k] = [a[0] / a[3], a[1] / a[3], a[2] / a[3]]), (counts[k] = a[3])));
  }
  // map clusters to palette colours (largest clusters choose first; a cluster takes a free colour
  // when one is nearly as close, otherwise it shares the nearest colour)
  const pal = f1.map((p) => ({ key: p.key, rgb: ssHexRGB(p.hex), lab: ssLab(...ssHexRGB(p.hex)) })),
    pd = (cc, p) => Math.sqrt((cc[0] - p.lab[0]) ** 2 + (cc[1] - p.lab[1]) ** 2 + (cc[2] - p.lab[2]) ** 2),
    order = centers.map((_, k) => k).sort((a, b) => counts[b] - counts[a]),
    used = new Set(),
    assign = [];
  for (const k of order) {
    const ranked = pal.map((p, j) => [pd(centers[k], p), j]).sort((a, b) => a[0] - b[0]),
      free = ranked.find(([, j]) => !used.has(j)),
      pick = free && free[0] <= ranked[0][0] + 12 ? free[1] : ranked[0][1];
    (used.add(pick), (assign[k] = pick));
  }
  // label every pixel, then a 3×3 majority filter (twice) for clean flat areas
  let lbl = new Uint8Array(N);
  for (let i = 0; i < N; i++) {
    let bi = 0,
      bd = 1 / 0;
    for (let k = 0; k < centers.length; k++) {
      const dd = dist(i, centers[k]);
      dd < bd && ((bd = dd), (bi = k));
    }
    lbl[i] = bi;
  }
  for (let pass = 0; pass < 2; pass++) {
    const o = new Uint8Array(N),
      cnt = new Uint8Array(8);
    for (let y = 0; y < h; y++)
      for (let xx = 0; xx < w; xx++) {
        cnt.fill(0);
        for (let dy = -1; dy <= 1; dy++)
          for (let dx = -1; dx <= 1; dx++) {
            const X = Math.min(w - 1, Math.max(0, xx + dx)),
              Y = Math.min(h - 1, Math.max(0, y + dy));
            cnt[lbl[Y * w + X]]++;
          }
        let bk = lbl[y * w + xx];
        for (let k = 0; k < centers.length; k++) cnt[k] > cnt[bk] && (bk = k);
        o[y * w + xx] = bk;
      }
    lbl = o;
  }
  for (let i = 0; i < N; i++) {
    const rgb = pal[assign[lbl[i]]].rgb;
    ((d[i * 4] = rgb[0]), (d[i * 4 + 1] = rgb[1]), (d[i * 4 + 2] = rgb[2]));
  }
  x.putImageData(data, 0, 0);
  return { ...n, src: c.toDataURL("image/png"), naturalWidth: w, naturalHeight: h };
}
// Otsu's automatic threshold on a 0-255 luminance array.
function ssOtsu(lum) {
  const hist = new Float64Array(256);
  for (const v of lum) hist[Math.max(0, Math.min(255, Math.round(v)))]++;
  const total = lum.length;
  let sum = 0;
  for (let i = 0; i < 256; i++) sum += i * hist[i];
  let sumB = 0,
    wB = 0,
    best = 0,
    th = 128;
  for (let t = 0; t < 256; t++) {
    wB += hist[t];
    if (!wB) continue;
    const wF = total - wB;
    if (!wF) break;
    sumB += t * hist[t];
    const mB = sumB / wB,
      mF = (sum - sumB) / wF,
      between = wB * wF * (mB - mF) ** 2;
    between > best && ((best = between), (th = t + 0.5));
  }
  return th;
}
// Image Trace: one-colour vector "stamp". Grayscale -> light blur -> Otsu threshold -> remove
// specks and pinholes -> smooth iso-contour -> simplified loops -> custom shape (solid black).
async function ssTraceImage(n) {
  const img = await ssLoadImage(n.src),
    { w, h, data } = ssImagePixels(img, 700, "#ffffff"),
    d = data.data,
    N = w * h;
  let lum = new Float32Array(N);
  for (let i = 0; i < N; i++) lum[i] = 0.2126 * d[i * 4] + 0.7152 * d[i * 4 + 1] + 0.0722 * d[i * 4 + 2];
  lum = ssBoxBlur(lum, w, h);
  const th = ssOtsu(lum),
    mask = new Uint8Array(N);
  for (let i = 0; i < N; i++) mask[i] = lum[i] < th ? 1 : 0;
  const minArea = Math.max(6, Math.round(N * 0.00025));
  (ssDropSmall(mask, w, h, 1, minArea, !1), ssDropSmall(mask, w, h, 0, minArea, !0));
  // padded, smoothed field; contour at 0.5
  const P = 2,
    nx = w + 2 * P,
    ny = h + 2 * P,
    raw = new Float32Array(nx * ny);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) raw[(y + P) * nx + x + P] = mask[y * w + x];
  const field = ssBoxBlur(raw, nx, ny),
    sx = n.width / w,
    sy = n.height / h,
    loops = ssMarchingLoops(field, nx, ny, 0.5)
      .map((r) => ssSimplifyClosed(r, 0.6))
      .filter((r) => r.length >= 3 && Math.abs(ssRingArea(r)) >= minArea * 0.5)
      .map((r) => r.map(([X, Y]) => [(X - P + 0.5) * sx - n.width / 2, (Y - P + 0.5) * sy - n.height / 2]));
  if (!loops.length) return null;
  const subs = loops.map((r) => ({ s: r[0], g: r.slice(1) }));
  return ssCustomFromLocal(n, subs, { name: "Traced " + (n.name || "image").slice(0, 60) });
}
// Run an image tool on every selected image; one undo step.
async function ssImageOp(op) {
  const st = F.getState(),
    images = da(st.doc.layers, gn(st)).filter((n) => n.type === "image" && n.visible);
  if (!images.length) return;
  const label = { gray: "Black & White", trace: "Image Trace", posterize: "Posterize" }[op];
  st.showToast(`${label}: processing ${images.length > 1 ? images.length + " images" : "image"}…`);
  await new Promise((r) => setTimeout(r, 30)); // let the toast paint before the heavy work
  const out = [];
  try {
    for (const n of images) out.push([n.id, await (op === "gray" ? ssGrayImage(n) : op === "posterize" ? ssPosterizeImage(n) : ssTraceImage(n))]);
  } catch {
    return F.getState().showToast(`${label} could not read this image.`);
  }
  const cur = F.getState();
  let layers = cur.doc.layers;
  const sel = [];
  for (const [id, node] of out) {
    if (!ct(layers, id)) continue; // deleted while processing
    if (!node) {
      cur.showToast(op === "trace" ? "Nothing dark enough to trace in this image." : `${label}: this image has no visible pixels.`);
      sel.push(id);
      continue;
    }
    ((layers = ssReplaceNode(layers, id, node)), sel.push(node.id));
  }
  layers !== cur.doc.layers && (cur.commit({ ...cur.doc, layers }, sel), cur.showToast(`${label} applied.`));
}

// ---------- Type tools ----------
// Live text → custom shape (Create Outlines): exact glyph outlines incl. Arc and Chunky.
function ssTextToShape(n) {
  const ol = ssTextOutline(n);
  if (!ol) return null;
  const L = ssTextLayout(n),
    m = (x, y) => [L.sx * (x + L.x), L.sy * (y + L.y)],
    subs = ssParseD(ol.d).map((sp) => ({
      s: m(sp.s[0], sp.s[1]),
      g: sp.g.map((g) => (g.length === 2 ? m(g[0], g[1]) : [...m(g[0], g[1]), ...m(g[2], g[3]), ...m(g[4], g[5])])),
    }));
  return ssCustomFromLocal(n, subs, {
    name: n.text.slice(0, 60),
    fill: { enabled: !0, color: n.color },
    stroke: { enabled: !1, color: n.color, width: 8 },
  });
}
function ssTextToolState(n) {
  if (!ssFontData[n.font]) return "Cursive uses your device's own font, which Shaper can't outline. Choose Serif or Sans Serif.";
  if (!ssTextOutline(n)) return "This text has characters the bundled font doesn't include.";
  return null;
}
function ssConvertTextSelection() {
  const st = F.getState(),
    texts = da(st.doc.layers, gn(st)).filter((n) => n.type === "text" && n.visible);
  let layers = st.doc.layers;
  const sel = [];
  for (const n of texts) {
    const s = ssTextToShape(n);
    s ? ((layers = ssReplaceNode(layers, n.id, s)), sel.push(s.id)) : sel.push(n.id);
  }
  layers !== st.doc.layers && st.commit({ ...st.doc, layers }, sel);
}
// Arc (-1 … 1) and Chunky (0 … 1) are live text properties; the box follows the new outline and
// keeps its centre and any stretch the user applied.
function ssSetTextProp(prop, v, live) {
  const st = F.getState(),
    ids = da(st.doc.layers, gn(st))
      .filter((n) => n.type === "text")
      .map((n) => n.id);
  ids.length && st.updateShapes(ids, (n) => (n.type === "text" ? ssRetext(n, { [prop]: v }) : n), live);
}
// Expand an outline outward by r units with round corners (Chunky): rasterise, exact distance
// transform, iso-contour at distance r. Counters stay open while they are wider than 2r.
function ssDilatePath(d, r, bb, budget = 1.6e6) {
  const ww = bb.x1 - bb.x0 + 2 * r,
    hh = bb.y1 - bb.y0 + 2 * r,
    k = Math.max(0.5, Math.min(2000 / Math.max(ww, hh), Math.sqrt(budget / Math.max(1, ww * hh)))),
    pad = 3,
    W = Math.ceil(ww * k) + 2 * pad,
    H = Math.ceil(hh * k) + 2 * pad,
    ox = -bb.x0 + r + pad / k,
    oy = -bb.y0 + r + pad / k,
    c = ssCanvas(W, H),
    x = c.getContext("2d", { willReadFrequently: !0 });
  (x.setTransform(k, 0, 0, k, ox * k, oy * k), x.fill(new Path2D(d), "nonzero"));
  const a = x.getImageData(0, 0, W, H).data,
    mask = new Uint8Array(W * H);
  for (let i = 0; i < W * H; i++) mask[i] = a[i * 4 + 3] >= 128 ? 1 : 0;
  const dist = ssEDT(mask, W, H),
    field = new Float32Array(W * H),
    R = r * k;
  for (let i = 0; i < W * H; i++) field[i] = R - dist[i];
  for (let X = 0; X < W; X++) ((field[X] = -1), (field[(H - 1) * W + X] = -1));
  for (let Y = 0; Y < H; Y++) ((field[Y * W] = -1), (field[Y * W + W - 1] = -1));
  const loops = ssMarchingLoops(field, W, H, 0)
    .map((l) => ssSimplifyClosed(l, 0.35))
    .filter((l) => l.length >= 3)
    .map((l) => l.map(([X, Y]) => [(X + 0.5) / k - ox, (Y + 0.5) / k - oy]));
  return ssLoopsToD(loops);
}
function ssPathBounds(d) {
  let x0 = 1 / 0,
    y0 = 1 / 0,
    x1 = -1 / 0,
    y1 = -1 / 0;
  for (const sp of ssParseD(d)) for (const [x, y] of ssFlattenSub(sp, 0.3)) ((x0 = Math.min(x0, x)), (y0 = Math.min(y0, y)), (x1 = Math.max(x1, x)), (y1 = Math.max(y1, y)));
  return { x0, y0, x1, y1 };
}

// ---------- icons for the contextual tools ----------
const ssBWIcon = ye({
    name: "black-white",
    size: 24,
    node: [
      ["circle", { cx: "12", cy: "12", r: "9", key: "a" }],
      ["path", { d: "M12 3a9 9 0 0 0 0 18z", fill: "currentColor", key: "b" }],
    ],
  }),
  ssTraceIcon = ye({
    name: "image-trace",
    size: 24,
    node: [
      ["rect", { x: "3", y: "3", width: "18", height: "18", rx: "2", key: "a" }],
      ["path", { d: "M3 17l5-6 4 4 3-3 6 6", key: "b" }],
      ["circle", { cx: "8", cy: "11", r: "1.3", fill: "currentColor", key: "c" }],
      ["circle", { cx: "15", cy: "12", r: "1.3", fill: "currentColor", key: "d" }],
    ],
  }),
  ssPosterIcon = p.jsxs("svg", {
    width: 17,
    height: 17,
    viewBox: "0 0 24 24",
    "aria-hidden": "true",
    children: [
      p.jsx("rect", { x: 3, y: 3, width: 9, height: 9, rx: 1.5, fill: "#D7322D" }),
      p.jsx("rect", { x: 12, y: 3, width: 9, height: 9, rx: 1.5, fill: "#F6C928" }),
      p.jsx("rect", { x: 3, y: 12, width: 9, height: 9, rx: 1.5, fill: "#2C6BD1" }),
      p.jsx("rect", { x: 12, y: 12, width: 9, height: 9, rx: 1.5, fill: "#3E9E4F" }),
    ],
  }),
  ssOutlineTextIcon = ye({
    name: "text-to-shape",
    size: 24,
    node: [
      ["path", { d: "M5 20 12 4l7 16", key: "a" }],
      ["path", { d: "M8 14h8", key: "b" }],
      ["rect", { x: "10.5", y: "2.5", width: "3", height: "3", fill: "currentColor", key: "c" }],
      ["rect", { x: "3.5", y: "18.5", width: "3", height: "3", fill: "currentColor", key: "d" }],
      ["rect", { x: "17.5", y: "18.5", width: "3", height: "3", fill: "currentColor", key: "e" }],
    ],
  }),
  ssArcIcon = ye({
    name: "arc-text",
    size: 24,
    node: [
      ["path", { d: "M3.5 19a8.5 8.5 0 0 1 17 0", key: "a" }],
      ["path", { d: "M6 13 3.4 10.4M12 10.5V6.8M18 13l2.6-2.6", strokeWidth: "3", key: "b" }],
    ],
  }),
  ssChunkyIcon = p.jsx("svg", {
    width: 17,
    height: 17,
    viewBox: "0 0 24 24",
    "aria-hidden": "true",
    children: p.jsx("path", { d: "M9.2 3h5.6l6.2 18h-5.4l-1-3.4H9.4L8.4 21H3zm1.4 10.6h2.8L12 8.6z", fill: "currentColor" }),
  });

// ---------- the contextual panel (Pathfinder / Image / Type) ----------
function SsCtxPopover({ label, value, min, max, onInput, onCommit, onClose, hint }) {
  const ref = se.useRef(null),
    [pos, setPos] = se.useState(null);
  // fixed-position under the panel, so the toolbar's clipping never hides it
  se.useLayoutEffect(() => {
    const place = () => {
      const g = ref.current?.parentElement?.closest(".cp-ctx")?.getBoundingClientRect();
      g && setPos({ top: g.bottom + 6, left: Math.max(8, Math.min(innerWidth - 244, g.right - 236)) });
    };
    return (place(), window.addEventListener("resize", place), () => window.removeEventListener("resize", place));
  }, []);
  se.useEffect(() => {
    const down = (e) => ref.current && !ref.current.contains(e.target) && !e.target.closest?.(".ctx-btn.is-active") && onClose(),
      key = (e) => e.key === "Escape" && (e.stopPropagation(), onClose());
    return (
      window.addEventListener("pointerdown", down, !0),
      window.addEventListener("keydown", key, !0),
      () => (window.removeEventListener("pointerdown", down, !0), window.removeEventListener("keydown", key, !0))
    );
  }, [onClose]);
  return p.jsxs("div", {
    ref,
    className: "ctx-pop",
    style: pos ? { top: pos.top, left: pos.left } : { visibility: "hidden" },
    role: "dialog",
    "aria-label": label,
    children: [
      p.jsxs("div", { className: "ctx-pop-head", children: [p.jsx("span", { children: label }), hint && p.jsx("span", { className: "ctx-pop-hint", children: hint })] }),
      p.jsx(SsSlider, { label, value, min, max, onInput, onCommit }),
    ],
  });
}
function SsContextTools() {
  const doc = F((x) => x.doc),
    sel = F((x) => x.selection),
    st = F.getState(),
    [pop, setPop] = se.useState(null),
    ids = sel.filter((i) => !In(doc.layers, i)),
    leaves = da(doc.layers, ids).filter((n) => n.visible),
    kinds = new Set(leaves.map((n) => n.type)),
    first = leaves[0]?.type,
    mode = first === "image" ? "image" : first === "text" ? "type" : "pathfinder",
    mixed = kinds.size > 1 ? "This selection mixes shapes, images and text. Select only one kind of object to use these tools." : null,
    selKey = ids.join(",");
  se.useEffect(() => setPop(null), [selKey, mode]);
  const close = se.useCallback(() => (F.getState().endGesture(), setPop(null)), []),
    btn = (o) => p.jsx(Ee, { ...o, className: `ctx-btn ${o.className ?? ""}` }, o.label);
  let title = "Pathfinder",
    buttons = [];
  if (mode === "pathfinder") {
    const pfWhy = mixed ?? ssPathfinderState(doc.layers, ids),
      pfUnite = mixed ?? ssPathfinderState(doc.layers, ids, "unite"),
      pfOne = !pfUnite && leaves.length === 1;
    buttons = [
      btn({
        icon: p.jsx(ssUniteIcon, { size: 17 }),
        label: pfOne ? "Unite (bake this shape's current look into new geometry, so it can be rounded again)" : "Unite",
        disabled: !!pfUnite,
        disabledReason: pfUnite,
        onClick: () => st.pathfinder("unite"),
      }),
      btn({
        icon: p.jsx(ssSubtractIcon, { size: 17 }),
        label: "Subtract front shapes from the back shape",
        disabled: !!pfWhy,
        disabledReason: pfWhy,
        onClick: () => st.pathfinder("subtract"),
      }),
      btn({
        icon: p.jsx(ssDivideIcon, { size: 17 }),
        label: "Divide into separate pieces wherever shapes overlap",
        disabled: !!pfWhy,
        disabledReason: pfWhy,
        onClick: () => st.pathfinder("divide"),
      }),
    ];
  } else if (mode === "image") {
    title = "Image";
    const why = mixed;
    buttons = [
      btn({ icon: p.jsx(ssBWIcon, { size: 17 }), label: "Black & White: convert to grayscale", disabled: !!why, disabledReason: why, onClick: () => ssImageOp("gray") }),
      btn({
        icon: p.jsx(ssTraceIcon, { size: 17 }),
        label: "Image Trace: turn into a one-colour vector shape",
        disabled: !!why,
        disabledReason: why,
        onClick: () => ssImageOp("trace"),
      }),
      btn({
        icon: ssPosterIcon,
        label: "Posterize: six flat colours from the Shaper palette",
        disabled: !!why,
        disabledReason: why,
        onClick: () => ssImageOp("posterize"),
      }),
    ];
  } else {
    title = "Type";
    const texts = leaves.filter((n) => n.type === "text"),
      why = mixed ?? texts.map(ssTextToolState).find(Boolean) ?? null,
      arc = sa(texts, (n) => Math.round((n.arc ?? 0) * 100)),
      chunky = sa(texts, (n) => Math.round((n.chunky ?? 0) * 100));
    buttons = [
      btn({
        icon: p.jsx(ssOutlineTextIcon, { size: 17 }),
        label: "Convert to Shape: turn the text into editable vector outlines",
        disabled: !!why,
        disabledReason: why,
        onClick: () => ssConvertTextSelection(),
      }),
      btn({
        icon: p.jsx(ssArcIcon, { size: 17 }),
        label: "Arc: bend the text along a curve",
        active: pop === "arc",
        className: "ctx-arc",
        disabled: !!why,
        disabledReason: why,
        onClick: () => setPop(pop === "arc" ? null : "arc"),
      }),
      btn({
        icon: ssChunkyIcon,
        label: "Chunky: make the letters thicker",
        active: pop === "chunky",
        className: "ctx-chunky",
        disabled: !!why,
        disabledReason: why,
        onClick: () => setPop(pop === "chunky" ? null : "chunky"),
      }),
    ];
    !why &&
      pop === "arc" &&
      buttons.push(
        p.jsx(SsCtxPopover, {
          label: "Arc",
          hint: "− down · + up",
          value: arc,
          min: -100,
          max: 100,
          onInput: (v) => ssSetTextProp("arc", v / 100, !0),
          onCommit: (v) => ssSetTextProp("arc", Math.max(-100, Math.min(100, v)) / 100),
          onClose: close,
        }, "pop"),
      );
    !why &&
      pop === "chunky" &&
      buttons.push(
        p.jsx(SsCtxPopover, {
          label: "Thickness",
          value: chunky,
          min: 0,
          max: 100,
          onInput: (v) => ssSetTextProp("chunky", v / 100, !0),
          onCommit: (v) => ssSetTextProp("chunky", Math.max(0, Math.min(100, v)) / 100),
          onClose: close,
        }, "pop"),
      );
  }
  return p.jsx(SsGroup, { title, className: `cp-path cp-ctx is-${mode}`, children: buttons });
}

// ===================== v3: Shape Panel (left) =====================
const SsLibThumb = se.memo(function ({ def: a }) {
  const o = a.geometry.aspect,
    w = o >= 1 ? 100 : 100 * o,
    h = o >= 1 ? 100 / o : 100;
  return p.jsx("svg", {
    viewBox: "-54 -54 108 108",
    "aria-hidden": "true",
    children: p.jsx("path", { d: ssRoundedD(ssGeomSubs(a.geometry), w, h, 0), fill: "currentColor", fillRule: a.fillRule ?? "evenodd" }),
  });
});
function SsShapePanel() {
  const add = F((s) => s.addShape),
    full = F(s1) >= Mt,
    [open, setOpen] = se.useState({ basic: !0, geometry: !0 });
  return p.jsxs("aside", {
    className: "panel left-panel shape-panel",
    "aria-label": "Shape panel",
    children: [
      p.jsxs("div", {
        className: "add-row",
        children: [
          p.jsxs("button", {
            type: "button",
            className: "btn add-btn",
            "aria-disabled": full,
            "data-tip": full ? "Layer limit reached" : "Add a headline or short phrase",
            onClick: () => F.getState().addText(),
            children: [p.jsx(ssTypeIcon, { size: 14 }), "Add Type"],
          }),
          p.jsxs("button", {
            type: "button",
            className: "btn add-btn",
            "aria-disabled": full,
            "data-tip": full ? "Layer limit reached" : "PNG, JPG or WebP from your device",
            onClick: ssPickImage,
            children: [p.jsx(ssImageIcon, { size: 14 }), "Add Image"],
          }),
        ],
      }),
      full && p.jsx("div", { className: "panel-note", children: `Layer limit reached (${Mt}/${Mt}). Group or delete layers to add more.` }),
      p.jsx("div", {
        className: "panel-scroll",
        children: ssCats.map((c) => {
          const items = ssLib.filter((d) => d.category === c.id),
            isOpen = !!open[c.id];
          return p.jsxs(
            "section",
            {
              className: "lib-section",
              children: [
                p.jsxs("button", {
                  className: "lib-header",
                  "aria-expanded": isOpen,
                  onClick: () => setOpen((m) => ({ ...m, [c.id]: !m[c.id] })),
                  children: [
                    isOpen ? p.jsx(A1, { size: 13 }) : p.jsx(C1, { size: 13 }),
                    c.name,
                    p.jsx("span", { className: "muted", children: items.length }),
                  ],
                }),
                isOpen &&
                  p.jsx("div", {
                    className: "lib-grid",
                    children: items.map((d) =>
                      p.jsx(
                        "button",
                        {
                          className: "lib-item",
                          "data-tip": full ? `${d.name} — layer limit reached` : d.name,
                          "aria-label": `Add ${d.name}`,
                          "aria-disabled": full,
                          onClick: () => add(d.id),
                          children: p.jsx(SsLibThumb, { def: d }),
                        },
                        d.id,
                      ),
                    ),
                  }),
              ],
            },
            c.id,
          );
        }),
      }),
    ],
  });
}

// ===================== v3: Layer Panel (right) =====================
const SsLayerThumb = se.memo(function ({ node: a }) {
  const leaves = da([a], [a.id]).filter((n) => n.visible || a.visible === !1),
    b = Wn([a], [a.id]);
  if (!b) return p.jsx("svg", { className: "lt-svg" });
  const pad = Math.max(b.w, b.h) * 0.06 + 2,
    f = Math.max(b.w, b.h) + pad * 2,
    x = b.x + b.w / 2 - f / 2,
    y = b.y + b.h / 2 - f / 2;
  return p.jsx("svg", {
    className: "lt-svg",
    viewBox: `${x} ${y} ${f} ${f}`,
    "aria-hidden": "true",
    children: leaves.map((n) => {
      if (n.type !== "shape") return p.jsx(SsLeaf, { n, thumb: !0 }, n.id);
      const v = Wf(n),
        pat = ssFillPattern(n),
        px = ssPixFor(n);
      if (pat || px)
        return p.jsxs(
          "g",
          {
            transform: If(n),
            opacity: Math.max(0.3, v.opacity),
            children: [
              pat && p.jsx("defs", { children: p.jsx(SsPatternDef, { id: ssPatternId("t", n), kind: pat, hex: v.fill }) }),
              p.jsx("path", { d: Ff(n), fill: pat ? `url(#${ssPatternId("t", n)})` : v.fill, fillRule: px ? "nonzero" : ssFillRule(n.shapeId), stroke: px ? "none" : v.stroke, strokeWidth: v.strokeWidth }),
              px && px.stroke && p.jsx("path", { d: px.stroke, fill: v.stroke }),
            ],
          },
          n.id,
        );
      return p.jsx(
        "path",
        {
          d: Ff(n),
          transform: If(n),
          fill: v.fill,
          fillRule: ssFillRule(n.shapeId),
          stroke: v.fill === "none" && v.stroke === "none" ? "#888" : v.stroke,
          strokeWidth: v.stroke === "none" ? f / 40 : v.strokeWidth,
          strokeLinejoin: "round",
          opacity: Math.max(0.3, v.opacity),
        },
        n.id,
      );
    }),
  });
});
function SsLayerPanel() {
  const layers = F((s) => s.doc.layers),
    sel = F((s) => s.selection),
    count = F(s1),
    st = F.getState(),
    [drag, setDrag] = se.useState(null),
    [drop, setDrop] = se.useState(null),
    live = sel.filter((i) => !In(layers, i)),
    canGroup = live.length >= 2,
    canUngroup = live.some((i) => ct(layers, i)?.type === "group"),
    dupOver = count + ssTopAdded(layers, live) > Mt,
    top = [...layers].reverse(),
    slots = Array.from({ length: Mt }, (_, k) => top[k] ?? null),
    lastClick = se.useRef(null),
    pick = (e, n) => {
      if (e.shiftKey && lastClick.current) {
        const a = top.findIndex((q) => q.id === lastClick.current),
          b = top.findIndex((q) => q.id === n.id);
        if (a >= 0 && b >= 0) {
          const [lo, hi] = a < b ? [a, b] : [b, a];
          st.select(top.slice(lo, hi + 1).map((q) => q.id));
          return;
        }
      }
      e.metaKey || e.ctrlKey ? st.toggleSelect(n.id) : st.select([n.id]);
      lastClick.current = n.id;
    };
  // One drop zone for the whole panel: the target is worked out from the pointer position, so gaps
  // between slots, the header and the empty slots all accept a drop (no flicker, no dead zones).
  const slotsRef = se.useRef(null),
    targetAt = (y) => {
      const els = [...(slotsRef.current?.querySelectorAll(".lp-slot[data-layer]") ?? [])];
      if (!els.length) return null;
      for (const el of els) {
        const r = el.getBoundingClientRect();
        if (y < r.top + r.height / 2) return { id: el.dataset.layer, pos: "above" };
      }
      return { id: els[els.length - 1].dataset.layer, pos: "below" };
    },
    onOver = (e) => {
      if (!drag) return;
      (e.preventDefault(), (e.dataTransfer.dropEffect = "move"));
      const t = targetAt(e.clientY);
      t && (drop?.id !== t.id || drop.pos !== t.pos) && setDrop(t);
    },
    onDropAll = (e) => {
      if (!drag) return;
      e.preventDefault();
      const t = targetAt(e.clientY) ?? drop;
      (t && st.moveLayers(drag, t.id, t.pos), setDrop(null), setDrag(null));
    };
  return p.jsxs("aside", {
    className: "panel layer-panel",
    "aria-label": "Layer panel",
    onContextMenu: ssOpenPanelMenu,
    onDragOver: onOver,
    onDrop: onDropAll,
    onDragLeave: (e) => {
      e.currentTarget.contains(e.relatedTarget) || setDrop(null);
    },
    children: [
      p.jsxs("div", {
        className: "lp-head",
        children: [
          p.jsx("span", { className: "lp-title", children: "Layers" }),
          p.jsxs("span", {
            className: `layer-count ${count >= Mt ? "is-full" : ""}`,
            "data-tip": count >= Mt ? "Layer limit reached" : `${Mt - count} layer${Mt - count === 1 ? "" : "s"} free · a group counts as one`,
            children: [count, "/", Mt],
          }),
        ],
      }),
      p.jsx("div", {
        ref: slotsRef,
        className: "lp-slots",
        role: "listbox",
        "aria-label": "Layers, front to back",
        "aria-multiselectable": "true",
        onPointerDown: (e) => {
          e.target === e.currentTarget && st.clearSelection();
        },
        onContextMenu: ssOpenLayerListMenu,
        children: slots.map((n, k) => {
          if (!n)
            return p.jsx(
              "div",
              {
                className: "lp-slot is-empty",
                onPointerDown: () => st.clearSelection(),
              },
              "e" + k,
            );
          const on = sel.includes(n.id),
            inner = n.type === "group" && !on && da([n], [n.id]).some((q) => sel.includes(q.id)),
            pos = drop && drop.id === n.id ? drop.pos : null;
          return p.jsxs(
            "div",
            {
              role: "option",
              "aria-selected": on,
              "aria-label": `${n.type === "group" ? `Group ${n.tag ?? ""}` : n.type === "text" ? "Text" : n.type === "image" ? "Image" : "Shape"} — layer ${k + 1}`,
              className: `lp-slot ${on ? "is-selected" : ""} ${inner ? "has-selected" : ""} ${n.visible ? "" : "is-hidden"} ${n.locked ? "is-locked" : ""} ${pos ? "drop-" + pos : ""} ${drag?.includes(n.id) ? "is-dragging" : ""}`,
              "data-layer": n.id,
              draggable: !n.locked,
              onClick: (e) => pick(e, n),
              onContextMenu: (e) => ssOpenLayerMenu(e, n.id),
              onDragStart: (e) => {
                let s = F.getState().selection;
                (s.includes(n.id) || (st.select([n.id]), (s = [n.id])),
                  setDrag(s.filter((i) => layers.some((q) => q.id === i))),
                  (e.dataTransfer.effectAllowed = "move"),
                  e.dataTransfer.setData("text/plain", "layers"));
              },
              onDragEnd: () => (setDrag(null), setDrop(null)),
              children: [
                n.type === "group" && p.jsx("span", { className: "lp-tag", children: n.tag ?? "" }),
                p.jsx("span", { className: "lp-thumb", children: p.jsx(SsLayerThumb, { node: n }) }),
                p.jsx("button", {
                  className: `lp-btn ${n.visible ? "" : "is-on"}`,
                  "aria-label": n.visible ? "Hide layer" : "Show layer",
                  "data-tip": n.visible ? "Hide" : "Show",
                  onClick: (e) => (e.stopPropagation(), st.setNodeProps(n.id, { visible: !n.visible })),
                  children: n.visible ? p.jsx(BS, { size: 12 }) : p.jsx($S, { size: 12 }),
                }),
                p.jsx("button", {
                  className: `lp-btn ${n.locked ? "is-on" : ""}`,
                  "aria-label": n.locked ? "Unlock layer" : "Lock layer",
                  "data-tip": n.locked ? "Unlock" : "Lock",
                  onClick: (e) => (e.stopPropagation(), st.setNodeProps(n.id, { locked: !n.locked })),
                  children: n.locked ? p.jsx(JS, { size: 12 }) : p.jsx(KS, { size: 12 }),
                }),
              ],
            },
            n.id,
          );
        }),
      }),
      p.jsxs("div", {
        className: "lp-tools",
        children: [
          p.jsx(Ee, {
            icon: p.jsx(VS, { size: 14 }),
            label: "Group",
            shortcut: `${we}G`,
            disabled: !canGroup,
            disabledReason: "Select two or more layers to group",
            onClick: st.groupSelection,
          }),
          p.jsx(Ee, {
            icon: p.jsx(iz, { size: 14 }),
            label: "Ungroup",
            shortcut: `${we}${Tt}G`,
            disabled: !canUngroup,
            disabledReason: "Select a group to ungroup",
            onClick: st.ungroupSelection,
          }),
          p.jsx(Ee, {
            icon: p.jsx(US, { size: 14 }),
            label: "Duplicate",
            shortcut: `${we}D`,
            disabled: !live.length || dupOver,
            disabledReason: live.length ? `Duplicating would exceed the ${Mt}-layer limit` : "Select layers to duplicate",
            onClick: () => st.duplicateSelection(),
          }),
          p.jsx(Ee, {
            icon: p.jsx(lz, { size: 14 }),
            label: "Delete",
            shortcut: Pf ? "⌫" : "Del",
            disabled: !live.length,
            disabledReason: "Select layers to delete",
            onClick: st.deleteSelection,
          }),
        ],
      }),
    ],
  });
}


// Outline thickness: its own strip above the Layer and Color panels (v5)
function SsOutlineBar() {
  const doc = F((x) => x.doc),
    sel = F((x) => x.selection),
    st = F.getState(),
    shapes = da(doc.layers, sel.filter((i) => !In(doc.layers, i))).filter((n) => n.type === "shape"),
    strokeOK = shapes.length > 0,
    shapeIds = shapes.map((n) => n.id),
    weight = sa(shapes, (n) => n.stroke.width);
  return p.jsx("div", {
    className: "outline-wrap",
    role: "group",
    "aria-label": "Outline thickness",
    children: p.jsxs("div", {
        className: `outline-bar ${strokeOK ? "" : "is-off"}`,
        "data-tip": strokeOK ? void 0 : "Select a shape to set its outline thickness",
        children: [
          p.jsx("div", { className: "ob-label", children: "Outline" }),
          p.jsx("input", {
            type: "range",
            min: 1,
            max: 80,
            step: 1,
            value: weight ?? 8,
            disabled: !strokeOK,
            "aria-label": "Outline thickness",
            onChange: (e) => {
              const v = parseFloat(e.target.value);
              st.updateShapes(shapeIds, (n) => (n.type === "shape" ? { ...n, stroke: { ...n.stroke, width: v, enabled: !0 } } : n), !0);
            },
            onPointerUp: () => F.getState().endGesture(),
            onKeyUp: () => F.getState().endGesture(),
            onBlur: () => F.getState().endGesture(),
          }),
          p.jsx(Ml, {
            label: "",
            value: strokeOK ? weight : null,
            placeholder: strokeOK ? void 0 : "",
            min: 1,
            max: 80,
            disabled: !strokeOK,
            tip: "Outline thickness",
            onCommit: (v) =>
              st.updateShapes(shapeIds, (n) =>
                n.type === "shape" ? { ...n, stroke: { ...n.stroke, width: Math.max(1, Math.min(80, v)), enabled: !0 } } : n,
              ),
          }),
        ],
      }),
  });
}
// ===================== v3: Color Panel (far right) =====================
function SsColorPanel() {
  const doc = F((x) => x.doc),
    sel = F((x) => x.selection),
    st = F.getState(),
    [target, setTarget] = se.useState("fill"),
    ids = sel.filter((i) => !In(doc.layers, i)),
    leaves = da(doc.layers, ids),
    shapes = leaves.filter((n) => n.type === "shape"),
    texts = leaves.filter((n) => n.type === "text"),
    canvasMode = leaves.length === 0,
    imagesOnly = !canvasMode && !shapes.length && !texts.length,
    strokeOK = shapes.length > 0,
    tgt = canvasMode ? "canvas" : !strokeOK ? "fill" : target,
    fillOn = shapes.length ? sa(shapes, (n) => n.fill.enabled) : texts.length ? !0 : null,
    fillColor = sa([...shapes.map((n) => (n.fill.enabled ? n.fill.color : "none")), ...texts.map((n) => n.color)], (x) => x),
    strokeOn = sa(shapes, (n) => n.stroke.enabled),
    strokeColor = sa(shapes, (n) => (n.stroke.enabled ? n.stroke.color : "none")),
    weight = sa(shapes, (n) => n.stroke.width),
    current = tgt === "canvas" ? doc.background ?? "none" : tgt === "fill" ? fillColor : strokeColor,
    shapeIds = shapes.map((n) => n.id),
    textIds = texts.map((n) => n.id),
    patState = sa(shapes, (n) => (n.fill.enabled ? (n.fill.pattern ?? "solid") : "none")),
    setPattern = (k) =>
      st.updateShapes(shapeIds, (n) => {
        if (n.type !== "shape") return n;
        const { pattern: _p, ...f } = n.fill;
        return { ...n, fill: { ...f, enabled: !0, color: n.fill.enabled ? n.fill.color : F.getState().newStyle.fill.color, ...(k ? { pattern: k } : {}) } };
      }),
    apply = (c) => {
      if (tgt === "canvas") return st.setBackground(c);
      if (tgt === "fill") {
        const all = [...shapeIds, ...textIds];
        st.updateShapes(all, (n) =>
          n.type === "shape"
            ? { ...n, fill: c ? { ...(n.fill.enabled && n.fill.pattern ? { pattern: n.fill.pattern } : {}), enabled: !0, color: c } : { ...n.fill, enabled: !1 } }
            : n.type === "text" && c
              ? { ...n, color: c }
              : n,
        );
        c && st.setNewStyle({ fill: { enabled: !0, color: c } });
      } else {
        st.updateShapes(shapeIds, (n) => (n.type === "shape" ? { ...n, stroke: c ? { ...n.stroke, enabled: !0, color: c } : { ...n.stroke, enabled: !1 } } : n));
        c && st.setNewStyle({ stroke: { ...F.getState().newStyle.stroke, enabled: !0, color: c } });
      }
    },
    chip = (key, label, color, on, disabled) =>
      p.jsxs(
        "button",
        {
          type: "button",
          className: `cl-chip ${tgt === key ? "is-target" : ""} cl-${key}`,
          "aria-pressed": tgt === key,
          "aria-label": `Edit ${label.toLowerCase()} colour`,
          "data-tip": disabled ? `${label} isn't available for this selection` : `Edit ${label.toLowerCase()} colour`,
          disabled,
          onClick: () => setTarget(key),
          children: [
            p.jsx("span", {
              className: `cl-chip-sw ${disabled ? "" : color === null ? "is-mixed" : color === "none" || on === !1 ? "is-none" : ""}`,
              "data-tip": !disabled && color === null ? "Mixed colours" : void 0,
              style: !disabled && color && color !== "none" && on !== !1 ? { background: pc(color) } : void 0,
            }),
            p.jsx("span", { className: "cl-chip-lbl", children: label }),
          ],
        },
        key,
      );
  return p.jsxs("aside", {
    className: `panel color-panel ${imagesOnly ? "is-off" : ""}`,
    "aria-label": "Color panel",
    children: [
      p.jsx("div", { className: "cl-head", children: "Colors" }),
      canvasMode
        ? p.jsxs("div", {
            className: "cl-mode",
            children: [
              p.jsx("span", {
                className: `cl-chip-sw ${doc.background ? "" : "is-none"}`,
                style: doc.background ? { background: pc(doc.background) } : void 0,
              }),
              p.jsx("span", { className: "cl-mode-lbl", children: "Canvas" }),
            ],
          })
        : p.jsxs("div", {
            className: "cl-chips",
            role: "radiogroup",
            "aria-label": "Colour target",
            children: [
              chip("stroke", "Outline", strokeColor, strokeOn, !strokeOK),
              chip("fill", texts.length && !shapes.length ? "Text" : "Fill", fillColor, fillOn, imagesOnly),
            ],
          }),
      p.jsxs("div", {
        className: "cl-grid",
        role: "radiogroup",
        "aria-label": `${tgt === "canvas" ? "Canvas" : tgt === "fill" ? "Fill" : "Outline"} colour`,
        "data-tip": imagesOnly ? "Images keep their own colours" : void 0,
        children: [
          ...f1.map((c) =>
            p.jsx(
              "button",
              {
                type: "button",
                role: "radio",
                "aria-checked": current === c.key,
                "aria-label": c.name,
                "data-tip": c.name,
                className: `cl-sw ${current === c.key ? "is-active" : ""}`,
                style: { background: c.hex },
                disabled: imagesOnly,
                onClick: () => apply(c.key),
              },
              c.key,
            ),
          ),
          p.jsx(
            "button",
            {
              type: "button",
              role: "radio",
              "aria-checked": current === "none",
              "aria-label": tgt === "canvas" ? "Transparent" : "None",
              "data-tip": tgt === "canvas" ? "Transparent canvas" : tgt === "fill" && texts.length && !shapes.length ? "Text always has a colour" : `No ${tgt === "fill" ? "fill" : "outline"}`,
              className: `cl-sw cl-wide cl-none cl-none-tile ${current === "none" ? "is-active" : ""}`,
              disabled: imagesOnly || (tgt === "fill" && !shapes.length && !canvasMode),
              onClick: () => apply(null),
              children: p.jsxs("svg", {
                viewBox: "0 0 56 20",
                "aria-hidden": "true",
                children: [
                  p.jsx("circle", { cx: 28, cy: 10, r: 6.5, fill: "none", stroke: "#e5484d", strokeWidth: 2 }),
                  p.jsx("path", { d: "M23.4 14.6L32.6 5.4", stroke: "#e5484d", strokeWidth: 2 }),
                ],
              }),
            },
            "none",
          ),
          ...Object.entries(ssPatterns).map(([k, pt]) => {
            const on = patState === k,
              off = tgt !== "fill" || !shapes.length,
              hex = fillColor && fillColor !== "none" ? pc(fillColor) : "#e8e8e8";
            return p.jsx(
              "button",
              {
                type: "button",
                "aria-pressed": on,
                "aria-label": pt.label,
                "data-tip": off ? `${pt.label}: select a shape and choose Fill` : on ? `${pt.label} (click for solid fill)` : pt.label,
                className: `cl-sw cl-wide cl-pat ${on ? "is-active" : ""}`,
                disabled: off,
                onClick: () => setPattern(on ? null : k),
                children: p.jsx("svg", {
                  viewBox: "0 0 56 18",
                  preserveAspectRatio: "xMidYMid slice",
                  "aria-hidden": "true",
                  children:
                    k === "dots"
                      ? Array.from({ length: 10 }, (_, i) => i).flatMap((i) => [0, 1, 2].map((j) => p.jsx("circle", { cx: 3 + i * 6 + (j % 2) * 3, cy: 3 + j * 6, r: 1.6, fill: hex }, i + "-" + j)))
                      : Array.from({ length: 12 }, (_, i) => i).map((i) => p.jsx("path", { d: `M${i * 6 - 12} 18L${i * 6 + 6} 0`, stroke: hex, strokeWidth: 2 }, i)),
                }),
              },
              k,
            );
          }),
        ],
      }),
    ],
  });
}

// ===================== v3: grid toggle on the canvas =====================
function SsGridToggle() {
  const on = F((s) => s.grid);
  return p.jsxs("button", {
    type: "button",
    className: `grid-toggle ${on ? "is-on" : ""}`,
    "aria-pressed": on,
    "aria-label": on ? "Hide grid" : "Show grid",
    "data-tip": "32 × 32 guide grid (never exported)",
    onClick: () => F.getState().toggle("grid"),
    children: [p.jsx(qS, { size: 14 }), on ? "Grid on" : "Grid off"],
  });
}

// ===================== v4: halftone pattern fills =====================
const ssPatterns = {
  dots: { label: "Halftone dots", size: 14 },
  lines: { label: "Halftone lines (45°)", size: 12 },
};
function ssPatternId(ctx, n) {
  return `sp-${ctx}-${n.id}`;
}
function ssPatternSvg(id, kind, hex) {
  if (kind === "dots")
    return `<pattern id="${id}" patternUnits="userSpaceOnUse" width="14" height="14"><circle cx="3.5" cy="3.5" r="2.7" fill="${hex}"/><circle cx="10.5" cy="10.5" r="2.7" fill="${hex}"/></pattern>`;
  return `<pattern id="${id}" patternUnits="userSpaceOnUse" width="12" height="12" patternTransform="rotate(45)"><rect x="0" y="0" width="4.6" height="12" fill="${hex}"/></pattern>`;
}
function SsPatternDef({ id, kind, hex }) {
  return kind === "dots"
    ? p.jsxs("pattern", {
        id,
        patternUnits: "userSpaceOnUse",
        width: 14,
        height: 14,
        children: [p.jsx("circle", { cx: 3.5, cy: 3.5, r: 2.7, fill: hex }), p.jsx("circle", { cx: 10.5, cy: 10.5, r: 2.7, fill: hex })],
      })
    : p.jsx("pattern", {
        id,
        patternUnits: "userSpaceOnUse",
        width: 12,
        height: 12,
        patternTransform: "rotate(45)",
        children: p.jsx("rect", { x: 0, y: 0, width: 4.6, height: 12, fill: hex }),
      });
}
const ssFillPattern = (n) => (n.type === "shape" && n.fill.enabled && ssPatterns[n.fill.pattern] ? n.fill.pattern : null);

// ===================== v4: inline (custom) geometry =====================
// Results of Unite / Subtract store their own normalised geometry on the node (shapeId "custom").
const ssGeomIds = new WeakMap();
let ssGeomSeq = 0;
function ssGeomKey(g) {
  let k = ssGeomIds.get(g);
  return (k || ((k = "g" + ++ssGeomSeq), ssGeomIds.set(g, k)), k);
}
function ssGeomOf(n) {
  return n.geometry ?? Gf(n.shapeId)?.geometry ?? null;
}
l1.set("custom", { id: "custom", name: "Custom shape", category: "custom", fillRule: "nonzero", geometry: null });

// ===================== v4: path utilities =====================
function ssParseD(d) {
  // M/L/C/Z only (what Shaper produces) -> rings of segments in the same coordinates
  const toks = d.match(/[MLCZ]|-?\d*\.?\d+(?:e-?\d+)?/gi) ?? [],
    subs = [];
  let i = 0,
    cur = null,
    cmd = "";
  const n = () => parseFloat(toks[i++]);
  while (i < toks.length) {
    /^[MLCZ]$/i.test(toks[i]) && (cmd = toks[i++].toUpperCase());
    if (cmd === "M") ((cur = { s: [n(), n()], g: [] }), subs.push(cur), (cmd = "L"));
    else if (cmd === "L") cur.g.push([n(), n()]);
    else if (cmd === "C") cur.g.push([n(), n(), n(), n(), n(), n()]);
    else if (cmd === "Z") cmd = "";
    else i++;
  }
  return subs.filter((s) => s.g.length);
}
function ssFlattenSub(sp, tol) {
  const pts = [sp.s];
  let p0 = sp.s;
  for (const g of sp.g) {
    if (g.length === 2) pts.push([g[0], g[1]]);
    else {
      const dd = Math.max(
          Math.abs((g[0] - p0[0]) * (g[5] - p0[1]) - (g[1] - p0[1]) * (g[4] - p0[0])),
          Math.abs((g[2] - p0[0]) * (g[5] - p0[1]) - (g[3] - p0[1]) * (g[4] - p0[0])),
        ) / (Math.hypot(g[4] - p0[0], g[5] - p0[1]) || 1),
        n = Math.max(2, Math.min(96, Math.ceil(Math.sqrt((3 * Math.max(dd, Math.hypot(g[4] - p0[0], g[5] - p0[1]) * 0.05)) / tol))));
      for (let k = 1; k <= n; k++) pts.push(ssCubicAt(p0, g, k / n));
    }
    p0 = g.slice(-2);
  }
  const out = [];
  for (const q of pts) (!out.length || Math.hypot(q[0] - out[out.length - 1][0], q[1] - out[out.length - 1][1]) > 1e-7) && out.push(q);
  out.length > 2 && Math.hypot(out[0][0] - out[out.length - 1][0], out[0][1] - out[out.length - 1][1]) < 1e-7 && out.pop();
  return out;
}
// leaf-local point -> artboard point
function ssToWorld(n) {
  const r = (n.rotation * Math.PI) / 180,
    c = Math.cos(r),
    s = Math.sin(r),
    fx = n.flipX ? -1 : 1,
    fy = n.flipY ? -1 : 1;
  return ([x, y]) => [n.x + x * fx * c - y * fy * s, n.y + x * fx * s + y * fy * c];
}
function ssToLocal(n) {
  const r = (n.rotation * Math.PI) / 180,
    c = Math.cos(r),
    s = Math.sin(r),
    fx = n.flipX ? -1 : 1,
    fy = n.flipY ? -1 : 1;
  return ([X, Y]) => {
    const dx = X - n.x,
      dy = Y - n.y;
    return [(dx * c + dy * s) * fx, (-dx * s + dy * c) * fy];
  };
}
function ssWorldRings(n, layers, tol = 0.35) {
  const T = ssToWorld(n);
  return ssParseD(Ff(n, layers)).map((sp) => ssFlattenSub(sp, tol).map(T));
}
function ssRingArea(r) {
  let a = 0;
  for (let i = 0; i < r.length; i++) {
    const p = r[i],
      q = r[(i + 1) % r.length];
    a += p[0] * q[1] - q[0] * p[1];
  }
  return a / 2;
}

// ===================== v4: boolean engine (Unite / Subtract) =====================
// Planar-arrangement approach: split every edge at every intersection, classify each piece by
// testing the operands' winding just left and right of it, keep the pieces where the result
// changes, then link them into closed loops. Works for curves (flattened), holes, compound
// paths and disconnected pieces, and treats touching / overlapping edges robustly.
function ssMakeWinding(rings, rule) {
  // row-bucketed winding test
  const edges = [];
  let y0 = 1 / 0,
    y1 = -1 / 0;
  for (const r of rings)
    for (let i = 0; i < r.length; i++) {
      const a = r[i],
        b = r[(i + 1) % r.length];
      a[1] !== b[1] && (edges.push([a[0], a[1], b[0], b[1]]), (y0 = Math.min(y0, a[1], b[1])), (y1 = Math.max(y1, a[1], b[1])));
    }
  const R = Math.max(1, Math.min(512, edges.length >> 2)),
    h = (y1 - y0) / R || 1,
    rows = Array.from({ length: R }, () => []);
  for (const e of edges) {
    const lo = Math.max(0, Math.floor((Math.min(e[1], e[3]) - y0) / h)),
      hi = Math.min(R - 1, Math.floor((Math.max(e[1], e[3]) - y0) / h));
    for (let k = lo; k <= hi; k++) rows[k].push(e);
  }
  return (x, y) => {
    if (y < y0 || y > y1) return !1;
    const row = rows[Math.min(R - 1, Math.max(0, Math.floor((y - y0) / h)))];
    let w = 0;
    for (const [ax, ay, bx, by] of row)
      if (ay <= y ? by > y : by <= y) {
        const t = (y - ay) / (by - ay);
        ax + t * (bx - ax) > x && (w += by > ay ? 1 : -1);
      }
    return rule === "evenodd" ? (w & 1) === 1 : w !== 0;
  };
}
// Planar arrangement shared by Unite, Subtract and Divide: every input edge split at every
// intersection (and collinear overlap), de-duplicated. Returns {edges:[[a,b]], size} or null.
function ssArrangement(operands) {
  // 1. raw segments
  const Q = 1e4,
    snap = (v) => Math.round(v * Q) / Q,
    segs = [];
  let minX = 1 / 0,
    minY = 1 / 0,
    maxX = -1 / 0,
    maxY = -1 / 0;
  for (const o of operands)
    for (const r of o.rings)
      for (let i = 0; i < r.length; i++) {
        const a = [snap(r[i][0]), snap(r[i][1])],
          b = [snap(r[(i + 1) % r.length][0]), snap(r[(i + 1) % r.length][1])];
        if (a[0] === b[0] && a[1] === b[1]) continue;
        segs.push({ a, b, ts: [0, 1] });
        ((minX = Math.min(minX, a[0], b[0])), (minY = Math.min(minY, a[1], b[1])), (maxX = Math.max(maxX, a[0], b[0])), (maxY = Math.max(maxY, a[1], b[1])));
      }
  if (!segs.length) return null;
  const size = Math.max(maxX - minX, maxY - minY) || 1,
    eps = size * 1e-9;
  // 2. intersections via a uniform grid
  const G = Math.max(1, Math.min(256, Math.ceil(Math.sqrt(segs.length)))),
    cw = (maxX - minX) / G || 1,
    ch = (maxY - minY) / G || 1,
    cells = new Map();
  segs.forEach((sg, idx) => {
    const x0 = Math.floor((Math.min(sg.a[0], sg.b[0]) - minX) / cw),
      x1 = Math.floor((Math.max(sg.a[0], sg.b[0]) - minX) / cw),
      yy0 = Math.floor((Math.min(sg.a[1], sg.b[1]) - minY) / ch),
      yy1 = Math.floor((Math.max(sg.a[1], sg.b[1]) - minY) / ch);
    for (let cx = x0; cx <= x1; cx++)
      for (let cy = yy0; cy <= yy1; cy++) {
        const k = cx * 100003 + cy;
        let c = cells.get(k);
        (c || cells.set(k, (c = [])), c.push(idx));
      }
  });
  const seen = new Set();
  for (const c of cells.values())
    for (let i = 0; i < c.length; i++)
      for (let j = i + 1; j < c.length; j++) {
        const A = c[i] < c[j] ? c[i] : c[j],
          B = c[i] < c[j] ? c[j] : c[i],
          key = A * 1048576 + B;
        if (seen.has(key)) continue;
        seen.add(key);
        const s1 = segs[A],
          s2 = segs[B],
          [px, py] = s1.a,
          rx = s1.b[0] - px,
          ry = s1.b[1] - py,
          [qx, qy] = s2.a,
          sx = s2.b[0] - qx,
          sy = s2.b[1] - qy,
          den = rx * sy - ry * sx,
          wx = qx - px,
          wy = qy - py;
        if (Math.abs(den) > eps * Math.max(1, Math.hypot(rx, ry) * Math.hypot(sx, sy))) {
          const t = (wx * sy - wy * sx) / den,
            u = (wx * ry - wy * rx) / den;
          t > -1e-9 && t < 1 + 1e-9 && u > -1e-9 && u < 1 + 1e-9 && (s1.ts.push(Math.min(1, Math.max(0, t))), s2.ts.push(Math.min(1, Math.max(0, u))));
        } else if (Math.abs(wx * ry - wy * rx) <= eps * Math.max(1, Math.hypot(rx, ry))) {
          // collinear: split each at the other's endpoints
          const L1 = rx * rx + ry * ry,
            L2 = sx * sx + sy * sy;
          for (const [P, S, L, ox, oy, dx, dy] of [
            [s2.a, s1, L1, px, py, rx, ry],
            [s2.b, s1, L1, px, py, rx, ry],
            [s1.a, s2, L2, qx, qy, sx, sy],
            [s1.b, s2, L2, qx, qy, sx, sy],
          ]) {
            const t = ((P[0] - ox) * dx + (P[1] - oy) * dy) / (L || 1);
            t > 1e-9 && t < 1 - 1e-9 && S.ts.push(t);
          }
        }
      }
  // 3. split into unique edges
  const vkey = (p) => p[0] + "," + p[1],
    edgeSet = new Map();
  for (const sg of segs) {
    const ts = [...new Set(sg.ts.map((t) => Math.round(t * 1e9) / 1e9))].sort((a, b) => a - b);
    let prev = null;
    for (const t of ts) {
      const pt = [snap(sg.a[0] + (sg.b[0] - sg.a[0]) * t), snap(sg.a[1] + (sg.b[1] - sg.a[1]) * t)];
      if (prev && (prev[0] !== pt[0] || prev[1] !== pt[1])) {
        const k1 = vkey(prev),
          k2 = vkey(pt),
          k = k1 < k2 ? k1 + "|" + k2 : k2 + "|" + k1;
        edgeSet.has(k) || edgeSet.set(k, [prev, pt]);
      }
      prev = pt;
    }
  }
  return { edges: [...edgeSet.values()], size };
}
// Link directed edges (region on the left) into closed loops, then drop collinear points and slivers.
function ssLinkLoops(kept, size) {
  const vkey = (p) => p[0] + "," + p[1];
  // 5. link into loops
  const out = new Map();
  for (const e of kept) {
    const k = vkey(e[0]);
    out.has(k) || out.set(k, []);
    out.get(k).push(e);
  }
  const used = new Set(),
    loops = [];
  for (const e0 of kept) {
    if (used.has(e0)) continue;
    const loop = [e0[0]];
    let e = e0,
      guard = 0;
    while (e && !used.has(e) && guard++ < 2e5) {
      used.add(e);
      loop.push(e[1]);
      const cands = (out.get(vkey(e[1])) ?? []).filter((c) => !used.has(c));
      if (!cands.length) break;
      if (cands.length === 1) e = cands[0];
      else {
        // take the sharpest left turn so touching loops separate cleanly
        const din = Math.atan2(e[1][1] - e[0][1], e[1][0] - e[0][0]);
        let best = null,
          bestA = 1 / 0;
        for (const c of cands) {
          let a = Math.atan2(c[1][1] - c[0][1], c[1][0] - c[0][0]) - din;
          for (; a <= -Math.PI; ) a += 2 * Math.PI;
          for (; a > Math.PI; ) a -= 2 * Math.PI;
          -a < bestA && ((bestA = -a), (best = c));
        }
        e = best;
      }
    }
    loop.length > 3 && loops.push(loop.slice(0, -1));
  }
  // 6. tidy: drop collinear points
  return loops
    .map((r) => {
      const o = [];
      for (let i = 0; i < r.length; i++) {
        const a = r[(i - 1 + r.length) % r.length],
          b = r[i],
          c = r[(i + 1) % r.length],
          cr = (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]);
        Math.abs(cr) > 1e-7 * size * size && o.push(b);
      }
      return o;
    })
    .filter((r) => r.length >= 3 && Math.abs(ssRingArea(r)) > size * size * 1e-9);
}
function ssBoolean(operands, op) {
  // operands: [{rings, rule}] in drawing order; op: "unite" | "subtract" (first minus the rest)
  const tests = operands.map((o) => ssMakeWinding(o.rings, o.rule)),
    inside = (x, y) => {
      if (op === "unite") return tests.some((t) => t(x, y));
      if (!tests[0](x, y)) return !1;
      for (let k = 1; k < tests.length; k++) if (tests[k](x, y)) return !1;
      return !0;
    };
  const A = ssArrangement(operands);
  if (!A) return [];
  const { edges, size } = A,
    kept = [],
    off = size * 2e-5;
  for (const [a, b] of edges) {
    const mx = (a[0] + b[0]) / 2,
      my = (a[1] + b[1]) / 2,
      l = Math.hypot(b[0] - a[0], b[1] - a[1]),
      nx = -(b[1] - a[1]) / l,
      ny = (b[0] - a[0]) / l,
      d = Math.min(off, l * 0.25),
      L = inside(mx + nx * d, my + ny * d),
      Rr = inside(mx - nx * d, my - ny * d);
    L !== Rr && kept.push(L ? [a, b] : [b, a]);
  }
  return ssLinkLoops(kept, size);
}
// Build a custom shape node from world-space rings
function ssNodeFromRings(rings, style, name) {
  let x0 = 1 / 0,
    y0 = 1 / 0,
    x1 = -1 / 0,
    y1 = -1 / 0;
  for (const r of rings) for (const [x, y] of r) ((x0 = Math.min(x0, x)), (y0 = Math.min(y0, y)), (x1 = Math.max(x1, x)), (y1 = Math.max(y1, y)));
  const w = Math.max(1e-6, x1 - x0),
    h = Math.max(1e-6, y1 - y0),
    R = (v) => Math.round(v * 1e6) / 1e6,
    subs = rings.map((r) => ({ s: [R((r[0][0] - x0) / w), R((r[0][1] - y0) / h)], g: r.slice(1).map(([x, y]) => [R((x - x0) / w), R((y - y0) / h)]) }));
  return {
    type: "shape",
    id: yc("s"),
    name,
    shapeId: "custom",
    geometry: { kind: "vec", aspect: w / h, subs },
    x: x0 + w / 2,
    y: y0 + h / 2,
    width: w,
    height: h,
    rotation: 0,
    flipX: !1,
    flipY: !1,
    fill: { ...style.fill },
    stroke: { ...style.stroke },
    opacity: style.opacity,
    rounding: 0,
    visible: !0,
    locked: !1,
  };
}
// v5: "bake" one shape: its current visible outline (rounding, pixelation) becomes new custom
// geometry with a fresh Rounded Edges control. Curves are kept exactly (no flattening).
function ssBakeNode(n, layers) {
  const subs = ssParseD(Ff(n, layers));
  if (!subs.length) return null;
  let x0 = 1 / 0,
    y0 = 1 / 0,
    x1 = -1 / 0,
    y1 = -1 / 0;
  for (const sp of subs) for (const [x, y] of ssFlattenSub(sp, 0.2)) ((x0 = Math.min(x0, x)), (y0 = Math.min(y0, y)), (x1 = Math.max(x1, x)), (y1 = Math.max(y1, y)));
  const w = Math.max(1e-6, x1 - x0),
    h = Math.max(1e-6, y1 - y0),
    R = (v) => Math.round(v * 1e6) / 1e6,
    nx = (x) => R((x - x0) / w),
    ny = (y) => R((y - y0) / h),
    c = ssToWorld(n)([(x0 + x1) / 2, (y0 + y1) / 2]),
    { pixelate: _p, ...rest } = n;
  return {
    ...rest,
    id: yc("s"),
    shapeId: "custom",
    geometry: {
      kind: "vec",
      aspect: w / h,
      subs: subs.map((sp) => ({ s: [nx(sp.s[0]), ny(sp.s[1])], g: sp.g.map((g) => (g.length === 2 ? [nx(g[0]), ny(g[1])] : [nx(g[0]), ny(g[1]), nx(g[2]), ny(g[3]), nx(g[4]), ny(g[5])])) })),
    },
    x: c[0],
    y: c[1],
    width: w,
    height: h,
    rounding: 0,
  };
}
function ssPointInRing(r, x, y) {
  let ins = !1;
  for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
    const [xi, yi] = r[i],
      [xj, yj] = r[j];
    yi > y != yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi && (ins = !ins);
  }
  return ins;
}
// v5: Divide (like Illustrator's Pathfinder > Divide). Every region of the planar arrangement
// bounded by the selected shapes' visible outlines becomes its own independent custom shape,
// styled like the front-most shape covering it. Disconnected parts become separate pieces.
function ssDivide(layers, ids) {
  const order = [];
  wu(layers, (n) => n.type !== "group" && order.push(n.id));
  const leaves = da(layers, ids).filter((n) => n.visible);
  if (leaves.some((n) => n.type !== "shape")) return { error: "Divide works on shapes only (not text or images)." };
  if (leaves.length < 2) return { error: "Select two or more shapes to divide." };
  leaves.sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
  const operands = leaves.map((n) => ({ rings: ssWorldRings(n, layers).filter((r) => r.length >= 3), rule: ssFillRule(n.shapeId) })),
    tests = operands.map((o) => ssMakeWinding(o.rings, o.rule)),
    A = ssArrangement(operands);
  if (!A) return { error: "Nothing to divide." };
  const { edges, size } = A,
    off = size * 2e-5,
    label = (x, y) => tests.map((t) => (t(x, y) ? "1" : "0")).join(""),
    byLabel = new Map(),
    push = (k, e) => (byLabel.has(k) || byLabel.set(k, []), byLabel.get(k).push(e));
  for (const [a, b] of edges) {
    const mx = (a[0] + b[0]) / 2,
      my = (a[1] + b[1]) / 2,
      l = Math.hypot(b[0] - a[0], b[1] - a[1]),
      nx = -(b[1] - a[1]) / l,
      ny = (b[0] - a[0]) / l,
      d = Math.min(off, l * 0.25),
      L = label(mx + nx * d, my + ny * d),
      Rr = label(mx - nx * d, my - ny * d);
    if (L === Rr) continue;
    (L.includes("1") && push(L, [a, b]), Rr.includes("1") && push(Rr, [b, a]));
  }
  const minArea = Math.max(0.5, size * size * 1e-7),
    pieces = [];
  for (const [lab, kept] of byLabel) {
    const loops = ssLinkLoops(kept, size),
      outers = loops.filter((r) => ssRingArea(r) > 0).map((r) => ({ r, a: ssRingArea(r), holes: [] })),
      holes = loops.filter((r) => ssRingArea(r) < 0);
    for (const h of holes) {
      // a point just inside the hole (the region is on the left of each edge, the hole on the right)
      const [a, b] = [h[0], h[1]],
        l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
        e = Math.min(off, l * 0.25),
        px = (a[0] + b[0]) / 2 + ((b[1] - a[1]) / l) * e,
        py = (a[1] + b[1]) / 2 - ((b[0] - a[0]) / l) * e;
      let best = null;
      for (const o of outers) ssPointInRing(o.r, px, py) && (!best || o.a < best.a) && (best = o);
      best && best.holes.push(h);
    }
    const owner = lab.lastIndexOf("1");
    for (const o of outers) {
      const net = o.a + o.holes.reduce((s, h) => s + ssRingArea(h), 0);
      net > minArea && pieces.push({ owner, rings: [o.r, ...o.holes], cy: o.r[0][1], cx: o.r[0][0] });
    }
  }
  if (!pieces.length) return { error: "Nothing to divide." };
  pieces.sort((p1, p2) => p1.owner - p2.owner || p1.cy - p2.cy || p1.cx - p2.cx);
  const nodes = pieces.map((pc) => ssNodeFromRings(pc.rings, leaves[pc.owner], "Divided piece")),
    topIds = Kn(layers, ids),
    tops = [];
  wu(layers, (n) => topIds.includes(n.id) && tops.push(n.id));
  const anchor = tops[tops.length - 1],
    drop = new Set(topIds),
    walk = (l) =>
      l.flatMap((n) => (n.id === anchor ? nodes : drop.has(n.id) ? [] : n.type === "group" ? [{ ...n, children: walk(n.children) }] : [n])).filter((n) => n.type !== "group" || n.children.length),
    out = walk(layers);
  if (out.length > Mt)
    return { error: `Divide would make ${nodes.length} pieces, which goes over the ${Mt}-layer limit (${out.length}). Group or delete some layers first.` };
  if (Dl(out) > 200) return { error: "Divide would make too many objects (200 max). Try fewer shapes." };
  return { layers: out, ids: nodes.map((n) => n.id) };
}
function ssPathfinder(layers, ids, op) {
  // ids: top-level selection (groups count as their shapes). Returns {layers, id} or {error}
  const order = [];
  wu(layers, (n) => n.type !== "group" && order.push(n.id));
  const leaves = da(layers, ids).filter((n) => n.visible);
  if (leaves.some((n) => n.type !== "shape")) return { error: "Pathfinder works on shapes only (not text or images)." };
  if (op === "unite" && leaves.length === 1 && ssFillRule(leaves[0].shapeId) === "nonzero") {
    const baked = ssBakeNode(leaves[0], layers);
    if (!baked) return { error: "Nothing to bake." };
    const walk = (l) => l.map((n) => (n.id === leaves[0].id ? baked : n.type === "group" ? { ...n, children: walk(n.children) } : n));
    return { layers: walk(layers), id: baked.id };
  }
  if (leaves.length < 2 && op !== "unite") return { error: "Select two or more shapes." };
  leaves.sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
  const operands = leaves.map((n) => ({ rings: ssWorldRings(n, layers).filter((r) => r.length >= 3), rule: ssFillRule(n.shapeId) }));
  let rings;
  if (op === "unite") rings = ssBoolean(operands, "unite");
  else {
    // back shape minus everything in front of it
    const front = operands.slice(1).flatMap((o) => o.rings),
      frontUnion = ssBoolean(operands.slice(1), "unite");
    rings = ssBoolean([operands[0], { rings: frontUnion.length ? frontUnion : front, rule: "nonzero" }], "subtract");
  }
  if (!rings.length) return { error: op === "unite" ? "Nothing to unite." : "Nothing is left after subtracting." };
  const styleFrom = op === "unite" ? leaves[leaves.length - 1] : leaves[0],
    node = ssNodeFromRings(rings, styleFrom, op === "unite" ? "Union" : "Subtraction"),
    topIds = Kn(layers, ids),
    tops = [];
  wu(layers, (n) => topIds.includes(n.id) && tops.push(n.id));
  // the result takes the place of the front-most (unite) or back-most (subtract) selected item
  const anchor = op === "unite" ? tops[tops.length - 1] : tops[0],
    drop = new Set(topIds),
    walk = (l) =>
      l.flatMap((n) => (n.id === anchor ? [node] : drop.has(n.id) ? [] : n.type === "group" ? [{ ...n, children: walk(n.children) }] : [n])).filter((n) => n.type !== "group" || n.children.length);
  return { layers: walk(layers), id: node.id };
}

// ===================== v4: Pixelate =====================
// Pixelation is non-destructive: a 0..1 value on a shape or a group. A group shares one pixel grid
// across all of its shapes so the result reads as one piece of pixel art.
function ssPixCells(v) {
  return Math.max(4, Math.round(64 - 60 * Math.min(1, Math.max(0, v))));
}
const ssPixIndexCache = new WeakMap();
function ssPixIndex(layers) {
  let m = ssPixIndexCache.get(layers);
  if (m) return m;
  m = new Map();
  const walk = (l, grid) => {
    for (const n of l) {
      let g = grid;
      if (!g && n.pixelate > 0) {
        const b = Wn([n], [n.id]);
        b && (g = { x0: b.x, y0: b.y, c: Math.max(b.w, b.h) / ssPixCells(n.pixelate) });
      }
      n.type === "group" ? walk(n.children, g) : g && m.set(n.id, g);
    }
  };
  return (walk(layers, null), ssPixIndexCache.set(layers, m), m);
}
function ssPixGridFor(n, layers) {
  if (layers) {
    const g = ssPixIndex(layers).get(n.id);
    if (g) return g;
  }
  if (n.pixelate > 0) {
    const b = Wn([n], [n.id]);
    return b ? { x0: b.x, y0: b.y, c: Math.max(b.w, b.h) / ssPixCells(n.pixelate) } : null;
  }
  return null;
}
// Trace a boolean cell mask into rectilinear loops (filled cells on the left, holes reversed).
function ssTraceMask(mask, W, H) {
  const at = (x, y) => x >= 0 && y >= 0 && x < W && y < H && mask[y * W + x],
    next = new Map(),
    K = (x, y) => y * (W + 1) + x;
  for (let y = 0; y <= H; y++)
    for (let x = 0; x <= W; x++) {
      // horizontal edge between (x,y)-(x+1,y): cell above (x,y-1), below (x,y)
      if (x < W) {
        const up = at(x, y - 1),
          dn = at(x, y);
        up !== dn && (dn ? next.set(K(x + 1, y) + "<", [x, y]) : next.set(K(x, y) + ">", [x + 1, y]));
      }
      if (y < H) {
        const lf = at(x - 1, y),
          rt = at(x, y);
        lf !== rt && (rt ? next.set(K(x, y) + "v", [x, y + 1]) : next.set(K(x, y + 1) + "^", [x, y]));
      }
    }
  // adjacency: start vertex -> list of [dir, end]
  const outs = new Map();
  for (const [k, end] of next) {
    const sv = parseInt(k),
      d = k.slice(-1);
    outs.has(sv) || outs.set(sv, []);
    outs.get(sv).push([d, end]);
  }
  const loops = [],
    used = new Set(),
    turnOrder = { ">": ["v", ">", "^"], "<": ["^", "<", "v"], v: ["<", "v", ">"], "^": [">", "^", "<"] };
  for (const [sv, list] of outs)
    for (const [d0, e0] of list) {
      const id0 = sv + d0;
      if (used.has(id0)) continue;
      const loop = [[sv % (W + 1), Math.floor(sv / (W + 1))]];
      let d = d0,
        e = e0,
        cur = sv,
        guard = 0;
      used.add(id0);
      while (guard++ < 1e6) {
        const nv = K(e[0], e[1]);
        if (nv === sv) break;
        loop.push(e);
        const cand = outs.get(nv) ?? [],
          pick = turnOrder[d].map((t) => cand.find((c) => c[0] === t && !used.has(nv + c[0]))).find(Boolean);
        if (!pick) break;
        (used.add(nv + pick[0]), (cur = nv), (d = pick[0]), (e = pick[1]));
      }
      // drop collinear vertices
      const o = loop.filter((p, i) => {
        const a = loop[(i - 1 + loop.length) % loop.length],
          c = loop[(i + 1) % loop.length];
        return (p[0] - a[0]) * (c[1] - p[1]) - (p[1] - a[1]) * (c[0] - p[0]) !== 0;
      });
      o.length >= 4 && loops.push(o);
    }
  return loops;
}
let ssPixCanvas = null;
const ssPixCache = new Map();
function ssPixelPaths(n, baseD, grid) {
  const st = Wf(n),
    key = `${baseD.length}|${baseD.slice(0, 64)}|${baseD.slice(-32)}|${n.x}|${n.y}|${n.rotation}|${n.flipX}|${n.flipY}|${grid.x0}|${grid.y0}|${grid.c}|${st.strokeWidth}|${st.stroke !== "none"}|${ssFillRule(n.shapeId)}`;
  let r = ssPixCache.get(key);
  if (r) return r;
  const T = ssToWorld(n),
    hw = (st.stroke !== "none" ? st.strokeWidth / 2 : 0) + 1,
    corners = [
      [-n.width / 2 - hw, -n.height / 2 - hw],
      [n.width / 2 + hw, -n.height / 2 - hw],
      [n.width / 2 + hw, n.height / 2 + hw],
      [-n.width / 2 - hw, n.height / 2 + hw],
    ].map(T),
    { x0, y0, c } = grid,
    i0 = Math.floor((Math.min(...corners.map((p) => p[0])) - x0) / c) - 1,
    i1 = Math.ceil((Math.max(...corners.map((p) => p[0])) - x0) / c) + 1,
    j0 = Math.floor((Math.min(...corners.map((p) => p[1])) - y0) / c) - 1,
    j1 = Math.ceil((Math.max(...corners.map((p) => p[1])) - y0) / c) + 1,
    W = Math.min(400, i1 - i0),
    H = Math.min(400, j1 - j0);
  ssPixCanvas || (ssPixCanvas = document.createElement("canvas"));
  ((ssPixCanvas.width = W), (ssPixCanvas.height = H));
  const ctx = ssPixCanvas.getContext("2d", { willReadFrequently: !0 }),
    path = new Path2D(baseD),
    r_ = (n.rotation * Math.PI) / 180,
    draw = (stroke) => {
      (ctx.setTransform(1, 0, 0, 1, 0, 0), ctx.clearRect(0, 0, W, H));
      (ctx.setTransform(1 / c, 0, 0, 1 / c, -(x0 / c + i0), -(y0 / c + j0)), ctx.translate(n.x, n.y), ctx.rotate(r_), ctx.scale(n.flipX ? -1 : 1, n.flipY ? -1 : 1));
      stroke
        ? ((ctx.lineWidth = st.strokeWidth), (ctx.lineJoin = "round"), (ctx.lineCap = "round"), ctx.stroke(path))
        : ctx.fill(path, ssFillRule(n.shapeId));
      const px = ctx.getImageData(0, 0, W, H).data,
        m = new Uint8Array(W * H);
      for (let k = 0; k < W * H; k++) m[k] = px[k * 4 + 3] >= 128 ? 1 : 0;
      return m;
    },
    L = ssToLocal(n),
    toD = (mask) => {
      let d = "";
      for (const loop of ssTraceMask(mask, W, H)) {
        d += loop.map((q, k) => {
          const [lx, ly] = L([x0 + (q[0] + i0) * c, y0 + (q[1] + j0) * c]);
          return (k ? "L" : "M") + ssFmt(lx) + " " + ssFmt(ly);
        }).join("") + "Z";
      }
      return d;
    };
  r = { fill: toD(draw(!1)), stroke: st.stroke !== "none" ? toD(draw(!0)) : "" };
  return (ssPixCache.size > 400 && ssPixCache.clear(), ssPixCache.set(key, r), r);
}

function s5() {
  r5();
  const l = Ul((a) => a.open);
  return p.jsxs(p.Fragment, {
    children: [
      p.jsxs("div", {
        className: "narrow-note",
        children: [
          p.jsx("h1", { children: "Shaper needs a wider screen" }),
          p.jsx("p", {
            children:
              "This version is designed for desktop browsers. Open it on a computer, or widen this window to at least 900 pixels.",
          }),
        ],
      }),
      p.jsxs("div", {
        className: "app",
        children: [
          p.jsx(e5, {}),
          p.jsx(SsControlBar, {}),
          p.jsx(SsTypeBar, {}),
          p.jsx(SsShapePanel, {}),
          p.jsxs("main", { className: "workspace", "aria-label": "Canvas", children: [p.jsx(cS, {}), p.jsx(SsGridToggle, {})] }),
          p.jsx(SsOutlineBar, {}),
          p.jsx(SsLayerPanel, {}),
          p.jsx(SsColorPanel, {}),
          p.jsx(t5, {}),
          l === "export" && p.jsx(i5, {}),
          l === "shortcuts" && p.jsx(o5, {}),
          p.jsx(hz, {}),
          p.jsx(c5, {}),
          p.jsx(ShapesmithContextMenu, {}),
          p.jsx(dz, {}),
        ],
      }),
    ],
  });
}
function f5(l) {
  try {
    return window.localStorage.getItem(l);
  } catch {
    return null;
  }
}
function d5(l, a) {
  try {
    return (window.localStorage.setItem(l, a), !0);
  } catch {
    return !1;
  }
}
const dv = "shaper.autosave.v1",
  ssLegacyAutosave = "shapesmith.autosave.v1";
function h5() {
  const l = f5(dv) ?? f5(ssLegacyAutosave);
  if (!l) return !1;
  try {
    const { project: a, dirty: u } = JSON.parse(l),
      o = uv(JSON.stringify(a));
    return o.ok ? (F.getState().loadProject(o.doc, o.name), u && F.setState({ dirty: !0 }), !0) : !1;
  } catch {
    return !1;
  }
}
function m5() {
  let l,
    a = "";
  const u = () => {
    const o = F.getState(),
      s = JSON.stringify({ project: iv(o.doc, o.projectName), dirty: o.dirty, savedAt: Date.now() });
    s !== a && ((a = s), d5(dv, s));
  };
  (F.subscribe((o, s) => {
    (o.doc === s.doc && o.projectName === s.projectName && o.dirty === s.dirty) ||
      (window.clearTimeout(l), (l = window.setTimeout(u, 300)));
  }),
    window.addEventListener("beforeunload", u),
    window.addEventListener("pagehide", u));
}
h5();
m5();
b_.createRoot(document.getElementById("root")).render(p.jsx(se.StrictMode, { children: p.jsx(s5, {}) }));
