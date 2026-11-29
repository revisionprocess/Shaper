/** Smart snapping for moving objects: artboard edges/centre and other objects' edges/centres. */
import type { Rect } from '../model/transform';
import { ARTBOARD_SIZE } from '../model/types';

export interface SnapTargets {
  xs: number[];
  ys: number[];
}
export interface SnapResult {
  dx: number;
  dy: number;
  guidesX: number[]; // vertical guide lines at these x values
  guidesY: number[]; // horizontal guide lines at these y values
}

export function buildTargets(others: Rect[]): SnapTargets {
  const S = ARTBOARD_SIZE;
  const xs = [0, S / 2, S], ys = [0, S / 2, S];
  for (const r of others) {
    xs.push(r.x, r.x + r.w / 2, r.x + r.w);
    ys.push(r.y, r.y + r.h / 2, r.y + r.h);
  }
  return { xs, ys };
}

function snapAxis(edges: number[], targets: number[], threshold: number): { delta: number; at: number[] } {
  let best = Infinity, delta = 0;
  for (const e of edges)
    for (const t of targets) {
      const d = t - e;
      if (Math.abs(d) < Math.abs(best) && Math.abs(d) <= threshold) {
        best = d;
        delta = d;
      }
    }
  if (best === Infinity) return { delta: 0, at: [] };
  const at = new Set<number>();
  for (const e of edges)
    for (const t of targets) if (Math.abs(e + delta - t) < 0.01) at.add(t);
  return { delta, at: [...at] };
}

/** Given the moving selection's bounds after a raw move, return the snapped correction. */
export function snapRect(moved: Rect, targets: SnapTargets, threshold: number): SnapResult {
  const sx = snapAxis([moved.x, moved.x + moved.w / 2, moved.x + moved.w], targets.xs, threshold);
  const sy = snapAxis([moved.y, moved.y + moved.h / 2, moved.y + moved.h], targets.ys, threshold);
  return { dx: sx.delta, dy: sy.delta, guidesX: sx.at, guidesY: sy.at };
}

/** Rotation snapping: round to the nearest increment unless free rotation is requested. */
export function snapAngle(deg: number, free: boolean, step = 22.5): number {
  return free ? deg : Math.round(deg / step) * step;
}
