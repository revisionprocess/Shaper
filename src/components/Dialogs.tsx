import { useEffect, useState } from 'react';
import { useEditor } from '../store/editor';
import { EXPORT_SIZES, exportBlob, renderToCanvas, type ExportFormat } from '../lib/export';
import { downloadBlob } from '../lib/fileio';
import { ALT, MOD, SHIFT } from '../lib/keys';
import { Modal, useDialogs } from './ui';

export function ExportDialog() {
  const setOpen = useDialogs((s) => s.setOpen);
  const doc = useEditor((s) => s.doc);
  const projectName = useEditor((s) => s.projectName);
  const [filename, setFilename] = useState(projectName || 'artwork');
  const [size, setSize] = useState(1024);
  const [format, setFormat] = useState<ExportFormat>('png');
  const [transparent, setTransparent] = useState(doc.background === null);
  const [preview, setPreview] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isTransparent = format === 'png' && transparent;

  useEffect(() => {
    let cancelled = false;
    renderToCanvas(doc, { size: 512, format, transparent })
      .then((c) => !cancelled && setPreview(c.toDataURL(format === 'png' ? 'image/png' : 'image/jpeg', 0.9)))
      .catch(() => !cancelled && setError('Preview could not be rendered.'));
    return () => {
      cancelled = true;
    };
  }, [doc, format, transparent]);

  const doExport = async () => {
    setBusy(true);
    setError(null);
    try {
      const blob = await exportBlob(doc, { size, format, transparent });
      const base = (filename.trim() || 'artwork').replace(/[\\/:*?"<>|]+/g, '-').replace(/\.(png|jpe?g)$/i, '');
      const ok = await downloadBlob(blob, `${base}.${format === 'png' ? 'png' : 'jpg'}`);
      if (!ok) {
        setError('The image was not saved.');
        return;
      }
      useEditor.getState().showToast(`Exported ${base}.${format} (${size} × ${size})`);
      setOpen(null);
    } catch {
      setError('Export failed. Try a smaller size.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      title="Export image"
      width={560}
      onClose={() => setOpen(null)}
      footer={
        <>
          <button className="btn" onClick={() => setOpen(null)}>
            Cancel
          </button>
          <button className="btn btn-primary" onClick={doExport} disabled={busy} data-autofocus>
            {busy ? 'Exporting…' : `Export ${format.toUpperCase()}`}
          </button>
        </>
      }
    >
      <div className="export-layout">
        <div className={`export-preview ${isTransparent ? 'checker' : ''}`}>{preview && <img src={preview} alt="Export preview" />}</div>
        <div className="export-form">
          <label className="form-label">
            File name
            <input className="text-input" value={filename} onChange={(e) => setFilename(e.target.value)} />
          </label>
          <div className="form-label">
            Format
            <div className="segmented" role="radiogroup" aria-label="Format">
              {(['png', 'jpg'] as const).map((f) => (
                <button key={f} role="radio" aria-checked={format === f} className={format === f ? 'is-active' : ''} onClick={() => setFormat(f)}>
                  {f.toUpperCase()}
                </button>
              ))}
            </div>
          </div>
          <div className="form-label">
            Size (pixels)
            <div className="segmented" role="radiogroup" aria-label="Size">
              {EXPORT_SIZES.map((s) => (
                <button key={s} role="radio" aria-checked={size === s} className={size === s ? 'is-active' : ''} onClick={() => setSize(s)}>
                  {s}
                </button>
              ))}
            </div>
          </div>
          <label className={`check-label ${format !== 'png' ? 'is-disabled' : ''}`}>
            <input type="checkbox" checked={isTransparent} disabled={format !== 'png'} onChange={(e) => setTransparent(e.target.checked)} />
            Transparent background
          </label>
          <p className="hint">
            {format === 'jpg'
              ? 'JPG has no transparency; a transparent artboard exports on white.'
              : isTransparent
                ? 'The background is left out; only your shapes are exported.'
                : 'The artboard background is included.'}{' '}
            Output is {size} × {size} px, rendered from the shapes at full resolution and clipped to the artboard.
          </p>
          {error && <p className="error-text">{error}</p>}
        </div>
      </div>
    </Modal>
  );
}

const SHORTCUTS: [string, string][] = [
  [`${MOD} Z`, 'Undo'],
  [`${MOD} ${SHIFT} Z`, 'Redo'],
  [`${MOD} D`, 'Duplicate'],
  [`${MOD} C / X / V`, 'Copy / Cut / Paste'],
  [`${MOD} G`, 'Group'],
  [`${MOD} ${SHIFT} G`, 'Ungroup'],
  [`${MOD} A`, 'Select all'],
  [`${MOD} S`, 'Save project'],
  [`${MOD} ${SHIFT} S`, 'Save project as'],
  [`${MOD} O`, 'Open project'],
  [`${MOD} E`, 'Export image'],
  ['Delete / Backspace', 'Delete selection'],
  ['Esc', 'Deselect'],
  ['Arrow keys', 'Nudge 1 unit'],
  [`${SHIFT} Arrow keys`, 'Nudge 10 units'],
  [`${MOD} ] / [`, 'Bring forward / Send backward'],
  [`${MOD} ${SHIFT} ] / [`, 'Bring to front / Send to back'],
  [`${SHIFT} H / ${SHIFT} V`, 'Flip horizontal / vertical'],
  [`${SHIFT} Click`, 'Add to / remove from selection'],
  [`${SHIFT} + drag handle`, 'Scale proportionally'],
  [`${SHIFT} + drag object`, 'Move along one axis'],
  [`${ALT} + rotate`, 'Free rotation (no 22.5° snap)'],
  [`${ALT} + drag object`, 'Duplicate while dragging'],
  ['Double-click object', 'Select inside group'],
  ['Space + drag', 'Pan workspace'],
  [`${MOD} + scroll`, 'Zoom at cursor'],
  [`${MOD} 0`, 'Fit artboard to screen'],
  [`${MOD} + / −`, 'Zoom in / out'],
  ['?', 'Show this list'],
];

export function ShortcutsDialog() {
  const setOpen = useDialogs((s) => s.setOpen);
  return (
    <Modal title="Keyboard shortcuts" width={520} onClose={() => setOpen(null)}>
      <dl className="shortcut-list">
        {SHORTCUTS.map(([k, d]) => (
          <div key={k + d} className="shortcut-row">
            <dt>
              <kbd>{k}</kbd>
            </dt>
            <dd>{d}</dd>
          </div>
        ))}
      </dl>
    </Modal>
  );
}

export function ToastHost() {
  const toast = useEditor((s) => s.toast);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if (!toast) return;
    setVisible(true);
    const t = window.setTimeout(() => setVisible(false), 3600);
    return () => window.clearTimeout(t);
  }, [toast]);
  if (!toast || !visible) return null;
  return (
    <div className="toast" role="status" aria-live="polite" key={toast.id}>
      {toast.message}
    </div>
  );
}
