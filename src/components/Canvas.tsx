import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useEditor } from '../store/editor';
import { colorHex } from '../model/palette';
import { paintOf, shapePathData, shapeTransform } from '../model/render';
import { ancestorsOf, findNode, isEffectivelyLocked, shapesIn } from '../model/tree';
import {
  boundsOf,
  boundsOfShapes,
  normAngle,
  rotatePoint,
  scaleShapeAround,
  translateNodes,
  rotateNodes,
  type Rect,
  type Vec,
} from '../model/transform';
import { buildTargets, snapAngle, snapRect, type SnapTargets } from '../lib/snapping';
import { ARTBOARD_SIZE, type LayerNode, type ShapeNode } from '../model/types';
import { updateShapesIn } from '../model/tree';
import { isTypingTarget } from '../lib/keys';

const S = ARTBOARD_SIZE;
const HANDLE = 8; // px
const ROT_OFFSET = 28; // px
const SNAP_PX = 7;
const DRAG_THRESHOLD = 3;

/** Oriented box describing the current selection frame. */
interface Frame {
  cx: number;
  cy: number;
  w: number;
  h: number;
  rot: number;
}

type Gesture =
  | { kind: 'pan'; sx: number; sy: number; px: number; py: number }
  | {
      kind: 'move';
      start: Vec;
      startScreen: Vec;
      ids: string[];
      base: LayerNode[];
      bounds: Rect;
      targets: SnapTargets;
      started: boolean;
      alt: boolean;
      clickedId: string;
      wasSelected: boolean;
    }
  | { kind: 'resize'; hx: number; hy: number; ids: string[]; base: LayerNode[]; frame: Frame; offset: Vec; single: ShapeNode | null }
  | { kind: 'rotate'; ids: string[]; base: LayerNode[]; frame: Frame; startAngle: number; single: ShapeNode | null }
  | { kind: 'marquee'; start: Vec; additive: boolean; prev: string[] };

const HANDLES: [number, number][] = [
  [-1, -1], [0, -1], [1, -1], [1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0],
];
const CURSORS = ['ns-resize', 'nesw-resize', 'ew-resize', 'nwse-resize'];
function cursorFor(hx: number, hy: number, rot: number) {
  const ang = (Math.atan2(hy, hx) * 180) / Math.PI + rot; // direction of handle
  const idx = Math.round((((ang + 90) % 180) + 180) % 180 / 45) % 4;
  return CURSORS[idx];
}

/** Which node a click on a shape should select: a selected ancestor, else the top-level item. */
function resolveTarget(layers: LayerNode[], shapeId: string, selection: string[]): string | null {
  if (isEffectivelyLocked(layers, shapeId)) return null;
  const chain = [...(ancestorsOf(layers, shapeId) ?? []).map((g) => g.id), shapeId];
  for (let i = chain.length - 1; i >= 0; i--) if (selection.includes(chain[i])) return chain[i];
  return chain[0];
}

function frameFor(layers: LayerNode[], ids: string[]): Frame | null {
  if (ids.length === 1) {
    const n = findNode(layers, ids[0]);
    if (n?.type === 'shape') return { cx: n.x, cy: n.y, w: n.width, h: n.height, rot: n.rotation };
  }
  const b = boundsOf(layers, ids);
  return b ? { cx: b.x + b.w / 2, cy: b.y + b.h / 2, w: b.w, h: b.h, rot: 0 } : null;
}

export function Canvas() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const gesture = useRef<Gesture | null>(null);
  const [spaceDown, setSpaceDown] = useState(false);
  const [guides, setGuides] = useState<{ xs: number[]; ys: number[] }>({ xs: [], ys: [] });
  const [marquee, setMarquee] = useState<Rect | null>(null);
  const [rotPreview, setRotPreview] = useState<{ frame: Frame; angle: number; label: Vec } | null>(null);
  const [panning, setPanning] = useState(false);

  const doc = useEditor((s) => s.doc);
  const selection = useEditor((s) => s.selection);
  const view = useEditor((s) => s.view);
  const grid = useEditor((s) => s.grid);
  const centerGuides = useEditor((s) => s.centerGuides);
  const { zoom, panX, panY } = view;

  /* ------------------------- viewport size & fit ------------------------- */
  const fitted = useRef(false);
  useLayoutEffect(() => {
    const el = wrapRef.current!;
    const ro = new ResizeObserver(() => {
      const r = el.getBoundingClientRect();
      useEditor.getState().setView({ viewportW: r.width, viewportH: r.height });
      if (!fitted.current && r.width > 0) {
        fitted.current = true;
        useEditor.getState().fitToScreen();
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  /* ------------------------------ space key ------------------------------ */
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.code === 'Space' && !isTypingTarget(e.target)) {
        e.preventDefault();
        setSpaceDown(true);
      }
    };
    const up = (e: KeyboardEvent) => {
      if (e.code === 'Space') setSpaceDown(false);
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
    };
  }, []);

  /* --------------------------------- wheel -------------------------------- */
  useEffect(() => {
    const el = wrapRef.current!;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const st = useEditor.getState();
      const r = el.getBoundingClientRect();
      if (e.ctrlKey || e.metaKey) {
        st.zoomBy(Math.exp(-e.deltaY * 0.01), { x: e.clientX - r.left, y: e.clientY - r.top });
      } else {
        st.setView({ panX: st.view.panX - e.deltaX, panY: st.view.panY - e.deltaY });
      }
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, []);

  const toWorld = useCallback((clientX: number, clientY: number): Vec => {
    const r = svgRef.current!.getBoundingClientRect();
    const v = useEditor.getState().view;
    return { x: (clientX - r.left - v.panX) / v.zoom, y: (clientY - r.top - v.panY) / v.zoom };
  }, []);

  /* ----------------------------- pointer down ----------------------------- */
  const onPointerDown = (e: React.PointerEvent<SVGSVGElement>) => {
    const st = useEditor.getState();
    (document.activeElement as HTMLElement | null)?.blur?.();
    svgRef.current!.setPointerCapture(e.pointerId);
    const target = e.target as Element;

    if (e.button === 1 || spaceDown) {
      gesture.current = { kind: 'pan', sx: e.clientX, sy: e.clientY, px: st.view.panX, py: st.view.panY };
      setPanning(true);
      return;
    }
    if (e.button !== 0) return;
    const p = toWorld(e.clientX, e.clientY);
    const layers = st.doc.layers;

    const handle = target.getAttribute('data-handle');
    if (handle && st.selection.length) {
      const ids = st.selection.filter((id) => !isEffectivelyLocked(layers, id));
      const frame = frameFor(layers, ids);
      if (!frame) return;
      const single = ids.length === 1 && findNode(layers, ids[0])?.type === 'shape' ? (findNode(layers, ids[0]) as ShapeNode) : null;
      st.beginGesture();
      if (handle === 'rot') {
        const startAngle = (Math.atan2(p.y - frame.cy, p.x - frame.cx) * 180) / Math.PI;
        gesture.current = { kind: 'rotate', ids, base: layers, frame, startAngle, single };
      } else {
        const [hx, hy] = handle.split(',').map(Number);
        const local = rotatePoint(p, { x: frame.cx, y: frame.cy }, -frame.rot);
        const offset = { x: local.x - (frame.cx + (hx * frame.w) / 2), y: local.y - (frame.cy + (hy * frame.h) / 2) };
        gesture.current = { kind: 'resize', hx, hy, ids, base: layers, frame, offset, single };
      }
      return;
    }

    const shapeId = target.getAttribute('data-id');
    const hit = shapeId ? resolveTarget(layers, shapeId, st.selection) : null;
    if (hit) {
      const wasSelected = st.selection.includes(hit);
      if (e.shiftKey) {
        st.toggleSelect(hit);
        if (wasSelected) return; // shift-click removed it; no drag
      } else if (!wasSelected) st.select([hit]);
      const ids = useEditor.getState().selection.filter((id) => !isEffectivelyLocked(layers, id));
      const bounds = boundsOf(layers, ids);
      if (!bounds) return;
      const moving = new Set(shapesIn(layers, ids).map((s) => s.id));
      const others = shapesIn(layers, layers.map((n) => n.id))
        .filter((s) => !moving.has(s.id) && s.visible)
        .map((s) => boundsOfShapes([s])!);
      gesture.current = {
        kind: 'move',
        start: p,
        startScreen: { x: e.clientX, y: e.clientY },
        ids,
        base: layers,
        bounds,
        targets: buildTargets(others),
        started: false,
        alt: e.altKey,
        clickedId: hit,
        wasSelected,
      };
      return;
    }

    // Empty space: marquee selection.
    if (!e.shiftKey) st.clearSelection();
    gesture.current = { kind: 'marquee', start: p, additive: e.shiftKey, prev: e.shiftKey ? st.selection : [] };
  };

  /* ----------------------------- pointer move ----------------------------- */
  const onPointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    const g = gesture.current;
    if (!g) return;
    const st = useEditor.getState();

    if (g.kind === 'pan') {
      st.setView({ panX: g.px + e.clientX - g.sx, panY: g.py + e.clientY - g.sy });
      return;
    }
    const p = toWorld(e.clientX, e.clientY);

    if (g.kind === 'move') {
      if (!g.started) {
        if (Math.hypot(e.clientX - g.startScreen.x, e.clientY - g.startScreen.y) < DRAG_THRESHOLD) return;
        g.started = true;
        st.beginGesture();
        if (g.alt) {
          const clones = st.duplicateForDrag();
          if (clones) {
            g.ids = clones;
            g.base = useEditor.getState().doc.layers;
          }
        }
      }
      let dx = p.x - g.start.x, dy = p.y - g.start.y;
      if (e.shiftKey) {
        if (Math.abs(dx) > Math.abs(dy)) dy = 0;
        else dx = 0;
      }
      let gx: number[] = [], gy: number[] = [];
      if (st.snapping) {
        const moved = { ...g.bounds, x: g.bounds.x + dx, y: g.bounds.y + dy };
        const r = snapRect(moved, g.targets, SNAP_PX / st.view.zoom);
        if (!(e.shiftKey && dx === 0)) dx += r.dx;
        if (!(e.shiftKey && dy === 0)) dy += r.dy;
        gx = r.dx !== 0 || r.guidesX.length ? r.guidesX : [];
        gy = r.dy !== 0 || r.guidesY.length ? r.guidesY : [];
      }
      setGuides({ xs: gx, ys: gy });
      st.updateGesture({ ...st.doc, layers: translateNodes(g.base, g.ids, dx, dy) });
      return;
    }

    if (g.kind === 'resize') {
      const f = g.frame;
      const c = { x: f.cx, y: f.cy };
      const l = rotatePoint(p, c, -f.rot);
      const lx = l.x - f.cx - g.offset.x, ly = l.y - f.cy - g.offset.y; // relative to centre, local frame
      const ax = (-g.hx * f.w) / 2, ay = (-g.hy * f.h) / 2; // anchor (local)
      let w = g.hx ? Math.max(1, (lx - ax) * g.hx) : f.w;
      let h = g.hy ? Math.max(1, (ly - ay) * g.hy) : f.h;
      if (e.shiftKey) {
        const k = g.hx && g.hy ? Math.max(w / f.w, h / f.h) : g.hx ? w / f.w : h / f.h;
        w = Math.max(1, f.w * k);
        h = Math.max(1, f.h * k);
      }
      const ncl = { x: g.hx ? ax + (g.hx * w) / 2 : 0, y: g.hy ? ay + (g.hy * h) / 2 : 0 };
      if (g.single) {
        const nc = rotatePoint({ x: f.cx + ncl.x, y: f.cy + ncl.y }, c, f.rot);
        const id = g.single.id;
        st.updateGesture({
          ...st.doc,
          layers: updateShapesIn(g.base, [id], (s) => ({ ...s, x: nc.x, y: nc.y, width: w, height: h })),
        });
      } else {
        const anchor = { x: f.cx + (g.hx ? ax : 0), y: f.cy + (g.hy ? ay : 0) };
        const sx = w / f.w, sy = h / f.h;
        st.updateGesture({ ...st.doc, layers: updateShapesIn(g.base, g.ids, (s) => scaleShapeAround(s, anchor, sx, sy)) });
      }
      return;
    }

    if (g.kind === 'rotate') {
      const f = g.frame;
      const ang = (Math.atan2(p.y - f.cy, p.x - f.cx) * 180) / Math.PI;
      let delta = ang - g.startAngle;
      if (g.single) {
        const target = snapAngle(g.single.rotation + delta, e.altKey);
        delta = target - g.single.rotation;
      } else delta = snapAngle(delta, e.altKey);
      st.updateGesture({ ...st.doc, layers: rotateNodes(g.base, g.ids, delta, { x: f.cx, y: f.cy }) });
      const shown = g.single ? normAngle(g.single.rotation + delta) : normAngle(delta);
      setRotPreview({ frame: f, angle: shown, label: p });
      return;
    }

    if (g.kind === 'marquee') {
      const r = { x: Math.min(g.start.x, p.x), y: Math.min(g.start.y, p.y), w: Math.abs(p.x - g.start.x), h: Math.abs(p.y - g.start.y) };
      setMarquee(r);
      const layers = st.doc.layers;
      const hits = layers
        .filter((n) => n.visible && !n.locked)
        .filter((n) => {
          const b = boundsOf(layers, [n.id]);
          return b && b.x < r.x + r.w && b.x + b.w > r.x && b.y < r.y + r.h && b.y + b.h > r.y;
        })
        .map((n) => n.id);
      st.select(g.additive ? [...new Set([...g.prev, ...hits])] : hits);
    }
  };

  /* ------------------------------ pointer up ------------------------------ */
  const onPointerUp = () => {
    const g = gesture.current;
    gesture.current = null;
    const st = useEditor.getState();
    setGuides({ xs: [], ys: [] });
    setMarquee(null);
    setRotPreview(null);
    setPanning(false);
    if (!g) return;
    if (g.kind === 'move' && !g.started) {
      // Plain click on an already-selected item in a multi-selection selects just that item.
      if (g.wasSelected && st.selection.length > 1) st.select([g.clickedId]);
      return;
    }
    if (g.kind === 'move' || g.kind === 'resize' || g.kind === 'rotate') st.endGesture();
  };

  const onDoubleClick = (e: React.MouseEvent) => {
    const id = (e.target as Element).getAttribute('data-id');
    if (!id) return;
    const st = useEditor.getState();
    const chain = [...(ancestorsOf(st.doc.layers, id) ?? []).map((g) => g.id), id];
    const i = chain.findIndex((c) => st.selection.includes(c));
    if (i >= 0 && i < chain.length - 1) st.select([chain[i + 1]]);
  };

  /* -------------------------------- render -------------------------------- */
  const px = 1 / zoom; // one screen pixel in artboard units
  const editable = selection.filter((id) => !isEffectivelyLocked(doc.layers, id));
  const frame = rotPreview
    ? { ...rotPreview.frame, rot: rotPreview.frame.rot + (editable.length === 1 && findNode(doc.layers, editable[0])?.type === 'shape' ? 0 : rotPreview.angle) }
    : frameFor(doc.layers, editable);
  // For a single shape the live frame follows the shape itself.
  const liveFrame = rotPreview && editable.length === 1 && findNode(doc.layers, editable[0])?.type === 'shape' ? frameFor(doc.layers, editable) : frame;
  const selectedShapes = shapesIn(doc.layers, selection);
  const cursor = panning ? 'grabbing' : spaceDown ? 'grab' : 'default';

  return (
    <div ref={wrapRef} className="canvas-wrap" style={{ cursor }}>
      <svg
        ref={svgRef}
        className="canvas-svg"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onDoubleClick={onDoubleClick}
        onContextMenu={(e) => e.preventDefault()}
      >
        <defs>
          <pattern id="checker" width="20" height="20" patternUnits="userSpaceOnUse">
            <rect width="20" height="20" fill="#ffffff" />
            <rect width="10" height="10" fill="#d6d6d6" />
            <rect x="10" y="10" width="10" height="10" fill="#d6d6d6" />
          </pattern>
        </defs>
        <g transform={`translate(${panX} ${panY}) scale(${zoom})`}>
          {/* Artboard */}
          <rect x={-1.5 * px} y={-1.5 * px} width={S + 3 * px} height={S + 3 * px} fill="#000" opacity={0.35} />
          <rect x={0} y={0} width={S} height={S} fill={doc.background ? colorHex(doc.background) : 'url(#checker)'} />
          {grid && <GridLines px={px} />}

          {/* Artwork */}
          <Nodes nodes={doc.layers} parentLocked={false} />

          {/* Outside-artboard veil: shows what will be clipped on export */}
          <path
            d={`M-100000 -100000H100000V100000H-100000Z M0 0V${S}H${S}V0Z`}
            fillRule="evenodd"
            fill="#1e1e1e"
            opacity={0.72}
            pointerEvents="none"
          />
          <rect x={0} y={0} width={S} height={S} fill="none" stroke="#000" strokeOpacity={0.5} strokeWidth={px} pointerEvents="none" />

          {centerGuides && (
            <g pointerEvents="none" stroke="#38bdf8" strokeOpacity={0.7} strokeWidth={px} strokeDasharray={`${4 * px} ${4 * px}`}>
              <line x1={S / 2} y1={0} x2={S / 2} y2={S} />
              <line x1={0} y1={S / 2} x2={S} y2={S / 2} />
            </g>
          )}

          {/* Selection outlines for each selected shape */}
          <g pointerEvents="none">
            {selectedShapes.length > 1 &&
              selectedShapes.map((s) => (
                <rect
                  key={s.id}
                  x={-s.width / 2}
                  y={-s.height / 2}
                  width={s.width}
                  height={s.height}
                  transform={`translate(${s.x} ${s.y}) rotate(${s.rotation})`}
                  fill="none"
                  stroke="#4c9dff"
                  strokeOpacity={0.6}
                  strokeWidth={px}
                />
              ))}
          </g>

          {/* Transform frame */}
          {liveFrame && editable.length > 0 && <TransformFrame frame={liveFrame} px={px} />}

          {/* Snap guides */}
          <g pointerEvents="none" stroke="#ff3d81" strokeWidth={px}>
            {guides.xs.map((x) => (
              <line key={`gx${x}`} x1={x} y1={-S * 0.1} x2={x} y2={S * 1.1} />
            ))}
            {guides.ys.map((y) => (
              <line key={`gy${y}`} x1={-S * 0.1} y1={y} x2={S * 1.1} y2={y} />
            ))}
          </g>

          {marquee && (
            <rect x={marquee.x} y={marquee.y} width={marquee.w} height={marquee.h} fill="#4c9dff" fillOpacity={0.08} stroke="#4c9dff" strokeWidth={px} pointerEvents="none" />
          )}

          {rotPreview && (
            <g transform={`translate(${rotPreview.label.x + 14 * px} ${rotPreview.label.y + 22 * px}) scale(${px})`} pointerEvents="none">
              <rect x={0} y={-14} width={58} height={20} rx={2} fill="#111" opacity={0.9} />
              <text x={29} y={0} textAnchor="middle" fill="#fff" fontSize={12} fontFamily="inherit">
                {`${Math.round(rotPreview.angle * 10) / 10}°`}
              </text>
            </g>
          )}
        </g>
      </svg>
    </div>
  );
}

function GridLines({ px }: { px: number }) {
  const lines = [];
  for (let i = 50; i < S; i += 50) {
    const major = i % 250 === 0;
    lines.push(
      <line key={`v${i}`} x1={i} y1={0} x2={i} y2={S} strokeOpacity={major ? 0.32 : 0.16} />,
      <line key={`h${i}`} x1={0} y1={i} x2={S} y2={i} strokeOpacity={major ? 0.32 : 0.16} />,
    );
  }
  return (
    <g stroke="#4c9dff" strokeWidth={px} pointerEvents="none">
      {lines}
    </g>
  );
}

function Nodes({ nodes, parentLocked }: { nodes: LayerNode[]; parentLocked: boolean }) {
  return (
    <>
      {nodes.map((n) => {
        if (!n.visible) return null;
        const locked = parentLocked || n.locked;
        if (n.type === 'group') return <Nodes key={n.id} nodes={n.children} parentLocked={locked} />;
        return <ShapePath key={n.id} s={n} locked={locked} />;
      })}
    </>
  );
}

function ShapePath({ s, locked }: { s: ShapeNode; locked: boolean }) {
  const p = paintOf(s);
  return (
    <path
      data-id={s.id}
      d={shapePathData(s)}
      transform={shapeTransform(s)}
      fill={p.fill}
      fillRule="evenodd"
      stroke={p.stroke}
      strokeWidth={p.strokeWidth}
      strokeLinejoin="round"
      strokeLinecap="round"
      opacity={p.opacity}
      pointerEvents={locked ? 'none' : 'all'}
    />
  );
}

function TransformFrame({ frame, px }: { frame: Frame; px: number }) {
  const { cx, cy, w, h, rot } = frame;
  const hs = HANDLE * px;
  return (
    <g transform={`translate(${cx} ${cy}) rotate(${rot})`}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} fill="none" stroke="#4c9dff" strokeWidth={1.25 * px} pointerEvents="none" />
      <line x1={0} y1={-h / 2} x2={0} y2={-h / 2 - ROT_OFFSET * px} stroke="#4c9dff" strokeWidth={px} pointerEvents="none" />
      <circle
        data-handle="rot"
        cx={0}
        cy={-h / 2 - ROT_OFFSET * px}
        r={5 * px}
        fill="#fff"
        stroke="#4c9dff"
        strokeWidth={1.5 * px}
        style={{ cursor: 'grab' }}
      >
        <title>Rotate (snaps to 22.5° — hold Alt/Option for free rotation)</title>
      </circle>
      {HANDLES.map(([hx, hy]) => (
        <rect
          key={`${hx},${hy}`}
          data-handle={`${hx},${hy}`}
          x={(hx * w) / 2 - hs / 2}
          y={(hy * h) / 2 - hs / 2}
          width={hs}
          height={hs}
          fill="#fff"
          stroke="#4c9dff"
          strokeWidth={1.25 * px}
          style={{ cursor: cursorFor(hx, hy, rot) }}
        />
      ))}
    </g>
  );
}

