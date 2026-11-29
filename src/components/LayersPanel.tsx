import { useState } from 'react';
import {
  ArrowDown,
  ArrowDownToLine,
  ArrowUp,
  ArrowUpToLine,
  ChevronDown,
  ChevronRight,
  Copy,
  Eye,
  EyeOff,
  Folder,
  FolderOpen,
  GripVertical,
  Group,
  Lock,
  Trash2,
  Ungroup,
  Unlock,
} from 'lucide-react';
import { useEditor, selectCount } from '../store/editor';
import { findNode, isEffectivelyLocked, shapesIn, countShapes, type DropPosition } from '../model/tree';
import { MAX_OBJECTS, type LayerNode } from '../model/types';
import { NodeThumb } from './Thumbs';
import { IconButton } from './ui';
import { MOD, SHIFT } from '../lib/keys';

interface DropHint {
  id: string;
  pos: DropPosition;
}

export function LayersPanel() {
  const layers = useEditor((s) => s.doc.layers);
  const selection = useEditor((s) => s.selection);
  const count = useEditor(selectCount);
  const st = useEditor.getState();
  const [drop, setDrop] = useState<DropHint | null>(null);
  const [dragging, setDragging] = useState<string[] | null>(null);

  const editable = selection.filter((id) => !isEffectivelyLocked(layers, id));
  const selShapeCount = countShapes(editable.map((id) => findNode(layers, id)!).filter(Boolean));
  const full = count >= MAX_OBJECTS;
  const wouldExceed = count + selShapeCount > MAX_OBJECTS;
  const hasGroupSelected = editable.some((id) => findNode(layers, id)?.type === 'group');
  const canGroup = editable.length >= 2 || (editable.length === 1 && findNode(layers, editable[0])?.type === 'shape');

  const rowProps = { selection, drop, setDrop, dragging, setDragging };

  return (
    <section className="layers" aria-label="Layers">
      <div className="panel-title">
        Layers
        <span className={`layer-count ${full ? 'is-full' : ''}`} data-tip={full ? 'Object limit reached' : `${MAX_OBJECTS - count} objects remaining`}>
          {count}/{MAX_OBJECTS}
        </span>
      </div>
      <div
        className="layer-list"
        role="tree"
        aria-multiselectable="true"
        onPointerDown={(e) => {
          if (e.target === e.currentTarget) st.clearSelection();
        }}
      >
        {layers.length === 0 && <div className="empty-note">No objects yet. Click a shape on the left to place it.</div>}
        {[...layers].reverse().map((n) => (
          <LayerRow key={n.id} node={n} depth={0} parentHidden={false} parentLocked={false} {...rowProps} />
        ))}
      </div>
      <div className="layer-tools">
        <IconButton icon={<Group size={15} />} label="Group" shortcut={`${MOD}G`} disabled={!canGroup} disabledReason="Select layers to group" onClick={st.groupSelection} />
        <IconButton icon={<Ungroup size={15} />} label="Ungroup" shortcut={`${MOD}${SHIFT}G`} disabled={!hasGroupSelected} disabledReason="Select a group to ungroup" onClick={st.ungroupSelection} />
        <span className="btn-sep" />
        <IconButton icon={<ArrowUpToLine size={15} />} label="Bring to front" shortcut={`${MOD}${SHIFT}]`} disabled={!editable.length} onClick={() => st.reorderSelection('front')} />
        <IconButton icon={<ArrowUp size={15} />} label="Bring forward" shortcut={`${MOD}]`} disabled={!editable.length} onClick={() => st.reorderSelection('forward')} />
        <IconButton icon={<ArrowDown size={15} />} label="Send backward" shortcut={`${MOD}[`} disabled={!editable.length} onClick={() => st.reorderSelection('backward')} />
        <IconButton icon={<ArrowDownToLine size={15} />} label="Send to back" shortcut={`${MOD}${SHIFT}[`} disabled={!editable.length} onClick={() => st.reorderSelection('back')} />
        <span className="btn-sep" />
        <IconButton
          icon={<Copy size={15} />}
          label="Duplicate"
          shortcut={`${MOD}D`}
          disabled={!editable.length || wouldExceed}
          disabledReason={!editable.length ? 'Select layers to duplicate' : `Duplicating would exceed the ${MAX_OBJECTS}-object limit`}
          onClick={() => st.duplicateSelection()}
        />
        <IconButton icon={<Trash2 size={15} />} label="Delete" shortcut="Del" disabled={!editable.length} onClick={st.deleteSelection} />
      </div>
    </section>
  );
}

interface RowProps {
  node: LayerNode;
  depth: number;
  parentHidden: boolean;
  parentLocked: boolean;
  selection: string[];
  drop: DropHint | null;
  setDrop: (d: DropHint | null) => void;
  dragging: string[] | null;
  setDragging: (d: string[] | null) => void;
}

function LayerRow(props: RowProps) {
  const { node, depth, selection, drop, setDrop, dragging, setDragging } = props;
  const st = useEditor.getState();
  const [editing, setEditing] = useState(false);
  const selected = selection.includes(node.id);
  const isGroup = node.type === 'group';
  const hidden = props.parentHidden || !node.visible;
  const locked = props.parentLocked || node.locked;
  const childSelected = isGroup && !selected && shapesIn([node], [node.id]).some((s) => selection.includes(s.id));
  const dropHere = drop?.id === node.id ? drop.pos : null;

  const onSelect = (e: React.MouseEvent) => {
    if (locked) return;
    if (e.shiftKey || e.metaKey || e.ctrlKey) st.toggleSelect(node.id);
    else st.select([node.id]);
  };

  return (
    <>
      <div
        role="treeitem"
        aria-selected={selected}
        aria-expanded={isGroup ? !node.collapsed : undefined}
        className={`layer-row ${selected ? 'is-selected' : ''} ${childSelected ? 'has-selected' : ''} ${hidden ? 'is-hidden' : ''} ${
          locked ? 'is-locked' : ''
        } ${dropHere ? `drop-${dropHere}` : ''} ${dragging?.includes(node.id) ? 'is-dragging' : ''}`}
        style={{ paddingLeft: 4 + depth * 14 }}
        draggable={!editing && !locked}
        onClick={onSelect}
        onDoubleClick={() => setEditing(true)}
        onDragStart={(e) => {
          let ids = useEditor.getState().selection;
          if (!ids.includes(node.id)) {
            st.select([node.id]);
            ids = [node.id];
          }
          setDragging(ids);
          e.dataTransfer.effectAllowed = 'move';
          e.dataTransfer.setData('text/plain', 'layers');
        }}
        onDragEnd={() => {
          setDragging(null);
          setDrop(null);
        }}
        onDragOver={(e) => {
          if (!dragging) return;
          e.preventDefault();
          const r = e.currentTarget.getBoundingClientRect();
          const t = (e.clientY - r.top) / r.height;
          const pos: DropPosition = isGroup ? (t < 0.28 ? 'above' : t > 0.72 ? 'below' : 'inside') : t < 0.5 ? 'above' : 'below';
          if (drop?.id !== node.id || drop.pos !== pos) setDrop({ id: node.id, pos });
        }}
        onDragLeave={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node)) setDrop(null);
        }}
        onDrop={(e) => {
          e.preventDefault();
          if (dragging && drop) st.moveLayers(dragging, drop.id, drop.pos);
          setDrop(null);
          setDragging(null);
        }}
      >
        <span className="drag-handle" aria-hidden="true">
          <GripVertical size={12} />
        </span>
        {isGroup ? (
          <button
            className="twisty"
            aria-label={node.collapsed ? 'Expand group' : 'Collapse group'}
            onClick={(e) => {
              e.stopPropagation();
              st.setNodeProps(node.id, { collapsed: !node.collapsed }, false);
            }}
          >
            {node.collapsed ? <ChevronRight size={13} /> : <ChevronDown size={13} />}
          </button>
        ) : (
          <span className="twisty-space" />
        )}
        {isGroup ? (
          <span className="layer-thumb folder">{node.collapsed ? <Folder size={15} /> : <FolderOpen size={15} />}</span>
        ) : (
          <NodeThumb node={node} />
        )}
        {editing ? (
          <input
            className="layer-name-input"
            autoFocus
            defaultValue={node.name}
            maxLength={60}
            onClick={(e) => e.stopPropagation()}
            onFocus={(e) => e.currentTarget.select()}
            onBlur={(e) => {
              const v = e.currentTarget.value.trim();
              if (v && v !== node.name) st.setNodeProps(node.id, { name: v });
              setEditing(false);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') e.currentTarget.blur();
              if (e.key === 'Escape') {
                e.currentTarget.value = node.name;
                e.currentTarget.blur();
              }
            }}
          />
        ) : (
          <span className="layer-name" data-tip="Double-click to rename">
            {node.name}
            {isGroup && <span className="muted"> {countShapes(node.children)}</span>}
          </span>
        )}
        <button
          className={`row-btn ${!node.visible ? 'is-on' : ''}`}
          aria-label={node.visible ? 'Hide layer' : 'Show layer'}
          data-tip={node.visible ? 'Hide' : 'Show'}
          onClick={(e) => {
            e.stopPropagation();
            st.setNodeProps(node.id, { visible: !node.visible });
          }}
        >
          {node.visible ? <Eye size={14} /> : <EyeOff size={14} />}
        </button>
        <button
          className={`row-btn ${node.locked ? 'is-on' : ''}`}
          aria-label={node.locked ? 'Unlock layer' : 'Lock layer'}
          data-tip={node.locked ? 'Unlock' : 'Lock'}
          onClick={(e) => {
            e.stopPropagation();
            st.setNodeProps(node.id, { locked: !node.locked });
          }}
        >
          {node.locked ? <Lock size={13} /> : <Unlock size={13} />}
        </button>
      </div>
      {isGroup &&
        !node.collapsed &&
        [...node.children].reverse().map((c) => (
          <LayerRow key={c.id} {...props} node={c} depth={depth + 1} parentHidden={hidden} parentLocked={locked} />
        ))}
    </>
  );
}
