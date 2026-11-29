/**
 * Shape geometry engine.
 *
 * Shapes are authored in any convenient coordinate space, then normalized so their
 * tight bounding box becomes the unit square (0..1). The original width/height ratio
 * is kept as `aspect`, which becomes the default proportion when the shape is placed.
 *
 * Two geometry kinds:
 *  - "poly": straight-edged polygons. Corners can be rounded at render time, in real
 *    artboard units, so rounding stays circular even when the shape is stretched.
 *  - "path": curves (lines + cubic Béziers only). Scaling cubic Béziers is exact, so
 *    any width/height produces a clean result.
 *
 * Renderers ask for `geometryToPath(geom, width, height, cornerRadius)`, which returns
 * an SVG path string centred on (0,0). The same string is used for the canvas,
 * thumbnails and raster export, so what you see is what you export.
 */

export type Pt = readonly [number, number];

export type Seg =
  | { t: 'M'; x: number; y: number }
  | { t: 'L'; x: number; y: number }
  | { t: 'C'; x1: number; y1: number; x2: number; y2: number; x: number; y: number }
  | { t: 'Z' };

export interface PathGeometry {
  kind: 'path';
  segs: Seg[];
  aspect: number;
}
export interface PolyGeometry {
  kind: 'poly';
  rings: Pt[][];
  aspect: number;
}
export type Geometry = PathGeometry | PolyGeometry;

const DEG = Math.PI / 180;

/* ------------------------------------------------------------------ */
/* Path builder                                                        */
/* ------------------------------------------------------------------ */

export class PathBuilder {
  segs: Seg[] = [];
  private cur: Pt | null = null;
  private start: Pt | null = null;

  moveTo(x: number, y: number) {
    this.segs.push({ t: 'M', x, y });
    this.cur = [x, y];
    this.start = [x, y];
    return this;
  }
  lineTo(x: number, y: number) {
    if (!this.cur) return this.moveTo(x, y);
    this.segs.push({ t: 'L', x, y });
    this.cur = [x, y];
    return this;
  }
  curveTo(x1: number, y1: number, x2: number, y2: number, x: number, y: number) {
    if (!this.cur) this.moveTo(x1, y1);
    this.segs.push({ t: 'C', x1, y1, x2, y2, x, y });
    this.cur = [x, y];
    return this;
  }
  /** Quadratic curve expressed as an exact cubic. */
  quadTo(cx: number, cy: number, x: number, y: number) {
    const [x0, y0] = this.cur ?? [cx, cy];
    return this.curveTo(
      x0 + (2 / 3) * (cx - x0),
      y0 + (2 / 3) * (cy - y0),
      x + (2 / 3) * (cx - x),
      y + (2 / 3) * (cy - y),
      x,
      y,
    );
  }
  close() {
    this.segs.push({ t: 'Z' });
    this.cur = this.start;
    return this;
  }
  /**
   * Elliptical arc from angle a0 to a1 (degrees, screen coordinates: 0 = right,
   * 90 = down). Goes in the direction of a1 - a0. Connects with a line from the
   * current point if needed.
   */
  arc(cx: number, cy: number, rx: number, ry: number, a0: number, a1: number) {
    const sx = cx + rx * Math.cos(a0 * DEG);
    const sy = cy + ry * Math.sin(a0 * DEG);
    if (!this.cur) this.moveTo(sx, sy);
    else if (Math.hypot(this.cur[0] - sx, this.cur[1] - sy) > 1e-9) this.lineTo(sx, sy);
    const total = a1 - a0;
    const n = Math.max(1, Math.ceil(Math.abs(total) / 90 - 1e-9));
    const step = total / n;
    const k = (4 / 3) * Math.tan((step * DEG) / 4);
    for (let i = 0; i < n; i++) {
      const t0 = (a0 + step * i) * DEG;
      const t1 = (a0 + step * (i + 1)) * DEG;
      const c0 = Math.cos(t0), s0 = Math.sin(t0), c1 = Math.cos(t1), s1 = Math.sin(t1);
      this.curveTo(
        cx + rx * (c0 - k * s0),
        cy + ry * (s0 + k * c0),
        cx + rx * (c1 + k * s1),
        cy + ry * (s1 - k * c1),
        cx + rx * c1,
        cy + ry * s1,
      );
    }
    return this;
  }
  /** Full ellipse as its own closed subpath. `reverse` draws it counter-clockwise. */
  ellipse(cx: number, cy: number, rx: number, ry: number, reverse = false) {
    this.cur = null;
    this.arc(cx, cy, rx, ry, 0, reverse ? -360 : 360);
    return this.close();
  }
  /** Closed smooth curve through the given points (Catmull-Rom). */
  smoothClosed(pts: Pt[]) {
    const n = pts.length;
    this.cur = null;
    this.moveTo(pts[0][0], pts[0][1]);
    for (let i = 0; i < n; i++) {
      const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
      this.curveTo(
        p1[0] + (p2[0] - p0[0]) / 6,
        p1[1] + (p2[1] - p0[1]) / 6,
        p2[0] - (p3[0] - p1[0]) / 6,
        p2[1] - (p3[1] - p1[1]) / 6,
        p2[0],
        p2[1],
      );
    }
    return this.close();
  }
  /** Open smooth curve through points, continuing from the current point (line to first). */
  smoothOpen(pts: Pt[]) {
    const n = pts.length;
    this.lineTo(pts[0][0], pts[0][1]);
    for (let i = 0; i < n - 1; i++) {
      const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(n - 1, i + 2)];
      this.curveTo(
        p1[0] + (p2[0] - p0[0]) / 6,
        p1[1] + (p2[1] - p0[1]) / 6,
        p2[0] - (p3[0] - p1[0]) / 6,
        p2[1] - (p3[1] - p1[1]) / 6,
        p2[0],
        p2[1],
      );
    }
    return this;
  }
  /** Start a new subpath without closing the previous one explicitly. */
  newSubpath() {
    this.cur = null;
    return this;
  }
}

/* ------------------------------------------------------------------ */
/* Normalization                                                       */
/* ------------------------------------------------------------------ */

function cubicAt(p0: number, p1: number, p2: number, p3: number, t: number) {
  const u = 1 - t;
  return u * u * u * p0 + 3 * u * u * t * p1 + 3 * u * t * t * p2 + t * t * t * p3;
}

function pathBounds(segs: Seg[]) {
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  const add = (x: number, y: number) => {
    if (x < minX) minX = x;
    if (y < minY) minY = y;
    if (x > maxX) maxX = x;
    if (y > maxY) maxY = y;
  };
  let cx = 0, cy = 0;
  for (const s of segs) {
    if (s.t === 'M' || s.t === 'L') {
      add(s.x, s.y);
      cx = s.x;
      cy = s.y;
    } else if (s.t === 'C') {
      for (let i = 1; i <= 24; i++) {
        const t = i / 24;
        add(cubicAt(cx, s.x1, s.x2, s.x, t), cubicAt(cy, s.y1, s.y2, s.y, t));
      }
      cx = s.x;
      cy = s.y;
    }
  }
  return { minX, minY, w: maxX - minX, h: maxY - minY };
}

export function finishPath(b: PathBuilder): PathGeometry {
  const { minX, minY, w, h } = pathBounds(b.segs);
  const nx = (x: number) => (x - minX) / w;
  const ny = (y: number) => (y - minY) / h;
  const segs: Seg[] = b.segs.map((s) => {
    switch (s.t) {
      case 'M':
      case 'L':
        return { t: s.t, x: nx(s.x), y: ny(s.y) };
      case 'C':
        return { t: 'C', x1: nx(s.x1), y1: ny(s.y1), x2: nx(s.x2), y2: ny(s.y2), x: nx(s.x), y: ny(s.y) };
      default:
        return s;
    }
  });
  return { kind: 'path', segs, aspect: w / h };
}

export function polygon(...rings: Pt[][]): PolyGeometry {
  const all = rings.flat();
  const xs = all.map((p) => p[0]);
  const ys = all.map((p) => p[1]);
  const minX = Math.min(...xs), minY = Math.min(...ys);
  const w = Math.max(...xs) - minX, h = Math.max(...ys) - minY;
  return {
    kind: 'poly',
    rings: rings.map((r) => r.map(([x, y]) => [(x - minX) / w, (y - minY) / h] as Pt)),
    aspect: w / h,
  };
}

/* ------------------------------------------------------------------ */
/* Helpers for authoring                                               */
/* ------------------------------------------------------------------ */

export function regularPoints(n: number, rotationDeg = -90, r = 1): Pt[] {
  return Array.from({ length: n }, (_, i) => {
    const a = (rotationDeg + (360 / n) * i) * DEG;
    return [r * Math.cos(a), r * Math.sin(a)] as Pt;
  });
}

export function starPoints(n: number, inner: number, rotationDeg = -90): Pt[] {
  const pts: Pt[] = [];
  for (let i = 0; i < n * 2; i++) {
    const r = i % 2 === 0 ? 1 : inner;
    const a = (rotationDeg + (180 / n) * i) * DEG;
    pts.push([r * Math.cos(a), r * Math.sin(a)]);
  }
  return pts;
}

/** Angle in degrees of point p seen from centre c. */
export function angleOf(c: Pt, p: Pt) {
  return Math.atan2(p[1] - c[1], p[0] - c[0]) / DEG;
}

/** Intersections of two circles (0 or 2 points). */
export function circleIntersections(c1: Pt, r1: number, c2: Pt, r2: number): Pt[] {
  const dx = c2[0] - c1[0], dy = c2[1] - c1[1];
  const d = Math.hypot(dx, dy);
  if (d > r1 + r2 || d < Math.abs(r1 - r2) || d === 0) return [];
  const a = (r1 * r1 - r2 * r2 + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, r1 * r1 - a * a));
  const mx = c1[0] + (a * dx) / d, my = c1[1] + (a * dy) / d;
  return [
    [mx + (h * dy) / d, my - (h * dx) / d],
    [mx - (h * dy) / d, my + (h * dx) / d],
  ];
}

/** A band of constant thickness that follows a centre line given by fn(t), t in 0..1. */
export function ribbon(fn: (t: number) => Pt, thickness: number, samples = 48): PathGeometry {
  const center: Pt[] = Array.from({ length: samples + 1 }, (_, i) => fn(i / samples));
  const left: Pt[] = [], right: Pt[] = [];
  for (let i = 0; i <= samples; i++) {
    const a = center[Math.max(0, i - 1)], b = center[Math.min(samples, i + 1)];
    const dx = b[0] - a[0], dy = b[1] - a[1];
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len, ny = dx / len;
    const [x, y] = center[i];
    left.push([x + (nx * thickness) / 2, y + (ny * thickness) / 2]);
    right.push([x - (nx * thickness) / 2, y - (ny * thickness) / 2]);
  }
  const b = new PathBuilder();
  b.moveTo(left[0][0], left[0][1]);
  b.smoothOpen(left);
  b.smoothOpen(right.reverse());
  b.close();
  return finishPath(b);
}

/* ------------------------------------------------------------------ */
/* Rendering to SVG path strings                                       */
/* ------------------------------------------------------------------ */

const f = (n: number) => (Math.round(n * 100) / 100).toString();

function roundedRing(pts: Pt[], radius: number): string {
  const n = pts.length;
  if (radius <= 0.01) {
    return 'M' + pts.map((p) => `${f(p[0])} ${f(p[1])}`).join('L') + 'Z';
  }
  const K = 0.5523;
  let d = '';
  for (let i = 0; i < n; i++) {
    const prev = pts[(i - 1 + n) % n], v = pts[i], next = pts[(i + 1) % n];
    const l1 = Math.hypot(prev[0] - v[0], prev[1] - v[1]);
    const l2 = Math.hypot(next[0] - v[0], next[1] - v[1]);
    const t = Math.min(radius, l1 / 2, l2 / 2);
    const a: Pt = [v[0] + ((prev[0] - v[0]) / l1) * t, v[1] + ((prev[1] - v[1]) / l1) * t];
    const b: Pt = [v[0] + ((next[0] - v[0]) / l2) * t, v[1] + ((next[1] - v[1]) / l2) * t];
    d += (i === 0 ? 'M' : 'L') + `${f(a[0])} ${f(a[1])}`;
    d +=
      `C${f(a[0] + (v[0] - a[0]) * K)} ${f(a[1] + (v[1] - a[1]) * K)} ` +
      `${f(b[0] + (v[0] - b[0]) * K)} ${f(b[1] + (v[1] - b[1]) * K)} ${f(b[0])} ${f(b[1])}`;
  }
  return d + 'Z';
}

/** SVG path data for a geometry at a given size, centred on the origin. */
export function geometryToPath(g: Geometry, width: number, height: number, cornerRadius = 0): string {
  const X = (x: number) => (x - 0.5) * width;
  const Y = (y: number) => (y - 0.5) * height;
  if (g.kind === 'poly') {
    return g.rings.map((r) => roundedRing(r.map(([x, y]) => [X(x), Y(y)] as Pt), cornerRadius)).join('');
  }
  let d = '';
  for (const s of g.segs) {
    if (s.t === 'M' || s.t === 'L') d += `${s.t}${f(X(s.x))} ${f(Y(s.y))}`;
    else if (s.t === 'C')
      d += `C${f(X(s.x1))} ${f(Y(s.y1))} ${f(X(s.x2))} ${f(Y(s.y2))} ${f(X(s.x))} ${f(Y(s.y))}`;
    else d += 'Z';
  }
  return d;
}
