import { useState } from 'react';
import {
  AlignCenterHorizontal,
  AlignCenterVertical,
  AlignEndHorizontal,
  AlignEndVertical,
  AlignHorizontalDistributeCenter,
  AlignStartHorizontal,
  AlignStartVertical,
  AlignVerticalDistributeCenter,
  FlipHorizontal2,
  FlipVertical2,
  Link2,
  Unlink2,
  RotateCcw,
  RotateCw,
} from 'lucide-react';
import { useEditor } from '../store/editor';
import { isEffectivelyLocked, shapesIn } from '../model/tree';
import { boundsOfShapes, normAngle, scaleShapeAround, translateShape } from '../model/transform';
import { isRoundable } from '../shapes/library';
import type { ShapeNode } from '../model/types';
import { IconButton, NumberField, Switch, confirmAction } from './ui';
import { Swatches } from './Swatches';
import { colorName } from '../model/palette';
import { SHIFT } from '../lib/keys';

function common<T>(shapes: ShapeNode[], fn: (s: ShapeNode) => T): T | null {
  if (!shapes.length) return null;
  const first = fn(shapes[0]);
  return shapes.every((s) => fn(s) === first) ? first : null;
}

function Range(props: {
  label: string;
  value: number | null;
  min: number;
  max: number;
  step?: number;
  suffix?: string;
  decimals?: number;
  onInput: (v: number) => void; // transient
  onCommit: (v: number) => void;
}) {
  const end = () => useEditor.getState().endGesture();
  return (
    <div className="range-row">
      <span className="row-label">{props.label}</span>
      <input
        type="range"
        min={props.min}
        max={props.max}
        step={props.step ?? 1}
        value={props.value ?? props.min}
        aria-label={props.label}
        onChange={(e) => props.onInput(parseFloat(e.target.value))}
        onPointerUp={end}
        onKeyUp={end}
        onBlur={end}
      />
      <NumberField label="" value={props.value} onCommit={props.onCommit} min={props.min} max={props.max} suffix={props.suffix} decimals={props.decimals} tip={props.label} />
    </div>
  );
}

export function PropertiesPanel() {
  const doc = useEditor((s) => s.doc);
  const selection = useEditor((s) => s.selection);
  const st = useEditor.getState();
  const [lockRatio, setLockRatio] = useState(false);

  const ids = selection.filter((id) => !isEffectivelyLocked(doc.layers, id));
  const shapes = shapesIn(doc.layers, ids);

  if (shapes.length === 0) return <ArtboardSection />;

  const single = ids.length === 1 && shapes.length === 1 ? shapes[0] : null;
  const b = boundsOfShapes(shapes)!;
  const x = single ? single.x : b.x + b.w / 2;
  const y = single ? single.y : b.y + b.h / 2;
  const w = single ? single.width : b.w;
  const h = single ? single.height : b.h;

  const update = (fn: (s: ShapeNode) => ShapeNode, transient = false) => st.updateShapes(ids, fn, transient);

  const setSize = (nw: number | null, nh: number | null) => {
    let sw = nw ?? w, sh = nh ?? h;
    if (lockRatio) {
      if (nw !== null) sh = (h * nw) / w;
      else if (nh !== null) sw = (w * nh) / h;
    }
    if (single) update((s) => ({ ...s, width: Math.max(1, sw), height: Math.max(1, sh) }));
    else {
      const c = { x: b.x + b.w / 2, y: b.y + b.h / 2 };
      update((s) => scaleShapeAround(s, c, Math.max(1, sw) / w, Math.max(1, sh) / h));
    }
  };

  const fillOn = common(shapes, (s) => s.fill.enabled);
  const strokeOn = common(shapes, (s) => s.stroke.enabled);
  const fillColor = common(shapes, (s) => s.fill.color);
  const strokeColor = common(shapes, (s) => s.stroke.color);
  const strokeWidth = common(shapes, (s) => s.stroke.width);
  const opacity = common(shapes, (s) => Math.round(s.opacity * 100));
  const roundable = shapes.filter((s) => isRoundable(s.shapeId));
  const radius = common(roundable, (s) => s.cornerRadius);
  const multi = ids.length >= 2;

  return (
    <div className="props">
      <section className="prop-section">
        <div className="section-title">
          Transform
          <span className="muted">{single ? single.name : `${shapes.length} objects`}</span>
        </div>
        <div className="field-grid">
          <NumberField label="X" value={x} tip="X position (centre)" onCommit={(v) => update((s) => translateShape(s, v - x, 0))} />
          <NumberField label="Y" value={y} tip="Y position (centre)" onCommit={(v) => update((s) => translateShape(s, 0, v - y))} />
          <NumberField label="W" value={w} min={1} tip="Width" onCommit={(v) => setSize(v, null)} />
          <NumberField label="H" value={h} min={1} tip="Height" onCommit={(v) => setSize(null, v)} />
        </div>
        <div className="field-row">
          {single ? (
            <NumberField
              label="↻"
              value={single.rotation}
              suffix="°"
              decimals={1}
              tip="Rotation (degrees)"
              onCommit={(v) => update((s) => ({ ...s, rotation: normAngle(v) }))}
            />
          ) : (
            <NumberField label="↻" value={null} placeholder="Rotate by" suffix="°" decimals={1} tip="Rotate selection by (degrees)" onCommit={(v) => st.rotateSelectionBy(v)} />
          )}
          <IconButton icon={<RotateCcw size={15} />} label="Rotate −22.5°" onClick={() => st.rotateSelectionBy(-22.5)} />
          <IconButton icon={<RotateCw size={15} />} label="Rotate +22.5°" onClick={() => st.rotateSelectionBy(22.5)} />
          <IconButton icon={<FlipHorizontal2 size={15} />} label="Flip horizontal" shortcut={`${SHIFT}H`} onClick={() => st.flipSelection('x')} />
          <IconButton icon={<FlipVertical2 size={15} />} label="Flip vertical" shortcut={`${SHIFT}V`} onClick={() => st.flipSelection('y')} />
          <IconButton
            icon={lockRatio ? <Link2 size={15} /> : <Unlink2 size={15} />}
            label={lockRatio ? 'Proportions locked for W/H fields' : 'Lock proportions for W/H fields'}
            active={lockRatio}
            onClick={() => setLockRatio(!lockRatio)}
          />
        </div>
      </section>

      <section className="prop-section">
        <div className="section-title">
          Fill
          <Switch
            label="Fill enabled"
            checked={fillOn !== false}
            onChange={(v) => {
              update((s) => ({ ...s, fill: { ...s.fill, enabled: v } }));
              st.setNewStyle({ fill: { ...useEditor.getState().newStyle.fill, enabled: v } });
            }}
          />
        </div>
        <Swatches
          label="Fill color"
          value={fillOn === false ? null : fillColor}
          disabled={fillOn === false}
          onChange={(c) => {
            update((s) => ({ ...s, fill: { enabled: true, color: c } }));
            st.setNewStyle({ fill: { enabled: true, color: c } });
          }}
        />
      </section>

      <section className="prop-section">
        <div className="section-title">
          Outline
          <Switch
            label="Outline enabled"
            checked={strokeOn === true}
            onChange={(v) => {
              update((s) => ({ ...s, stroke: { ...s.stroke, enabled: v } }));
              st.setNewStyle({ stroke: { ...useEditor.getState().newStyle.stroke, enabled: v } });
            }}
          />
        </div>
        <Swatches
          label="Outline color"
          value={strokeOn === false ? null : strokeColor}
          disabled={strokeOn === false}
          onChange={(c) => {
            update((s) => ({ ...s, stroke: { ...s.stroke, enabled: true, color: c } }));
            st.setNewStyle({ stroke: { ...useEditor.getState().newStyle.stroke, enabled: true, color: c } });
          }}
        />
        <Range
          label="Weight"
          value={strokeWidth}
          min={1}
          max={80}
          onInput={(v) => update((s) => ({ ...s, stroke: { ...s.stroke, width: v, enabled: true } }), true)}
          onCommit={(v) => update((s) => ({ ...s, stroke: { ...s.stroke, width: v, enabled: true } }))}
        />
      </section>

      <section className="prop-section">
        <Range
          label="Opacity"
          value={opacity}
          min={0}
          max={100}
          suffix="%"
          onInput={(v) => update((s) => ({ ...s, opacity: v / 100 }), true)}
          onCommit={(v) => update((s) => ({ ...s, opacity: v / 100 }))}
        />
        {roundable.length > 0 && (
          <Range
            label="Corners"
            value={radius}
            min={0}
            max={200}
            onInput={(v) => st.updateShapes(roundable.map((s) => s.id), (s) => ({ ...s, cornerRadius: v }), true)}
            onCommit={(v) => st.updateShapes(roundable.map((s) => s.id), (s) => ({ ...s, cornerRadius: v }))}
          />
        )}
      </section>

      <section className="prop-section">
        <div className="section-title">
          Align <span className="muted">{multi ? 'to selection' : 'to artboard'}</span>
        </div>
        <div className="btn-row">
          <IconButton icon={<AlignStartVertical size={15} />} label="Align left" onClick={() => st.align('left')} />
          <IconButton icon={<AlignCenterVertical size={15} />} label="Align horizontal centers" onClick={() => st.align('hcenter')} />
          <IconButton icon={<AlignEndVertical size={15} />} label="Align right" onClick={() => st.align('right')} />
          <IconButton icon={<AlignStartHorizontal size={15} />} label="Align top" onClick={() => st.align('top')} />
          <IconButton icon={<AlignCenterHorizontal size={15} />} label="Align vertical centers" onClick={() => st.align('vcenter')} />
          <IconButton icon={<AlignEndHorizontal size={15} />} label="Align bottom" onClick={() => st.align('bottom')} />
          <span className="btn-sep" />
          <IconButton
            icon={<AlignHorizontalDistributeCenter size={15} />}
            label="Distribute horizontally"
            disabled={ids.length < 3}
            disabledReason="Select 3 or more items to distribute"
            onClick={() => st.distribute('x')}
          />
          <IconButton
            icon={<AlignVerticalDistributeCenter size={15} />}
            label="Distribute vertically"
            disabled={ids.length < 3}
            disabledReason="Select 3 or more items to distribute"
            onClick={() => st.distribute('y')}
          />
        </div>
      </section>
    </div>
  );
}

function ArtboardSection() {
  const background = useEditor((s) => s.doc.background);
  const newStyle = useEditor((s) => s.newStyle);
  const st = useEditor.getState();
  return (
    <div className="props">
      <section className="prop-section">
        <div className="section-title">Artboard background</div>
        <Swatches
          label="Background color"
          value={background}
          onChange={(c) => st.setBackground(c)}
          noneOption={{ selected: background === null, onSelect: () => st.setBackground(null), label: 'Transparent' }}
        />
      </section>
      <section className="prop-section">
        <div className="section-title">New shapes</div>
        <p className="hint">
          New shapes use fill <b>{newStyle.fill.enabled ? colorName(newStyle.fill.color) : 'none'}</b>
          {newStyle.stroke.enabled ? <> and a {colorName(newStyle.stroke.color).toLowerCase()} outline</> : null}. The last colours you pick are remembered.
        </p>
        <p className="hint">Select an object on the artboard or in the layers panel to edit it.</p>
      </section>
      <section className="prop-section">
        <button
          className="btn btn-block"
          onClick={async () => {
            const ok = await confirmAction({
              title: 'Reset canvas?',
              message: 'This removes every object and resets the background to white. You can undo this.',
              confirmLabel: 'Reset canvas',
              danger: true,
            });
            if (ok) st.commit({ background: 'white', layers: [] }, []);
          }}
        >
          Reset canvas…
        </button>
      </section>
    </div>
  );
}

