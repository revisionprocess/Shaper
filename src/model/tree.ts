/** Pure, immutable operations on the layer tree. Nothing here touches the UI. */
import type { GroupNode, LayerNode, ShapeNode } from './types';

let counter = 0;
export function uid(prefix = 'n'): string {
  counter = (counter + 1) % 1e6;
  return `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}${counter.toString(36)}`;
}

export function walk(
  nodes: LayerNode[],
  fn: (node: LayerNode, parent: GroupNode | null, depth: number) => void,
  parent: GroupNode | null = null,
  depth = 0,
) {
  for (const n of nodes) {
    fn(n, parent, depth);
    if (n.type === 'group') walk(n.children, fn, n, depth + 1);
  }
}

export function findNode(nodes: LayerNode[], id: string): LayerNode | undefined {
  for (const n of nodes) {
    if (n.id === id) return n;
    if (n.type === 'group') {
      const f = findNode(n.children, id);
      if (f) return f;
    }
  }
  return undefined;
}

/** Chain of ancestor groups from the root down to (not including) the node. */
export function ancestorsOf(nodes: LayerNode[], id: string, trail: GroupNode[] = []): GroupNode[] | null {
  for (const n of nodes) {
    if (n.id === id) return trail;
    if (n.type === 'group') {
      const r = ancestorsOf(n.children, id, [...trail, n]);
      if (r) return r;
    }
  }
  return null;
}

export function parentOf(nodes: LayerNode[], id: string): { parentId: string | null; siblings: LayerNode[]; index: number } | null {
  const idx = nodes.findIndex((n) => n.id === id);
  if (idx >= 0) return { parentId: null, siblings: nodes, index: idx };
  let found: ReturnType<typeof parentOf> = null;
  walk(nodes, (n) => {
    if (found || n.type !== 'group') return;
    const i = n.children.findIndex((c) => c.id === id);
    if (i >= 0) found = { parentId: n.id, siblings: n.children, index: i };
  });
  return found;
}

export function countShapes(nodes: LayerNode[]): number {
  let c = 0;
  walk(nodes, (n) => {
    if (n.type === 'shape') c++;
  });
  return c;
}

/** All shapes in render order (bottom → top). */
export function allShapes(nodes: LayerNode[]): ShapeNode[] {
  const out: ShapeNode[] = [];
  walk(nodes, (n) => {
    if (n.type === 'shape') out.push(n);
  });
  return out;
}

/** Shapes that are the given nodes or descendants of them. */
export function shapesIn(nodes: LayerNode[], ids: Iterable<string>): ShapeNode[] {
  const set = new Set(ids);
  const out: ShapeNode[] = [];
  const visit = (list: LayerNode[], inside: boolean) => {
    for (const n of list) {
      const hit = inside || set.has(n.id);
      if (n.type === 'shape') {
        if (hit) out.push(n);
      } else visit(n.children, hit);
    }
  };
  visit(nodes, false);
  return out;
}

export function isEffectivelyLocked(nodes: LayerNode[], id: string): boolean {
  const n = findNode(nodes, id);
  if (!n) return false;
  return n.locked || (ancestorsOf(nodes, id) ?? []).some((a) => a.locked);
}
export function isEffectivelyVisible(nodes: LayerNode[], id: string): boolean {
  const n = findNode(nodes, id);
  if (!n) return false;
  return n.visible && (ancestorsOf(nodes, id) ?? []).every((a) => a.visible);
}

/** Pre-order position of every node, bottom → top. Useful for sorting by z-order. */
export function orderIndex(nodes: LayerNode[]): Map<string, number> {
  const m = new Map<string, number>();
  let i = 0;
  walk(nodes, (n) => m.set(n.id, i++));
  return m;
}

/** Remove ids whose ancestor is also in the list; drop ids that don't exist. Sorted by z-order. */
export function normalizeSelection(nodes: LayerNode[], ids: string[]): string[] {
  const set = new Set(ids);
  const order = orderIndex(nodes);
  return ids
    .filter((id, i) => ids.indexOf(id) === i && order.has(id))
    .filter((id) => !(ancestorsOf(nodes, id) ?? []).some((a) => set.has(a.id)))
    .sort((a, b) => order.get(a)! - order.get(b)!);
}

/** Apply fn to every node (post-order: children are mapped before their group). */
export function mapTree(nodes: LayerNode[], fn: (n: LayerNode) => LayerNode): LayerNode[] {
  return nodes.map((n) => {
    if (n.type === 'group') return fn({ ...n, children: mapTree(n.children, fn) });
    return fn(n);
  });
}

export function updateNode(nodes: LayerNode[], id: string, fn: (n: LayerNode) => LayerNode): LayerNode[] {
  return mapTree(nodes, (n) => (n.id === id ? fn(n) : n));
}

/** Apply fn to every shape that is one of `ids` or inside a group in `ids`. */
export function updateShapesIn(nodes: LayerNode[], ids: Iterable<string>, fn: (s: ShapeNode) => ShapeNode): LayerNode[] {
  const set = new Set(ids);
  const visit = (list: LayerNode[], inside: boolean): LayerNode[] =>
    list.map((n) => {
      const hit = inside || set.has(n.id);
      if (n.type === 'shape') return hit ? fn(n) : n;
      return { ...n, children: visit(n.children, hit) };
    });
  return visit(nodes, false);
}

/** Remove empty groups (recursively). */
export function pruneEmptyGroups(nodes: LayerNode[]): LayerNode[] {
  return nodes
    .map((n) => (n.type === 'group' ? { ...n, children: pruneEmptyGroups(n.children) } : n))
    .filter((n) => n.type !== 'group' || n.children.length > 0);
}

export function removeNodes(nodes: LayerNode[], ids: Iterable<string>): LayerNode[] {
  const set = new Set(ids);
  const visit = (list: LayerNode[]): LayerNode[] =>
    list.filter((n) => !set.has(n.id)).map((n) => (n.type === 'group' ? { ...n, children: visit(n.children) } : n));
  return pruneEmptyGroups(visit(nodes));
}

/** Insert nodes into a parent (null = root) at an index in that parent's children. */
export function insertNodes(nodes: LayerNode[], parentId: string | null, index: number, items: LayerNode[]): LayerNode[] {
  if (parentId === null) {
    const copy = [...nodes];
    copy.splice(Math.max(0, Math.min(index, copy.length)), 0, ...items);
    return copy;
  }
  return mapTree(nodes, (n) => {
    if (n.id !== parentId || n.type !== 'group') return n;
    const children = [...n.children];
    children.splice(Math.max(0, Math.min(index, children.length)), 0, ...items);
    return { ...n, children };
  });
}

/** Deep copy with fresh ids. */
export function cloneWithNewIds<T extends LayerNode>(node: T): T {
  if (node.type === 'shape') return { ...node, id: uid('s') };
  return { ...node, id: uid('g'), children: node.children.map((c) => cloneWithNewIds(c)) } as T;
}

/**
 * Group the given nodes. The new group is placed where the top-most selected node was.
 * Returns null if nothing to group.
 */
export function groupNodes(nodes: LayerNode[], ids: string[], groupId: string, name: string): LayerNode[] | null {
  const sel = normalizeSelection(nodes, ids);
  if (sel.length === 0) return null;
  const top = sel[sel.length - 1];
  const loc = parentOf(nodes, top)!;
  const members = sel.map((id) => findNode(nodes, id)!);
  // Index of the top-most node in its parent after the selected nodes are removed.
  const removedBefore = loc.siblings.slice(0, loc.index).filter((n) => sel.includes(n.id)).length;
  const group: GroupNode = { type: 'group', id: groupId, name, children: members, visible: true, locked: false, collapsed: false };
  // Remove without pruning first so the parent group survives, then insert, then prune.
  const set = new Set(sel);
  const strip = (list: LayerNode[]): LayerNode[] =>
    list.filter((n) => !set.has(n.id)).map((n) => (n.type === 'group' ? { ...n, children: strip(n.children) } : n));
  const without = strip(nodes);
  return pruneEmptyGroups(insertNodes(without, loc.parentId, loc.index - removedBefore, [group]));
}

/** Replace each group in `ids` with its children. Returns the new layers and ids of released children. */
export function ungroupNodes(nodes: LayerNode[], ids: string[]): { layers: LayerNode[]; released: string[] } {
  const set = new Set(ids);
  const released: string[] = [];
  const visit = (list: LayerNode[]): LayerNode[] =>
    list.flatMap((n) => {
      if (n.type !== 'group') return [n];
      const children = visit(n.children);
      if (set.has(n.id)) {
        released.push(...children.map((c) => c.id));
        return children;
      }
      return [{ ...n, children }];
    });
  return { layers: visit(nodes), released };
}

export type ZMove = 'forward' | 'backward' | 'front' | 'back';

/** Reorder nodes within their own parent. */
export function reorder(nodes: LayerNode[], ids: string[], move: ZMove): LayerNode[] {
  const sel = new Set(normalizeSelection(nodes, ids));
  const apply = (list: LayerNode[]): LayerNode[] => {
    let arr = list.map((n) => (n.type === 'group' ? { ...n, children: apply(n.children) } : n));
    if (!arr.some((n) => sel.has(n.id))) return arr;
    if (move === 'front') arr = [...arr.filter((n) => !sel.has(n.id)), ...arr.filter((n) => sel.has(n.id))];
    else if (move === 'back') arr = [...arr.filter((n) => sel.has(n.id)), ...arr.filter((n) => !sel.has(n.id))];
    else if (move === 'forward') {
      for (let i = arr.length - 2; i >= 0; i--) {
        if (sel.has(arr[i].id) && !sel.has(arr[i + 1].id)) [arr[i], arr[i + 1]] = [arr[i + 1], arr[i]];
      }
    } else {
      for (let i = 1; i < arr.length; i++) {
        if (sel.has(arr[i].id) && !sel.has(arr[i - 1].id)) [arr[i], arr[i - 1]] = [arr[i - 1], arr[i]];
      }
    }
    return arr;
  };
  return apply(nodes);
}

export type DropPosition = 'above' | 'below' | 'inside';

/**
 * Move nodes relative to a target node (layer-panel drag and drop).
 * 'above' = in front of target, 'below' = behind target, 'inside' = top of target group.
 */
export function moveRelative(nodes: LayerNode[], ids: string[], targetId: string, pos: DropPosition): LayerNode[] {
  const sel = normalizeSelection(nodes, ids).filter((id) => id !== targetId);
  if (sel.length === 0) return nodes;
  // Can't drop into own descendant.
  const targetAnc = ancestorsOf(nodes, targetId) ?? [];
  if (targetAnc.some((a) => sel.includes(a.id))) return nodes;
  const items = sel.map((id) => findNode(nodes, id)!);
  const set = new Set(sel);
  const strip = (list: LayerNode[]): LayerNode[] =>
    list.filter((n) => !set.has(n.id)).map((n) => (n.type === 'group' ? { ...n, children: strip(n.children) } : n));
  const without = strip(nodes);
  let result: LayerNode[];
  if (pos === 'inside') {
    const target = findNode(without, targetId);
    if (!target || target.type !== 'group') return nodes;
    result = insertNodes(without, targetId, target.children.length, items);
  } else {
    const loc = parentOf(without, targetId);
    if (!loc) return nodes;
    result = insertNodes(without, loc.parentId, pos === 'above' ? loc.index + 1 : loc.index, items);
  }
  return pruneEmptyGroups(result);
}
