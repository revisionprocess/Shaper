import { memo } from 'react';
import { geometryToPath } from '../shapes/geometry';
import type { ShapeDef } from '../shapes/library';
import { paintOf, shapePathData, shapeTransform } from '../model/render';
import { boundsOf } from '../model/transform';
import { shapesIn } from '../model/tree';
import type { LayerNode } from '../model/types';

/** Library thumbnail: the bare geometry at its natural proportions. */
export const ShapeIcon = memo(function ShapeIcon({ def, size = 40 }: { def: ShapeDef; size?: number }) {
  const a = def.geometry.aspect;
  const w = a >= 1 ? 100 : 100 * a;
  const h = a >= 1 ? 100 / a : 100;
  const r = def.defaultCornerRadius ? def.defaultCornerRadius / 3 : 0;
  return (
    <svg width={size} height={size} viewBox="-56 -56 112 112" aria-hidden="true">
      <path d={geometryToPath(def.geometry, w, h, r)} fill="currentColor" fillRule="evenodd" />
    </svg>
  );
});

/** Layer thumbnail: the node's actual appearance, fitted to the box. */
export const NodeThumb = memo(function NodeThumb({ node }: { node: LayerNode }) {
  const shapes = shapesIn([node], [node.id]);
  const b = boundsOf([node], [node.id]);
  if (!b) return <svg className="layer-thumb" />;
  const pad = Math.max(b.w, b.h) * 0.08 + 4;
  const side = Math.max(b.w, b.h) + pad * 2;
  const vx = b.x + b.w / 2 - side / 2, vy = b.y + b.h / 2 - side / 2;
  return (
    <svg className="layer-thumb" viewBox={`${vx} ${vy} ${side} ${side}`} aria-hidden="true">
      {shapes.map((s) => {
        const p = paintOf(s);
        const minVisible = side / 40;
        return (
          <path
            key={s.id}
            d={shapePathData(s)}
            transform={shapeTransform(s)}
            fill={p.fill}
            fillRule="evenodd"
            stroke={p.fill === 'none' && p.stroke === 'none' ? '#888' : p.stroke}
            strokeWidth={p.stroke === 'none' ? minVisible : Math.max(p.strokeWidth, minVisible)}
            strokeLinejoin="round"
            opacity={Math.max(0.25, p.opacity)}
          />
        );
      })}
    </svg>
  );
});
