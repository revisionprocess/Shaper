/** Shared rendering helpers: one source of truth for canvas, thumbnails and export. */
import { colorHex } from './palette';
import { geometryToPath } from '../shapes/geometry';
import { getShape } from '../shapes/library';
import { ARTBOARD_SIZE, type ArtDocument, type LayerNode, type ShapeNode } from './types';

const pathCache = new Map<string, string>();

export function shapePathData(s: Pick<ShapeNode, 'shapeId' | 'width' | 'height' | 'cornerRadius'>): string {
  const key = `${s.shapeId}|${s.width.toFixed(2)}|${s.height.toFixed(2)}|${s.cornerRadius.toFixed(2)}`;
  let d = pathCache.get(key);
  if (d === undefined) {
    const def = getShape(s.shapeId);
    d = def ? geometryToPath(def.geometry, s.width, s.height, s.cornerRadius) : '';
    if (pathCache.size > 4000) pathCache.clear();
    pathCache.set(key, d);
  }
  return d;
}

export function shapeTransform(s: ShapeNode): string {
  const sx = s.flipX ? -1 : 1, sy = s.flipY ? -1 : 1;
  return `translate(${s.x} ${s.y}) rotate(${s.rotation}) scale(${sx} ${sy})`;
}

export interface PaintAttrs {
  fill: string;
  stroke: string;
  strokeWidth: number;
  opacity: number;
}
export function paintOf(s: ShapeNode): PaintAttrs {
  return {
    fill: s.fill.enabled ? colorHex(s.fill.color) : 'none',
    stroke: s.stroke.enabled && s.stroke.width > 0 ? colorHex(s.stroke.color) : 'none',
    strokeWidth: s.stroke.enabled ? s.stroke.width : 0,
    opacity: s.opacity,
  };
}

function shapeToSVG(s: ShapeNode): string {
  const p = paintOf(s);
  if (p.fill === 'none' && p.stroke === 'none') return '';
  return (
    `<path d="${shapePathData(s)}" transform="${shapeTransform(s)}" fill="${p.fill}" fill-rule="evenodd" ` +
    `stroke="${p.stroke}" stroke-width="${p.strokeWidth}" stroke-linejoin="round" stroke-linecap="round" opacity="${p.opacity}"/>`
  );
}

function nodesToSVG(nodes: LayerNode[]): string {
  return nodes
    .filter((n) => n.visible)
    .map((n) => (n.type === 'shape' ? shapeToSVG(n) : nodesToSVG(n.children)))
    .join('');
}

/** Standalone SVG of the artboard, clipped to its bounds. Used as the source for raster export. */
export function documentToSVG(doc: ArtDocument, opts: { pixelSize: number; background: string | null }): string {
  const S = ARTBOARD_SIZE;
  const bg = opts.background ? `<rect x="0" y="0" width="${S}" height="${S}" fill="${colorHex(opts.background)}"/>` : '';
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${opts.pixelSize}" height="${opts.pixelSize}" viewBox="0 0 ${S} ${S}">` +
    `<defs><clipPath id="ab"><rect x="0" y="0" width="${S}" height="${S}"/></clipPath></defs>` +
    `${bg}<g clip-path="url(#ab)">${nodesToSVG(doc.layers)}</g></svg>`
  );
}
