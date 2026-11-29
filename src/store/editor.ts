/**
 * Application state (Zustand). The UI reads from here and calls actions; actions use
 * the pure functions in src/model to produce a new document.
 *
 * History: every committed change pushes the previous document onto `past`.
 * Continuous interactions (dragging, sliders) call beginGesture() → updateGesture()…
 * → endGesture(), which records ONE history step for the whole interaction.
 */
import { create } from 'zustand';
import { getShape } from '../shapes/library';
import {
  cloneWithNewIds,
  countShapes,
  findNode,
  groupNodes,
  insertNodes,
  isEffectivelyLocked,
  moveRelative,
  normalizeSelection,
  parentOf,
  removeNodes,
  reorder,
  ungroupNodes,
  uid,
  updateNode,
  updateShapesIn,
  walk,
  type DropPosition,
  type ZMove,
} from '../model/tree';
import {
  alignNodes,
  distributeNodes,
  flipNodes,
  rotateNodes,
  translateNodes,
  type AlignMode,
} from '../model/transform';
import { ARTBOARD_SIZE, MAX_OBJECTS, emptyDocument, type ArtDocument, type Fill, type LayerNode, type ShapeNode, type Stroke } from '../model/types';

export const HISTORY_LIMIT = 100;

export interface Toast {
  id: number;
  message: string;
}

export interface ViewState {
  zoom: number;
  panX: number;
  panY: number;
  viewportW: number;
  viewportH: number;
}

export interface EditorState {
  doc: ArtDocument;
  projectName: string;
  selection: string[];
  past: ArtDocument[];
  future: ArtDocument[];
  /** Changed since the last explicit save to a file. */
  dirty: boolean;
  gestureBase: ArtDocument | null;
  clipboard: LayerNode[] | null;
  pasteCount: number;
  /** Style used for newly placed shapes (remembers last choice). */
  newStyle: { fill: Fill; stroke: Stroke };
  snapping: boolean;
  grid: boolean;
  centerGuides: boolean;
  view: ViewState;
  toast: Toast | null;

  // history
  commit: (doc: ArtDocument, selection?: string[]) => void;
  beginGesture: () => void;
  updateGesture: (doc: ArtDocument) => void;
  endGesture: () => void;
  undo: () => void;
  redo: () => void;

  // selection
  select: (ids: string[]) => void;
  toggleSelect: (id: string) => void;
  selectAll: () => void;
  clearSelection: () => void;

  // objects
  addShape: (shapeId: string) => void;
  deleteSelection: () => void;
  duplicateSelection: (offset?: number) => string[] | null;
  /** Alt/Option-drag: duplicate in place inside the current gesture (no separate history step). */
  duplicateForDrag: () => string[] | null;
  copySelection: () => void;
  cutSelection: () => void;
  paste: () => void;
  groupSelection: () => void;
  ungroupSelection: () => void;
  nudge: (dx: number, dy: number) => void;
  flipSelection: (axis: 'x' | 'y') => void;
  rotateSelectionBy: (deg: number) => void;
  align: (mode: AlignMode) => void;
  distribute: (axis: 'x' | 'y') => void;
  reorderSelection: (move: ZMove) => void;
  moveLayers: (ids: string[], targetId: string, pos: DropPosition) => void;
  updateShapes: (ids: string[], fn: (s: ShapeNode) => ShapeNode, transient?: boolean) => void;
  setNodeProps: (id: string, props: Partial<Pick<LayerNode, 'name' | 'visible' | 'locked'>> & { collapsed?: boolean }, history?: boolean) => void;
  setBackground: (color: string | null) => void;
  setNewStyle: (style: Partial<{ fill: Fill; stroke: Stroke }>) => void;

  // project
  newProject: () => void;
  loadProject: (doc: ArtDocument, name: string) => void;
  setProjectName: (name: string) => void;
  markSaved: () => void;

  // view
  setView: (v: Partial<ViewState>) => void;
  fitToScreen: () => void;
  zoomBy: (factor: number, at?: { x: number; y: number }) => void;
  setZoom: (zoom: number) => void;
  toggle: (key: 'snapping' | 'grid' | 'centerGuides') => void;
  showToast: (message: string) => void;
}

const MIN_ZOOM = 0.05, MAX_ZOOM = 16;
/** Remembers which objects were selected in each history state, so undo/redo restores selection too. */
const selectionMemory = new WeakMap<ArtDocument, string[]>();
let toastId = 0;

/** Can `extra` more shapes be added? Shows an explanation if not. */
function checkLimit(get: () => EditorState, extra: number): boolean {
  const count = countShapes(get().doc.layers);
  if (count + extra > MAX_OBJECTS) {
    const room = MAX_OBJECTS - count;
    get().showToast(
      room <= 0
        ? `Object limit reached (${MAX_OBJECTS}/${MAX_OBJECTS}). Delete an object to add another.`
        : `Only ${room} more object${room === 1 ? '' : 's'} can be added (limit ${MAX_OBJECTS}); this needs ${extra}.`,
    );
    return false;
  }
  return true;
}

/** Selected ids that are not locked. */
function editableSelection(s: EditorState): string[] {
  return s.selection.filter((id) => !isEffectivelyLocked(s.doc.layers, id));
}

/** Insert clones of nodes directly above their originals. Returns new layers + clone ids. */
function duplicateInPlace(layers: LayerNode[], ids: string[], dx: number, dy: number) {
  let out = layers;
  const cloneIds: string[] = [];
  // Process top-most first so indices of lower nodes stay valid.
  for (const id of [...ids].reverse()) {
    const node = findNode(out, id);
    const loc = parentOf(out, id);
    if (!node || !loc) continue;
    const clone = cloneWithNewIds(node);
    clone.name = node.name;
    out = insertNodes(out, loc.parentId, loc.index + 1, [clone]);
    out = translateNodes(out, [clone.id], dx, dy);
    cloneIds.unshift(clone.id);
  }
  return { layers: out, ids: cloneIds };
}

function nextName(layers: LayerNode[], base: string): string {
  const names = new Set<string>();
  walk(layers, (n) => names.add(n.name));
  if (!names.has(base)) return base;
  let i = 2;
  while (names.has(`${base} ${i}`)) i++;
  return `${base} ${i}`;
}

export const useEditor = create<EditorState>()((set, get) => ({
  doc: emptyDocument(),
  projectName: 'Untitled',
  selection: [],
  past: [],
  future: [],
  dirty: false,
  gestureBase: null,
  clipboard: null,
  pasteCount: 0,
  newStyle: { fill: { enabled: true, color: 'black' }, stroke: { enabled: false, color: 'black', width: 8 } },
  snapping: true,
  grid: false,
  centerGuides: false,
  view: { zoom: 0.6, panX: 0, panY: 0, viewportW: 800, viewportH: 600 },
  toast: null,

  /* ------------------------------ history ------------------------------ */
  commit: (doc, selection) => {
    const s = get();
    if (doc === s.doc && !selection) return;
    const sel = normalizeSelection(doc.layers, selection ?? s.selection);
    if (doc === s.doc) {
      set({ selection: sel });
      return;
    }
    selectionMemory.set(s.doc, s.selection);
    set({
      doc,
      selection: sel,
      past: [...s.past, s.doc].slice(-HISTORY_LIMIT),
      future: [],
      dirty: true,
    });
  },
  beginGesture: () => {
    if (!get().gestureBase) {
      selectionMemory.set(get().doc, get().selection);
      set({ gestureBase: get().doc });
    }
  },
  updateGesture: (doc) => set({ doc }),
  endGesture: () => {
    const { gestureBase, doc, past } = get();
    if (!gestureBase) return;
    if (gestureBase !== doc) {
      set({ past: [...past, gestureBase].slice(-HISTORY_LIMIT), future: [], dirty: true, gestureBase: null });
    } else set({ gestureBase: null });
  },
  undo: () => {
    get().endGesture();
    const { past, future, doc, selection } = get();
    if (past.length === 0) return;
    const prev = past[past.length - 1];
    selectionMemory.set(doc, selection);
    const sel = selectionMemory.get(prev) ?? selection;
    set({ doc: prev, past: past.slice(0, -1), future: [doc, ...future], dirty: true, selection: normalizeSelection(prev.layers, sel) });
  },
  redo: () => {
    get().endGesture();
    const { past, future, doc, selection } = get();
    if (future.length === 0) return;
    const next = future[0];
    selectionMemory.set(doc, selection);
    const sel = selectionMemory.get(next) ?? selection;
    set({ doc: next, past: [...past, doc].slice(-HISTORY_LIMIT), future: future.slice(1), dirty: true, selection: normalizeSelection(next.layers, sel) });
  },

  /* ----------------------------- selection ----------------------------- */
  select: (ids) => set({ selection: normalizeSelection(get().doc.layers, ids) }),
  toggleSelect: (id) => {
    const { selection, doc } = get();
    const next = selection.includes(id) ? selection.filter((i) => i !== id) : [...selection, id];
    set({ selection: normalizeSelection(doc.layers, next) });
  },
  selectAll: () => {
    const { doc } = get();
    set({ selection: doc.layers.filter((n) => n.visible && !n.locked).map((n) => n.id) });
  },
  clearSelection: () => set({ selection: [] }),

  /* ------------------------------ objects ------------------------------ */
  addShape: (shapeId) => {
    const def = getShape(shapeId);
    if (!def || !checkLimit(get, 1)) return;
    const { doc, newStyle } = get();
    const longest = 300;
    const a = def.geometry.aspect;
    const width = a >= 1 ? longest : longest * a;
    const height = a >= 1 ? longest / a : longest;
    const node: ShapeNode = {
      type: 'shape',
      id: uid('s'),
      name: nextName(doc.layers, def.name),
      shapeId,
      x: ARTBOARD_SIZE / 2,
      y: ARTBOARD_SIZE / 2,
      width,
      height,
      rotation: 0,
      flipX: false,
      flipY: false,
      fill: { ...newStyle.fill },
      stroke: { ...newStyle.stroke },
      opacity: 1,
      cornerRadius: def.defaultCornerRadius ?? 0,
      visible: true,
      locked: false,
    };
    get().commit({ ...doc, layers: [...doc.layers, node] }, [node.id]);
  },
  deleteSelection: () => {
    const s = get();
    const ids = editableSelection(s);
    if (ids.length === 0) return;
    s.commit({ ...s.doc, layers: removeNodes(s.doc.layers, ids) }, []);
  },
  duplicateSelection: (offset = 20) => {
    const s = get();
    const ids = editableSelection(s);
    if (ids.length === 0) return null;
    const n = countShapes(ids.map((id) => findNode(s.doc.layers, id)!).filter(Boolean));
    if (!checkLimit(get, n)) return null;
    const r = duplicateInPlace(s.doc.layers, ids, offset, offset);
    s.commit({ ...s.doc, layers: r.layers }, r.ids);
    return r.ids;
  },
  duplicateForDrag: () => {
    const s = get();
    const ids = editableSelection(s);
    if (ids.length === 0) return null;
    const n = countShapes(ids.map((id) => findNode(s.doc.layers, id)!).filter(Boolean));
    if (!checkLimit(get, n)) return null;
    const r = duplicateInPlace(s.doc.layers, ids, 0, 0);
    set({ doc: { ...s.doc, layers: r.layers }, selection: r.ids });
    return r.ids;
  },
  copySelection: () => {
    const s = get();
    const nodes = normalizeSelection(s.doc.layers, s.selection).map((id) => findNode(s.doc.layers, id)!).filter(Boolean);
    if (nodes.length) set({ clipboard: structuredClone(nodes), pasteCount: 0 });
  },
  cutSelection: () => {
    get().copySelection();
    get().deleteSelection();
  },
  paste: () => {
    const s = get();
    if (!s.clipboard || s.clipboard.length === 0) return;
    if (!checkLimit(get, countShapes(s.clipboard))) return;
    const k = (s.pasteCount + 1) * 20;
    const clones = s.clipboard.map((n) => cloneWithNewIds(n));
    const ids = clones.map((c) => c.id);
    const layers = translateNodes([...s.doc.layers, ...clones], ids, k, k);
    set({ pasteCount: s.pasteCount + 1 });
    s.commit({ ...s.doc, layers }, ids);
  },
  groupSelection: () => {
    const s = get();
    const ids = editableSelection(s);
    if (ids.length < 1) return;
    if (ids.length === 1 && findNode(s.doc.layers, ids[0])?.type === 'group') return;
    const gid = uid('g');
    const layers = groupNodes(s.doc.layers, ids, gid, nextName(s.doc.layers, 'Group'));
    if (layers) s.commit({ ...s.doc, layers }, [gid]);
  },
  ungroupSelection: () => {
    const s = get();
    const groups = editableSelection(s).filter((id) => findNode(s.doc.layers, id)?.type === 'group');
    if (groups.length === 0) return;
    const r = ungroupNodes(s.doc.layers, groups);
    const keep = s.selection.filter((id) => !groups.includes(id));
    s.commit({ ...s.doc, layers: r.layers }, [...keep, ...r.released]);
  },
  nudge: (dx, dy) => {
    const s = get();
    const ids = editableSelection(s);
    if (ids.length) s.commit({ ...s.doc, layers: translateNodes(s.doc.layers, ids, dx, dy) });
  },
  flipSelection: (axis) => {
    const s = get();
    const ids = editableSelection(s);
    if (ids.length) s.commit({ ...s.doc, layers: flipNodes(s.doc.layers, ids, axis) });
  },
  rotateSelectionBy: (deg) => {
    const s = get();
    const ids = editableSelection(s);
    if (ids.length && deg) s.commit({ ...s.doc, layers: rotateNodes(s.doc.layers, ids, deg) });
  },
  align: (mode) => {
    const s = get();
    const ids = editableSelection(s);
    if (ids.length) s.commit({ ...s.doc, layers: alignNodes(s.doc.layers, ids, mode) });
  },
  distribute: (axis) => {
    const s = get();
    const ids = editableSelection(s);
    if (ids.length >= 3) s.commit({ ...s.doc, layers: distributeNodes(s.doc.layers, ids, axis) });
  },
  reorderSelection: (move) => {
    const s = get();
    const ids = editableSelection(s);
    if (ids.length) s.commit({ ...s.doc, layers: reorder(s.doc.layers, ids, move) });
  },
  moveLayers: (ids, targetId, pos) => {
    const s = get();
    const layers = moveRelative(s.doc.layers, ids, targetId, pos);
    if (layers !== s.doc.layers) s.commit({ ...s.doc, layers });
  },
  updateShapes: (ids, fn, transient = false) => {
    const s = get();
    const editable = ids.filter((id) => !isEffectivelyLocked(s.doc.layers, id));
    if (!editable.length) return;
    const doc = { ...s.doc, layers: updateShapesIn(s.doc.layers, editable, fn) };
    if (transient) {
      s.beginGesture();
      s.updateGesture(doc);
    } else s.commit(doc);
  },
  setNodeProps: (id, props, history = true) => {
    const s = get();
    const layers = updateNode(s.doc.layers, id, (n) => ({ ...n, ...props }) as LayerNode);
    let selection = s.selection;
    if (props.locked || props.visible === false) selection = selection.filter((i) => i !== id);
    if (history) s.commit({ ...s.doc, layers }, selection);
    else set({ doc: { ...s.doc, layers }, selection });
  },
  setBackground: (color) => {
    const s = get();
    if (s.doc.background !== color) s.commit({ ...s.doc, background: color });
  },
  setNewStyle: (style) => set({ newStyle: { ...get().newStyle, ...style } }),

  /* ------------------------------ project ------------------------------ */
  newProject: () => {
    set({ doc: emptyDocument(), projectName: 'Untitled', selection: [], past: [], future: [], dirty: false, gestureBase: null });
    get().fitToScreen();
  },
  loadProject: (doc, name) => {
    set({ doc, projectName: name, selection: [], past: [], future: [], dirty: false, gestureBase: null });
    get().fitToScreen();
  },
  setProjectName: (name) => set({ projectName: name || 'Untitled' }),
  markSaved: () => set({ dirty: false }),

  /* -------------------------------- view ------------------------------- */
  setView: (v) => set({ view: { ...get().view, ...v } }),
  fitToScreen: () => {
    const { view } = get();
    const zoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, (Math.min(view.viewportW, view.viewportH) * 0.86) / ARTBOARD_SIZE));
    set({ view: { ...view, zoom, panX: (view.viewportW - ARTBOARD_SIZE * zoom) / 2, panY: (view.viewportH - ARTBOARD_SIZE * zoom) / 2 } });
  },
  zoomBy: (factor, at) => {
    const { view } = get();
    get().setZoom(view.zoom * factor);
    if (at) {
      const z = get().view.zoom;
      const k = z / view.zoom;
      set({ view: { ...get().view, panX: at.x - (at.x - view.panX) * k, panY: at.y - (at.y - view.panY) * k } });
    }
  },
  setZoom: (zoom) => {
    const { view } = get();
    const z = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, zoom));
    const cx = view.viewportW / 2, cy = view.viewportH / 2;
    const k = z / view.zoom;
    set({ view: { ...view, zoom: z, panX: cx - (cx - view.panX) * k, panY: cy - (cy - view.panY) * k } });
  },
  toggle: (key) => set({ [key]: !get()[key] } as Partial<EditorState>),
  showToast: (message) => set({ toast: { id: ++toastId, message } }),
}));

export const selectCount = (s: EditorState) => countShapes(s.doc.layers);
