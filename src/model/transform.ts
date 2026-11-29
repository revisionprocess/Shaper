/** Geometry of placed objects: bounds, moves, rotation, scaling, flipping, alignment. */
import { ARTBOARD_SIZE, type LayerNode, type ShapeNode } from './types';
import { shapesIn, updateShapesIn } from './tree';

export interface Rect {
  x: number; // left
  y: number; // top
  w: number;
  h: number;
}
export type Vec = { x: number; y: number };

const DEG = Math.PI / 180;

export function normAngle(a: number): number {
  let r = a % 360;
  if (r > 180) r -= 360;
  if (r <= -180) r += 360;
  return Math.round(r * 1000) / 1000;
}

export function rotatePoint(p: Vec, c: Vec, deg: number): Vec {
  const a = deg * DEG, cos = Math.cos(a), sin = Math.sin(a);
  const dx = p.x - c.x, dy = p.y - c.y;
  return { x: c.x + dx * cos - dy * sin, y: c.y + dx * sin + dy * cos };
}

export function shapeCorners(s: ShapeNode): Vec[] {
  const hw = s.width / 2, hh = s.height / 2;
  const c = { x: s.x, y: s.y };
  return [
    { x: s.x - hw, y: s.y - hh },
    { x: s.x + hw, y: s.y - hh },
    { x: s.x + hw, y: s.y + hh },
    { x: s.x - hw, y: s.y + hh },
  ].map((p) => rotatePoint(p, c, s.rotation));
}

export function boundsOfShapes(shapes: ShapeNode[]): Rect | null {
  if (shapes.length === 0) return null;
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const s of shapes) {
    for (const p of shapeCorners(s)) {
      minX = Math.min(minX, p.x);
      minY = Math.min(minY, p.y);
      maxX = Math.max(maxX, p.x);
      maxY = Math.max(maxY, p.y);
    }
  }
  return { x: minX, y: minY, w: maxX - minX, h: maxY - minY };
}

export function boundsOf(layers: LayerNode[], ids: Iterable<string>): Rect | null {
  return boundsOfShapes(shapesIn(layers, ids));
}

export function translateShape(s: ShapeNode, dx: number, dy: number): ShapeNode {
  return { ...s, x: s.x + dx, y: s.y + dy };
}

export function rotateShapeAround(s: ShapeNode, c: Vec, deg: number): ShapeNode {
  const p = rotatePoint({ x: s.x, y: s.y }, c, deg);
  return { ...s, x: p.x, y: p.y, rotation: normAngle(s.rotation + deg) };
}

/**
 * Scale a shape about an anchor along the world axes. Rotated shapes inside a
 * non-uniformly scaled selection keep their rotation; their width/height are
 * adjusted to the closest non-skewed result (same approach as Figma/Illustrator groups).
 */
export function scaleShapeAround(s: ShapeNode, anchor: Vec, sx: number, sy: number): ShapeNode {
  const a = s.rotation * DEG;
  const cos = Math.abs(Math.cos(a)), sin = Math.abs(Math.sin(a));
  const fw = Math.hypot(sx * cos, sy * sin);
  const fh = Math.hypot(sx * sin, sy * cos);
  return {
    ...s,
    x: anchor.x + (s.x - anchor.x) * sx,
    y: anchor.y + (s.y - anchor.y) * sy,
    width: Math.max(1, s.width * fw),
    height: Math.max(1, s.height * fh),
  };
}

/** Mirror a shape across a vertical (axis 'x') or horizontal (axis 'y') line through c. */
export function flipShapeAround(s: ShapeNode, c: Vec, axis: 'x' | 'y'): ShapeNode {
  if (axis === 'x') return { ...s, x: 2 * c.x - s.x, flipX: !s.flipX, rotation: normAngle(-s.rotation) };
  return { ...s, y: 2 * c.y - s.y, flipY: !s.flipY, rotation: normAngle(-s.rotation) };
}

/* -------------------------- layer-level operations ---------------------- */

export function translateNodes(layers: LayerNode[], ids: string[], dx: number, dy: number) {
  return updateShapesIn(layers, ids, (s) => translateShape(s, dx, dy));
}

export function centerOf(r: Rect): Vec {
  return { x: r.x + r.w / 2, y: r.y + r.h / 2 };
}

export function flipNodes(layers: LayerNode[], ids: string[], axis: 'x' | 'y') {
  const b = boundsOf(layers, ids);
  if (!b) return layers;
  const c = centerOf(b);
  return updateShapesIn(layers, ids, (s) => flipShapeAround(s, c, axis));
}

export function rotateNodes(layers: LayerNode[], ids: string[], deg: number, center?: Vec) {
  const b = boundsOf(layers, ids);
  if (!b) return layers;
  const c = center ?? centerOf(b);
  return updateShapesIn(layers, ids, (s) => rotateShapeAround(s, c, deg));
}

export type AlignMode = 'left' | 'hcenter' | 'right' | 'top' | 'vcenter' | 'bottom';

/**
 * Align items. With 2+ items, aligns to the selection's bounds.
 * With a single item, aligns to the artboard.
 */
export function alignNodes(layers: LayerNode[], ids: string[], mode: AlignMode): LayerNode[] {
  if (ids.length === 0) return layers;
  const target: Rect = ids.length === 1 ? { x: 0, y: 0, w: ARTBOARD_SIZE, h: ARTBOARD_SIZE } : boundsOf(layers, ids)!;
  let out = layers;
  for (const id of ids) {
    const b = boundsOf(out, [id]);
    if (!b) continue;
    let dx = 0, dy = 0;
    if (mode === 'left') dx = target.x - b.x;
    if (mode === 'right') dx = target.x + target.w - (b.x + b.w);
    if (mode === 'hcenter') dx = target.x + target.w / 2 - (b.x + b.w / 2);
    if (mode === 'top') dy = target.y - b.y;
    if (mode === 'bottom') dy = target.y + target.h - (b.y + b.h);
    if (mode === 'vcenter') dy = target.y + target.h / 2 - (b.y + b.h / 2);
    out = translateNodes(out, [id], dx, dy);
  }
  return out;
}

/** Distribute 3+ items so the gaps between them are equal. */
export function distributeNodes(layers: LayerNode[], ids: string[], axis: 'x' | 'y'): LayerNode[] {
  if (ids.length < 3) return layers;
  const items = ids.map((id) => ({ id, b: boundsOf(layers, [id])! })).filter((i) => i.b);
  const pos = (r: Rect) => (axis === 'x' ? r.x : r.y);
  const size = (r: Rect) => (axis === 'x' ? r.w : r.h);
  items.sort((a, b) => pos(a.b) + size(a.b) / 2 - (pos(b.b) + size(b.b) / 2));
  const first = items[0].b, last = items[items.length - 1].b;
  const span = pos(last) + size(last) - pos(first);
  const total = items.reduce((t, i) => t + size(i.b), 0);
  const gap = (span - total) / (items.length - 1);
  let cursor = pos(first);
  let out = layers;
  for (const it of items) {
    const d = cursor - pos(it.b);
    out = axis === 'x' ? translateNodes(out, [it.id], d, 0) : translateNodes(out, [it.id], 0, d);
    cursor += size(it.b) + gap;
  }
  return out;
}
