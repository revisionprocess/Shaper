import { Download, FilePlus2, FolderOpen, Grid3x3, Keyboard, Magnet, Maximize, Crosshair, Redo2, Save, SaveAll, Undo2, ZoomIn, ZoomOut } from 'lucide-react';
import { useEditor } from '../store/editor';
import { ARTBOARD_SIZE } from '../model/types';
import { IconButton, NumberField, confirmAction, useDialogs } from './ui';
import { MOD, SHIFT } from '../lib/keys';
import { pickProjectFile, resetFileHandle, saveProject } from '../lib/fileio';

export const APP_NAME = 'Shapesmith';

export async function newProjectFlow() {
  const s = useEditor.getState();
  if (s.dirty && (s.doc.layers.length > 0 || s.past.length > 0)) {
    const ok = await confirmAction({
      title: 'Start a new project?',
      message: 'Your current project has unsaved changes that will be lost (undo history is cleared too).',
      confirmLabel: 'Discard and start new',
      danger: true,
    });
    if (!ok) return;
  }
  resetFileHandle();
  useEditor.getState().newProject();
}

export async function openProjectFlow() {
  const s = useEditor.getState();
  if (s.dirty && (s.doc.layers.length > 0 || s.past.length > 0)) {
    const ok = await confirmAction({
      title: 'Open another project?',
      message: 'Your current project has unsaved changes that will be lost.',
      confirmLabel: 'Discard and open',
      danger: true,
    });
    if (!ok) return;
  }
  const r = await pickProjectFile();
  if (!r) return;
  if (!r.ok) {
    useEditor.getState().showToast(r.error);
    return;
  }
  resetFileHandle();
  useEditor.getState().loadProject(r.doc, r.name);
  useEditor.getState().showToast(`Opened “${r.name}”`);
}

export function TopBar() {
  const canUndo = useEditor((s) => s.past.length > 0);
  const canRedo = useEditor((s) => s.future.length > 0);
  const name = useEditor((s) => s.projectName);
  const dirty = useEditor((s) => s.dirty);
  const st = useEditor.getState();
  const setOpen = useDialogs((s) => s.setOpen);

  return (
    <header className="topbar">
      <div className="brand">
        <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
          <rect x="1" y="1" width="10" height="10" fill="#e8e8e8" />
          <circle cx="12" cy="12" r="5.5" fill="#4c9dff" />
        </svg>
        {APP_NAME}
      </div>
      <div className="tb-group">
        <IconButton icon={<FilePlus2 size={16} />} label="New project" onClick={newProjectFlow} />
        <IconButton icon={<FolderOpen size={16} />} label="Open project" shortcut={`${MOD}O`} onClick={openProjectFlow} />
        <IconButton icon={<Save size={16} />} label="Save project" shortcut={`${MOD}S`} onClick={() => saveProject(false)} />
        <IconButton icon={<SaveAll size={16} />} label="Save project as…" shortcut={`${MOD}${SHIFT}S`} onClick={() => saveProject(true)} />
      </div>
      <div className="tb-group">
        <IconButton icon={<Undo2 size={16} />} label="Undo" shortcut={`${MOD}Z`} disabled={!canUndo} onClick={st.undo} />
        <IconButton icon={<Redo2 size={16} />} label="Redo" shortcut={`${MOD}${SHIFT}Z`} disabled={!canRedo} onClick={st.redo} />
      </div>
      <div className="project-name">
        <input
          aria-label="Project name"
          data-tip="Project name"
          value={name}
          maxLength={80}
          onChange={(e) => useEditor.setState({ projectName: e.target.value, dirty: true })}
          onBlur={(e) => st.setProjectName(e.target.value.trim())}
          onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
        />
        {dirty && <span className="dirty-dot" data-tip="Unsaved changes (autosaved in this browser)" />}
      </div>
      <div className="tb-spacer" />
      <IconButton icon={<Keyboard size={16} />} label="Keyboard shortcuts" shortcut="?" onClick={() => setOpen('shortcuts')} />
      <button className="btn btn-primary" onClick={() => setOpen('export')} data-tip={`Export image  ${MOD}E`}>
        <Download size={15} /> Export
      </button>
    </header>
  );
}

export function BottomBar() {
  const zoom = useEditor((s) => s.view.zoom);
  const snapping = useEditor((s) => s.snapping);
  const grid = useEditor((s) => s.grid);
  const centerGuides = useEditor((s) => s.centerGuides);
  const st = useEditor.getState();
  return (
    <footer className="bottombar">
      <IconButton icon={<ZoomOut size={15} />} label="Zoom out" shortcut={`${MOD}−`} onClick={() => st.zoomBy(1 / 1.25)} />
      <div className="zoom-field">
        <NumberField label="" value={zoom * 100} suffix="%" min={5} max={1600} tip="Zoom level" onCommit={(v) => st.setZoom(v / 100)} />
      </div>
      <IconButton icon={<ZoomIn size={15} />} label="Zoom in" shortcut={`${MOD}+`} onClick={() => st.zoomBy(1.25)} />
      <IconButton icon={<Maximize size={15} />} label="Fit artboard to screen" shortcut={`${MOD}0`} onClick={st.fitToScreen} />
      <span className="bb-sep" />
      <span className="bb-info" data-tip="Internal artboard units. Export size is chosen separately.">
        Artboard {ARTBOARD_SIZE} × {ARTBOARD_SIZE}
      </span>
      <div className="tb-spacer" />
      <span className="bb-hint">Space + drag to pan · {MOD} + scroll to zoom</span>
      <span className="bb-sep" />
      <IconButton icon={<Magnet size={15} />} label={snapping ? 'Snapping on' : 'Snapping off'} active={snapping} onClick={() => st.toggle('snapping')} />
      <IconButton icon={<Grid3x3 size={15} />} label={grid ? 'Hide grid' : 'Show grid'} active={grid} onClick={() => st.toggle('grid')} />
      <IconButton icon={<Crosshair size={15} />} label={centerGuides ? 'Hide center guides' : 'Show center guides'} active={centerGuides} onClick={() => st.toggle('centerGuides')} />
    </footer>
  );
}
