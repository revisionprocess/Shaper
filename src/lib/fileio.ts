/** Saving/opening project files and downloading exports, all done locally in the browser. */
import { toProjectFile, parseProject, type ParseResult } from '../model/project';
import { useEditor } from '../store/editor';

export const PROJECT_EXT = '.shapesmith.json';

// File System Access API (Chrome/Edge) lets "Save" overwrite the same file.
// Other browsers (and sandboxed previews) fall back to a download.
type FileHandle = { name: string; createWritable: () => Promise<{ write: (d: Blob) => Promise<void>; close: () => Promise<void> }> };
let currentHandle: FileHandle | null = null;

export function resetFileHandle() {
  currentHandle = null;
}

function safeName(name: string) {
  return (name.trim() || 'Untitled').replace(/[\\/:*?"<>|]+/g, '-');
}

type ClaudeHost = { use: (name: string) => Promise<{ save: (r: { filename: string; data: Blob }) => Promise<unknown> } | null> };

/**
 * Save a file to the user's computer. Returns false if the user declined or saving is unavailable.
 * When running inside the claude.ai preview frame (where plain downloads are blocked) this uses
 * the host's save prompt; everywhere else it is an ordinary browser download.
 */
export async function downloadBlob(blob: Blob, filename: string): Promise<boolean> {
  const host = (window as unknown as { claude?: ClaudeHost }).claude;
  if (host?.use) {
    try {
      const dl = await host.use('downloads');
      if (dl) {
        await dl.save({ filename, data: blob });
        return true;
      }
    } catch {
      return false;
    }
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
  return true;
}

export async function saveProject(saveAs: boolean): Promise<boolean> {
  const s = useEditor.getState();
  const blob = new Blob([JSON.stringify(toProjectFile(s.doc, s.projectName), null, 2)], { type: 'application/json' });
  const w = window as unknown as { showSaveFilePicker?: (o: unknown) => Promise<FileHandle> };
  try {
    if (!currentHandle || saveAs) {
      if (!w.showSaveFilePicker) throw new Error('unsupported');
      currentHandle = await w.showSaveFilePicker({
        suggestedName: safeName(s.projectName) + PROJECT_EXT,
        types: [{ description: 'Shapesmith project', accept: { 'application/json': ['.json'] } }],
      });
      const fileName = currentHandle.name.replace(/\.shapesmith\.json$|\.json$/i, '');
      if (fileName) s.setProjectName(fileName);
    }
    const wr = await currentHandle.createWritable();
    await wr.write(blob);
    await wr.close();
    useEditor.getState().markSaved();
    useEditor.getState().showToast(`Saved “${currentHandle.name}”`);
    return true;
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') return false; // user cancelled
    currentHandle = null;
    const ok = await downloadBlob(blob, safeName(s.projectName) + PROJECT_EXT);
    if (!ok) {
      useEditor.getState().showToast('Project was not saved.');
      return false;
    }
    useEditor.getState().markSaved();
    useEditor.getState().showToast('Project downloaded');
    return true;
  }
}

export function pickProjectFile(): Promise<ParseResult | null> {
  return new Promise((resolve) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json,application/json';
    input.onchange = async () => {
      const file = input.files?.[0];
      if (!file) return resolve(null);
      if (file.size > 5_000_000) return resolve({ ok: false, error: 'That file is too large to be a Shapesmith project.' });
      const r = parseProject(await file.text());
      if (r.ok && (!r.name || r.name === 'Untitled')) r.name = file.name.replace(/\.shapesmith\.json$|\.json$/i, '');
      resolve(r);
    };
    input.click();
  });
}
