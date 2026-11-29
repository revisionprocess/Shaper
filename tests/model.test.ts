import { describe, expect, it, beforeEach } from 'vitest';
import { SHAPES, getShape } from '../src/shapes/library';
import { geometryToPath } from '../src/shapes/geometry';
import { PALETTE } from '../src/model/palette';
import { countShapes, findNode, groupNodes, moveRelative, normalizeSelection, reorder, ungroupNodes, allShapes, parentOf } from '../src/model/tree';
import { boundsOf, flipNodes, rotateNodes, scaleShapeAround, distributeNodes, alignNodes } from '../src/model/transform';
import { parseProject, toProjectFile } from '../src/model/project';
import { snapAngle, snapRect, buildTargets } from '../src/lib/snapping';
import { useEditor } from '../src/store/editor';
import { MAX_OBJECTS, type LayerNode, type ShapeNode } from '../src/model/types';
import { documentToSVG } from '../src/model/render';

const reset = () => useEditor.setState({ doc: { background: 'white', layers: [] }, selection: [], past: [], future: [], gestureBase: null, clipboard: null, toast: null });
const st = () => useEditor.getState();
const shapes = () => allShapes(st().doc.layers);

describe('shape library', () => {
  it('has ~60 shapes with unique ids in 4 categories', () => {
    expect(SHAPES.length).toBeGreaterThanOrEqual(60);
    expect(new Set(SHAPES.map((s) => s.id)).size).toBe(SHAPES.length);
    expect(new Set(SHAPES.map((s) => s.category)).size).toBe(4);
  });
  it('every shape produces finite, normalized geometry', () => {
    for (const s of SHAPES) {
      expect(Number.isFinite(s.geometry.aspect), s.id).toBe(true);
      expect(s.geometry.aspect, s.id).toBeGreaterThan(0.1);
      const d = geometryToPath(s.geometry, 300, 200, 20);
      expect(d.length, s.id).toBeGreaterThan(10);
      expect(d, s.id).not.toMatch(/NaN|Infinity/);
      // path numbers stay near the box (curve control points may sit slightly outside it)
      const nums = d.match(/-?\d+(\.\d+)?/g)!.map(Number);
      for (const n of nums) expect(Math.abs(n), s.id).toBeLessThanOrEqual(200);
    }
  });
});

describe('palette', () => {
  it('has 20 unique colors', () => {
    expect(PALETTE.length).toBe(20);
    expect(new Set(PALETTE.map((c) => c.key)).size).toBe(20);
    for (const c of PALETTE) expect(c.hex).toMatch(/^#[0-9A-F]{6}$/i);
  });
});

describe('editor: objects and the 20-object limit', () => {
  beforeEach(reset);
  it('adds a shape centred on the artboard', () => {
    st().addShape('circle');
    expect(shapes()).toHaveLength(1);
    expect(shapes()[0]).toMatchObject({ x: 500, y: 500, width: 300, height: 300 });
    expect(st().selection).toEqual([shapes()[0].id]);
  });
  it('refuses the 21st object and explains why', () => {
    for (let i = 0; i < 25; i++) st().addShape('square');
    expect(countShapes(st().doc.layers)).toBe(MAX_OBJECTS);
    expect(st().toast?.message).toMatch(/limit/i);
  });
  it('duplicate and paste respect the limit', () => {
    for (let i = 0; i < 19; i++) st().addShape('square');
    st().select(st().doc.layers.slice(0, 2).map((n) => n.id));
    expect(st().duplicateSelection()).toBeNull();
    st().copySelection();
    st().paste();
    expect(countShapes(st().doc.layers)).toBe(19);
    st().select([st().doc.layers[0].id]);
    st().duplicateSelection();
    expect(countShapes(st().doc.layers)).toBe(20);
  });
  it('grouping does not bypass the limit (groups are not objects, children count)', () => {
    for (let i = 0; i < 20; i++) st().addShape('square');
    st().selectAll();
    st().groupSelection();
    expect(st().doc.layers).toHaveLength(1);
    expect(countShapes(st().doc.layers)).toBe(20);
    st().addShape('circle');
    expect(countShapes(st().doc.layers)).toBe(20);
  });
});

describe('editor: undo / redo', () => {
  beforeEach(reset);
  it('undoes and redoes adds, moves, appearance and background', () => {
    st().addShape('circle');
    const id = shapes()[0].id;
    st().nudge(10, 0);
    st().updateShapes([id], (s) => ({ ...s, fill: { enabled: true, color: 'red' } }));
    st().setBackground(null);
    expect(st().doc.background).toBeNull();
    st().undo();
    expect(st().doc.background).toBe('white');
    st().undo();
    expect(shapes()[0].fill.color).toBe('black');
    st().undo();
    expect(shapes()[0].x).toBe(500);
    st().undo();
    expect(shapes()).toHaveLength(0);
    st().redo();
    st().redo();
    expect(shapes()[0].x).toBe(510);
  });
  it('a continuous gesture is one history step', () => {
    st().addShape('circle');
    const id = shapes()[0].id;
    const before = st().past.length;
    for (let i = 1; i <= 30; i++) st().updateShapes([id], (s) => ({ ...s, opacity: 1 - i / 100 }), true);
    st().endGesture();
    expect(st().past.length).toBe(before + 1);
    st().undo();
    expect(shapes()[0].opacity).toBe(1);
  });
  it('keeps at least 50 history states', () => {
    st().addShape('circle');
    for (let i = 0; i < 70; i++) st().nudge(1, 0);
    let n = 0;
    while (st().past.length) {
      st().undo();
      n++;
    }
    expect(n).toBeGreaterThanOrEqual(50);
  });
  it('undoes grouping and ungrouping', () => {
    st().addShape('circle');
    st().addShape('square');
    st().selectAll();
    st().groupSelection();
    expect(st().doc.layers[0].type).toBe('group');
    st().ungroupSelection();
    expect(st().doc.layers.map((n) => n.type)).toEqual(['shape', 'shape']);
    st().undo();
    expect(st().doc.layers[0].type).toBe('group');
    st().undo();
    expect(st().doc.layers).toHaveLength(2);
  });
});

function mk(id: string, x = 0, y = 0, extra: Partial<ShapeNode> = {}): ShapeNode {
  return { type: 'shape', id, name: id, shapeId: 'square', x, y, width: 100, height: 100, rotation: 0, flipX: false, flipY: false, fill: { enabled: true, color: 'black' }, stroke: { enabled: false, color: 'black', width: 4 }, opacity: 1, cornerRadius: 0, visible: true, locked: false, ...extra };
}

describe('layer tree', () => {
  const base: LayerNode[] = [mk('a'), mk('b'), mk('c'), mk('d')];
  it('groups at the top-most member position, preserving order', () => {
    const r = groupNodes(base, ['b', 'd'], 'g', 'Group')!;
    expect(r.map((n) => n.id)).toEqual(['a', 'c', 'g']);
    expect((r[2] as any).children.map((n: LayerNode) => n.id)).toEqual(['b', 'd']);
  });
  it('ungroups in place', () => {
    const g = groupNodes(base, ['b', 'c'], 'g', 'Group')!;
    expect(g.map((n) => n.id)).toEqual(['a', 'g', 'd']);
    const u = ungroupNodes(g, ['g']);
    expect(u.layers.map((n) => n.id)).toEqual(['a', 'b', 'c', 'd']);
  });
  it('reorders forward/back/front/back within parent', () => {
    expect(reorder(base, ['a'], 'forward').map((n) => n.id)).toEqual(['b', 'a', 'c', 'd']);
    expect(reorder(base, ['a'], 'front').map((n) => n.id)).toEqual(['b', 'c', 'd', 'a']);
    expect(reorder(base, ['d'], 'back').map((n) => n.id)).toEqual(['d', 'a', 'b', 'c']);
    expect(reorder(base, ['d'], 'forward').map((n) => n.id)).toEqual(['a', 'b', 'c', 'd']);
  });
  it('drag-and-drop moves into and out of groups, removing empty groups', () => {
    const g = groupNodes(base, ['b'], 'g', 'Group')!; // a g(b) c d
    const inside = moveRelative(g, ['d'], 'g', 'inside');
    expect(((findNode(inside, 'g') as any).children as LayerNode[]).map((n) => n.id)).toEqual(['b', 'd']);
    const out = moveRelative(g, ['b'], 'a', 'below');
    expect(out.map((n) => n.id)).toEqual(['b', 'a', 'c', 'd']);
  });
  it('refuses to drop a group into itself', () => {
    const g = groupNodes(base, ['b', 'c'], 'g', 'Group')!;
    expect(moveRelative(g, ['g'], 'b', 'above')).toBe(g);
  });
  it('normalizes selection (drops descendants of selected groups)', () => {
    const g = groupNodes(base, ['b', 'c'], 'g', 'Group')!;
    expect(normalizeSelection(g, ['b', 'g', 'zzz'])).toEqual(['g']);
    expect(parentOf(g, 'c')?.parentId).toBe('g');
  });
});

describe('transforms', () => {
  it('rotating a group rotates children around the group centre', () => {
    const layers = [mk('a', 0, 0), mk('b', 200, 0)];
    const r = rotateNodes(layers, ['a', 'b'], 90);
    const [a, b] = r as ShapeNode[];
    expect(a.x).toBeCloseTo(100);
    expect(a.y).toBeCloseTo(-100);
    expect(b.y).toBeCloseTo(100);
    expect(a.rotation).toBe(90);
  });
  it('scales a group about an anchor', () => {
    const s = scaleShapeAround(mk('a', 100, 100), { x: 0, y: 0 }, 2, 2);
    expect(s).toMatchObject({ x: 200, y: 200, width: 200, height: 200 });
  });
  it('flip mirrors position and toggles flip state', () => {
    const r = flipNodes([mk("a", 0, 0, { rotation: 30, width: 0.001, height: 0.001 }), mk("b", 200, 0, { width: 0.001, height: 0.001 })], ["a", "b"], "x") as ShapeNode[];
    expect(r[0].x).toBeCloseTo(200);
    expect(r[0].flipX).toBe(true);
    expect(r[0].rotation).toBe(-30);
  });
  it('aligns and distributes', () => {
    const layers = [mk('a', 0, 0), mk('b', 300, 50), mk('c', 1000, 0)];
    const l = alignNodes(layers, ['a', 'b'], 'top') as ShapeNode[];
    expect(l[1].y).toBe(0);
    const d = distributeNodes(layers, ['a', 'b', 'c'], 'x') as ShapeNode[];
    expect(d[1].x).toBeCloseTo(500);
    const one = alignNodes([mk('a', 0, 0)], ['a'], 'hcenter') as ShapeNode[];
    expect(one[0].x).toBe(500);
  });
  it('bounds account for rotation', () => {
    const b = boundsOf([mk('a', 0, 0, { rotation: 45 })], ['a'])!;
    expect(b.w).toBeCloseTo(141.42, 1);
  });
});

describe('snapping', () => {
  it('snaps rotation to 22.5° unless free', () => {
    expect(snapAngle(30, false)).toBe(22.5);
    expect(snapAngle(35, false)).toBe(45);
    expect(snapAngle(30, true)).toBe(30);
  });
  it('snaps a moving rect to the artboard centre', () => {
    const r = snapRect({ x: 446, y: 0, w: 100, h: 100 }, buildTargets([]), 7);
    expect(r.dx).toBe(4);
    expect(r.guidesX).toContain(500);
  });
});

describe('project files', () => {
  beforeEach(reset);
  it('round-trips every preserved property', () => {
    st().addShape('star-5');
    st().addShape('heart');
    st().selectAll();
    st().groupSelection();
    const g = st().doc.layers[0];
    st().setNodeProps(g.id, { locked: true, name: 'Badge' });
    st().setBackground(null);
    const file = JSON.stringify(toProjectFile(st().doc, 'Test'));
    const r = parseProject(file);
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.doc).toEqual(st().doc);
      expect(r.name).toBe('Test');
    }
  });
  it('rejects invalid files with a readable error', () => {
    expect(parseProject('nope').ok).toBe(false);
    expect(parseProject('{"format":"other"}').ok).toBe(false);
    const bad = toProjectFile({ background: 'white', layers: [mk('a', 0, 0, { shapeId: 'not-a-shape' })] }, 'x');
    const r = parseProject(JSON.stringify(bad));
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toMatch(/Unknown shape/);
  });
  it('rejects projects over the object limit', () => {
    const layers = Array.from({ length: 21 }, (_, i) => mk('s' + i));
    expect(parseProject(JSON.stringify(toProjectFile({ background: null, layers }, 'x'))).ok).toBe(false);
  });
});

describe('export SVG', () => {
  it('excludes hidden layers and includes only artwork', () => {
    const svg = documentToSVG({ background: 'white', layers: [mk('a', 500, 500), mk('b', 0, 0, { visible: false })] }, { pixelSize: 1024, background: 'white' });
    expect(svg.match(/<path/g)).toHaveLength(1);
    expect(svg).toContain('width="1024"');
    expect(svg).toContain('clip-path');
    expect(getShape('square')).toBeTruthy();
  });
});
