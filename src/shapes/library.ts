/**
 * THE SHAPE LIBRARY.
 *
 * To add a shape: add an entry to SHAPES below. Give it a unique, permanent `id`
 * (saved project files refer to shapes by id), a display name, a category and a
 * geometry built with the helpers in ./geometry.ts.
 *
 * Polygons (built with `polygon(...)`) automatically support rounded corners.
 */
import {
  PathBuilder,
  angleOf,
  circleIntersections,
  finishPath,
  polygon,
  regularPoints,
  ribbon,
  starPoints,
  type Geometry,
  type Pt,
} from './geometry';

export type ShapeCategory = 'basic' | 'construction' | 'symbols' | 'organic';

export const CATEGORIES: { id: ShapeCategory; name: string }[] = [
  { id: 'basic', name: 'Basic Geometry' },
  { id: 'construction', name: 'Construction' },
  { id: 'symbols', name: 'Symbols' },
  { id: 'organic', name: 'Organic' },
];

export interface ShapeDef {
  id: string;
  name: string;
  category: ShapeCategory;
  geometry: Geometry;
  /** Corner radius (artboard units) applied when the shape is first placed. */
  defaultCornerRadius?: number;
}

const DEG = Math.PI / 180;
const path = (build: (b: PathBuilder) => void) => {
  const b = new PathBuilder();
  build(b);
  return finishPath(b);
};

/** Arc around `c` from point `from` to point `to`, choosing the direction whose midpoint satisfies `keep`. */
function arcBetween(b: PathBuilder, c: Pt, r: number, from: Pt, to: Pt, keep: (p: Pt) => boolean) {
  const a0 = angleOf(c, from);
  const a1 = angleOf(c, to);
  const pos = (((a1 - a0) % 360) + 360) % 360;
  for (const d of [pos, pos - 360]) {
    const mid = (a0 + d / 2) * DEG;
    if (keep([c[0] + r * Math.cos(mid), c[1] + r * Math.sin(mid)])) {
      b.arc(c[0], c[1], r, r, a0, a0 + d);
      return;
    }
  }
  b.arc(c[0], c[1], r, r, a0, a0 + pos);
}
const inside = (c: Pt, r: number) => (p: Pt) => Math.hypot(p[0] - c[0], p[1] - c[1]) < r;

/** Normalise an angle so it is greater than `after`. */
const above = (a: number, after: number) => {
  while (a <= after) a += 360;
  return a;
};

const scaleX = (pts: Pt[], sx: number): Pt[] => pts.map(([x, y]) => [x * sx, y] as Pt);

/* ----------------------------- shapes ------------------------------ */

const rect = (w: number, h: number): Pt[] => [[0, 0], [w, 0], [w, h], [0, h]];

const moon = path((b) => {
  const c1: Pt = [0, 0], r1 = 1, c2: Pt = [0.5, -0.3], r2 = 0.85;
  const [p, q] = circleIntersections(c1, r1, c2, r2);
  arcBetween(b, c1, r1, p, q, (m) => !inside(c2, r2)(m));
  arcBetween(b, c2, r2, q, p, inside(c1, r1));
  b.close();
});

const cloud = path((b) => {
  const cs: [Pt, number][] = [
    [[0.2, 0.7], 0.2],
    [[0.43, 0.45], 0.27],
    [[0.7, 0.5], 0.22],
    [[0.86, 0.76], 0.14],
  ];
  const upper = (i: number) => {
    const pts = circleIntersections(cs[i][0], cs[i][1], cs[i + 1][0], cs[i + 1][1]);
    return pts[0][1] < pts[1][1] ? pts[0] : pts[1];
  };
  const joins = [upper(0), upper(1), upper(2)];
  let a0 = 90;
  b.moveTo(cs[0][0][0], cs[0][0][1] + cs[0][1]);
  for (let i = 0; i < cs.length; i++) {
    const [c, r] = cs[i];
    if (i > 0) a0 = angleOf(c, joins[i - 1]);
    const a1 = i < cs.length - 1 ? angleOf(c, joins[i]) : 90;
    b.arc(c[0], c[1], r, r, a0, above(a1, a0));
  }
  b.close();
});

const teardrop = path((b) => {
  const d = 2.3;
  const beta = Math.acos(1 / d) / DEG;
  b.moveTo(0, -d);
  b.arc(0, 0, 1, 1, -90 + beta, 270 - beta);
  b.close();
});

const splat = path((b) => {
  const big = [1, 0.86, 1.08, 0.92, 1.02, 0.8, 1.1, 0.9, 0.98, 0.84];
  const pts: Pt[] = [];
  big.forEach((r, i) => {
    const a = ((360 / big.length) * i - 90) * DEG;
    const a2 = a + (180 / big.length) * DEG;
    pts.push([r * Math.cos(a), r * Math.sin(a)]);
    pts.push([0.58 * Math.cos(a2), 0.58 * Math.sin(a2)]);
  });
  b.smoothClosed(pts);
  b.ellipse(1.28, -0.55, 0.1, 0.1);
  b.ellipse(-1.15, 0.72, 0.13, 0.13);
  b.ellipse(0.35, 1.3, 0.07, 0.07);
});

const sun = path((b) => {
  b.ellipse(0, 0, 0.55, 0.55);
  const rays = 12;
  for (let i = 0; i < rays; i++) {
    const a = (360 / rays) * i - 90;
    const p = (ang: number, r: number) => [r * Math.cos(ang * DEG), r * Math.sin(ang * DEG)] as const;
    const tip = p(a, 1), l = p(a - 8, 0.68), r = p(a + 8, 0.68);
    b.newSubpath().moveTo(l[0], l[1]).lineTo(tip[0], tip[1]).lineTo(r[0], r[1]).close();
  }
});

const sCurve = ribbon((t) => {
  if (t < 0.5) {
    const a = (-20 - 250 * (t / 0.5)) * DEG;
    return [0.5 * Math.cos(a), -0.5 + 0.5 * Math.sin(a)];
  }
  const a = (-90 + 250 * ((t - 0.5) / 0.5)) * DEG;
  return [0.5 * Math.cos(a), 0.5 + 0.5 * Math.sin(a)];
}, 0.26, 64);

export const SHAPES: ShapeDef[] = [
  /* ---------- Basic Geometry ---------- */
  { id: 'circle', name: 'Circle', category: 'basic', geometry: path((b) => b.ellipse(0, 0, 1, 1)) },
  { id: 'ellipse', name: 'Ellipse', category: 'basic', geometry: path((b) => b.ellipse(0, 0, 1.5, 1)) },
  { id: 'square', name: 'Square', category: 'basic', geometry: polygon(rect(1, 1)) },
  { id: 'rectangle', name: 'Rectangle', category: 'basic', geometry: polygon(rect(1.6, 1)) },
  { id: 'rounded-square', name: 'Rounded Square', category: 'basic', geometry: polygon(rect(1, 1)), defaultCornerRadius: 50 },
  { id: 'rounded-rectangle', name: 'Rounded Rectangle', category: 'basic', geometry: polygon(rect(1.6, 1)), defaultCornerRadius: 40 },
  { id: 'triangle', name: 'Equilateral Triangle', category: 'basic', geometry: polygon([[0.5, 0], [1, Math.sqrt(3) / 2], [0, Math.sqrt(3) / 2]]) },
  { id: 'right-triangle', name: 'Right Triangle', category: 'basic', geometry: polygon([[0, 0], [1, 1], [0, 1]]) },
  { id: 'diamond', name: 'Diamond', category: 'basic', geometry: polygon([[0.375, 0], [0.75, 0.5], [0.375, 1], [0, 0.5]]) },
  { id: 'parallelogram', name: 'Parallelogram', category: 'basic', geometry: polygon([[0.4, 0], [1.6, 0], [1.2, 1], [0, 1]]) },
  { id: 'trapezoid', name: 'Trapezoid', category: 'basic', geometry: polygon([[0.3, 0], [1.1, 0], [1.4, 1], [0, 1]]) },
  { id: 'pentagon', name: 'Pentagon', category: 'basic', geometry: polygon(regularPoints(5)) },
  { id: 'hexagon', name: 'Hexagon', category: 'basic', geometry: polygon(regularPoints(6, 0)) },
  { id: 'heptagon', name: 'Heptagon', category: 'basic', geometry: polygon(regularPoints(7)) },
  { id: 'octagon', name: 'Octagon', category: 'basic', geometry: polygon(regularPoints(8, -90 + 22.5)) },
  { id: 'nonagon', name: 'Nonagon', category: 'basic', geometry: polygon(regularPoints(9)) },

  /* ---------- Construction ---------- */
  { id: 'semicircle', name: 'Semicircle', category: 'construction', geometry: path((b) => b.arc(0, 0, 1, 1, 180, 360).close()) },
  { id: 'quarter-circle', name: 'Quarter Circle', category: 'construction', geometry: path((b) => b.moveTo(0, 0).arc(0, 0, 1, 1, -90, 0).close()) },
  { id: 'three-quarter-circle', name: 'Three-Quarter Circle', category: 'construction', geometry: path((b) => b.moveTo(0, 0).arc(0, 0, 1, 1, 0, 270).close()) },
  { id: 'ring', name: 'Ring', category: 'construction', geometry: path((b) => b.ellipse(0, 0, 1, 1).ellipse(0, 0, 0.62, 0.62, true)) },
  { id: 'half-ring', name: 'Half Ring', category: 'construction', geometry: path((b) => b.arc(0, 0, 1, 1, 180, 360).arc(0, 0, 0.58, 0.58, 360, 180).close()) },
  { id: 'crescent', name: 'Crescent', category: 'construction', geometry: path((b) => b.arc(0, 0, 1, 1, 270, 90).arc(0, 0, 0.45, 1, 90, 270).close()) },
  {
    id: 'arch', name: 'Arch', category: 'construction',
    geometry: path((b) => b.moveTo(-1, 1).lineTo(-1, 0).arc(0, 0, 1, 1, 180, 360).lineTo(1, 1).lineTo(0.5, 1).lineTo(0.5, 0).arc(0, 0, 0.5, 0.5, 360, 180).lineTo(-0.5, 1).close()),
  },
  { id: 'curved-wedge', name: 'Curved Wedge', category: 'construction', geometry: path((b) => b.arc(0, 0, 1, 1, -125, -55).arc(0, 0, 0.42, 0.42, -55, -125).close()) },
  { id: 'straight-wedge', name: 'Straight Wedge', category: 'construction', geometry: polygon([[0, 0], [2.4, 0.5], [0, 1]]) },
  { id: 'chevron', name: 'Chevron', category: 'construction', geometry: polygon(scaleX([[0, 0.6], [0.5, 0], [1, 0.6], [1, 1], [0.5, 0.4], [0, 1]], 1.4)) },
  { id: 'l-shape', name: 'L-Shape', category: 'construction', geometry: polygon([[0, 0], [0.36, 0], [0.36, 0.64], [1, 0.64], [1, 1], [0, 1]]) },
  { id: 'u-shape', name: 'U-Shape', category: 'construction', geometry: polygon([[0, 0], [0.3, 0], [0.3, 0.7], [0.7, 0.7], [0.7, 0], [1, 0], [1, 1], [0, 1]]) },
  {
    id: 'capsule', name: 'Capsule', category: 'construction',
    geometry: path((b) => b.moveTo(-0.75, -0.5).lineTo(0.75, -0.5).arc(0.75, 0, 0.5, 0.5, -90, 90).lineTo(-0.75, 0.5).arc(-0.75, 0, 0.5, 0.5, 90, 270).close()),
  },
  {
    id: 'curved-triangle', name: 'Curved Triangle', category: 'construction',
    geometry: path((b) => {
      const h = Math.sqrt(3) / 2;
      b.moveTo(0.5, 0).arc(0, h, 1, 1, -60, 0).arc(0.5, 0, 1, 1, 60, 120).arc(1, h, 1, 1, 180, 240).close();
    }),
  },
  { id: 'tapered-rectangle', name: 'Tapered Rectangle', category: 'construction', geometry: polygon([[0, 0.22], [2.5, 0], [2.5, 1], [0, 0.78]]) },
  { id: 'curved-strip', name: 'Curved Strip', category: 'construction', geometry: ribbon((t) => [t * 2, -Math.sin(t * Math.PI) * 0.55], 0.28) },
  { id: 'wave', name: 'Wave', category: 'construction', geometry: ribbon((t) => [t * 4, Math.sin(t * 4 * Math.PI) * 0.32], 0.28, 96) },
  { id: 's-curve', name: 'S-Curve', category: 'construction', geometry: sCurve },

  /* ---------- Symbols ---------- */
  { id: 'star-4', name: 'Four-Point Star', category: 'symbols', geometry: polygon(starPoints(4, 0.36)) },
  { id: 'star-5', name: 'Five-Point Star', category: 'symbols', geometry: polygon(starPoints(5, 0.4)) },
  { id: 'star-6', name: 'Six-Point Star', category: 'symbols', geometry: polygon(starPoints(6, 0.58)) },
  { id: 'star-8', name: 'Eight-Point Star', category: 'symbols', geometry: polygon(starPoints(8, 0.52)) },
  { id: 'star-12', name: 'Twelve-Point Star', category: 'symbols', geometry: polygon(starPoints(12, 0.74)) },
  {
    id: 'sparkle', name: 'Sparkle', category: 'symbols',
    geometry: path((b) => b.moveTo(0, -1).quadTo(0.1, -0.1, 1, 0).quadTo(0.1, 0.1, 0, 1).quadTo(-0.1, 0.1, -1, 0).quadTo(-0.1, -0.1, 0, -1).close()),
  },
  {
    id: 'heart', name: 'Heart', category: 'symbols',
    geometry: path((b) =>
      b.moveTo(0.5, 0.24).curveTo(0.5, 0.1, 0.37, 0, 0.23, 0).curveTo(0.08, 0, 0, 0.13, 0, 0.29)
        .curveTo(0, 0.56, 0.28, 0.75, 0.5, 0.98).curveTo(0.72, 0.75, 1, 0.56, 1, 0.29)
        .curveTo(1, 0.13, 0.92, 0, 0.77, 0).curveTo(0.63, 0, 0.5, 0.1, 0.5, 0.24).close()),
  },
  {
    id: 'cross', name: 'Cross', category: 'symbols',
    geometry: polygon([[0.36, 0], [0.64, 0], [0.64, 0.3], [1, 0.3], [1, 0.56], [0.64, 0.56], [0.64, 1.35], [0.36, 1.35], [0.36, 0.56], [0, 0.56], [0, 0.3], [0.36, 0.3]]),
  },
  {
    id: 'plus', name: 'Plus', category: 'symbols',
    geometry: polygon([[1, 0], [2, 0], [2, 1], [3, 1], [3, 2], [2, 2], [2, 3], [1, 3], [1, 2], [0, 2], [0, 1], [1, 1]]),
  },
  { id: 'minus', name: 'Minus', category: 'symbols', geometry: polygon(rect(3, 1)) },
  { id: 'arrow', name: 'Arrow', category: 'symbols', geometry: polygon([[0, 0.34], [1, 0.34], [1, 0], [1.6, 0.5], [1, 1], [1, 0.66], [0, 0.66]]) },
  { id: 'lightning', name: 'Lightning Bolt', category: 'symbols', geometry: polygon([[0.58, 0], [0.12, 0.56], [0.44, 0.56], [0.3, 1], [0.86, 0.4], [0.54, 0.4], [0.74, 0]]) },
  { id: 'sun', name: 'Sun', category: 'symbols', geometry: sun },
  { id: 'moon', name: 'Moon', category: 'symbols', geometry: moon },
  {
    id: 'shield', name: 'Shield', category: 'symbols',
    geometry: path((b) => b.moveTo(0, 0.12).lineTo(0.5, 0).lineTo(1, 0.12).lineTo(1, 0.5).curveTo(1, 0.78, 0.76, 0.92, 0.5, 1.05).curveTo(0.24, 0.92, 0, 0.78, 0, 0.5).close()),
  },
  {
    id: 'speech-bubble', name: 'Speech Bubble', category: 'symbols',
    geometry: path((b) => {
      const r = 0.2;
      b.moveTo(r, 0).lineTo(1.4 - r, 0).arc(1.4 - r, r, r, r, -90, 0).lineTo(1.4, 1 - r).arc(1.4 - r, 1 - r, r, r, 0, 90)
        .lineTo(0.62, 1).lineTo(0.3, 1.32).lineTo(0.38, 1).lineTo(r, 1).arc(r, 1 - r, r, r, 90, 180)
        .lineTo(0, r).arc(r, r, r, r, 180, 270).close();
    }),
  },

  /* ---------- Organic ---------- */
  { id: 'teardrop', name: 'Teardrop', category: 'organic', geometry: teardrop },
  {
    id: 'droplet', name: 'Water Droplet', category: 'organic',
    geometry: path((b) => b.moveTo(0.5, 0).curveTo(0.52, 0.25, 0.9, 0.42, 0.9, 0.68).curveTo(0.9, 0.9, 0.72, 1, 0.5, 1).curveTo(0.28, 1, 0.1, 0.9, 0.1, 0.68).curveTo(0.1, 0.42, 0.48, 0.25, 0.5, 0).close()),
  },
  {
    id: 'leaf', name: 'Leaf', category: 'organic',
    geometry: path((b) => b.moveTo(0.1, 1).curveTo(0, 0.55, 0.35, 0.08, 1, 0).curveTo(0.95, 0.62, 0.55, 1, 0.1, 1).close()),
  },
  {
    id: 'flame', name: 'Flame', category: 'organic',
    geometry: path((b) =>
      b.moveTo(0.52, 0).curveTo(0.6, 0.25, 0.95, 0.4, 0.95, 0.68).curveTo(0.95, 0.88, 0.76, 1, 0.5, 1)
        .curveTo(0.24, 1, 0.05, 0.88, 0.05, 0.66).curveTo(0.05, 0.5, 0.15, 0.38, 0.24, 0.26)
        .curveTo(0.27, 0.38, 0.32, 0.45, 0.4, 0.49).curveTo(0.36, 0.3, 0.42, 0.14, 0.52, 0).close()),
  },
  { id: 'cloud', name: 'Cloud', category: 'organic', geometry: cloud },
  {
    id: 'petal', name: 'Petal', category: 'organic',
    geometry: path((b) => b.moveTo(0.5, 1).curveTo(0.1, 0.7, 0, 0.35, 0.15, 0.15).curveTo(0.3, -0.05, 0.7, -0.05, 0.85, 0.15).curveTo(1, 0.35, 0.9, 0.7, 0.5, 1).close()),
  },
  {
    id: 'eye', name: 'Eye', category: 'organic',
    geometry: path((b) => b.moveTo(0, 0.5).curveTo(0.25, 0.05, 0.75, 0.05, 1, 0.5).curveTo(0.75, 0.95, 0.25, 0.95, 0, 0.5).close().ellipse(0.5, 0.5, 0.16, 0.16, true)),
  },
  {
    id: 'bean', name: 'Bean', category: 'organic',
    geometry: path((b) => b.smoothClosed([[0.22, 0.06], [0.5, 0.24], [0.8, 0.08], [0.98, 0.34], [0.86, 0.74], [0.5, 0.94], [0.14, 0.82], [0.02, 0.4]])),
  },
  {
    id: 'egg', name: 'Egg', category: 'organic',
    geometry: path((b) => b.moveTo(0.5, 0).curveTo(0.8, 0, 1, 0.42, 1, 0.64).curveTo(1, 0.87, 0.78, 1, 0.5, 1).curveTo(0.22, 1, 0, 0.87, 0, 0.64).curveTo(0, 0.42, 0.2, 0, 0.5, 0).close()),
  },
  {
    id: 'blob', name: 'Organic Blob', category: 'organic',
    geometry: path((b) => b.smoothClosed([1, 0.78, 0.96, 0.7, 1.04, 0.84, 0.9].map((r, i) => {
      const a = (i / 7) * Math.PI * 2;
      return [r * Math.cos(a), r * Math.sin(a)] as Pt;
    }))),
  },
  {
    id: 'mushroom-cap', name: 'Mushroom Cap', category: 'organic',
    geometry: path((b) => b.moveTo(0, 0.85).curveTo(0, 0.3, 0.28, 0, 0.5, 0).curveTo(0.72, 0, 1, 0.3, 1, 0.85).curveTo(0.7, 0.7, 0.3, 0.7, 0, 0.85).close()),
  },
  { id: 'splat', name: 'Splat', category: 'organic', geometry: splat },
];

const BY_ID = new Map(SHAPES.map((s) => [s.id, s]));
export function getShape(id: string): ShapeDef | undefined {
  return BY_ID.get(id);
}
export function isRoundable(id: string): boolean {
  return BY_ID.get(id)?.geometry.kind === 'poly';
}
