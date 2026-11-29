/** Automatic local saving and recovery after a refresh. Nothing leaves the browser. */
import { useEditor } from '../store/editor';
import { parseProject, toProjectFile } from '../model/project';
import { readStorage, writeStorage } from './storage';

const KEY = 'shapesmith.autosave.v1';

export function restoreAutosave(): boolean {
  const raw = readStorage(KEY);
  if (!raw) return false;
  try {
    const { project, dirty } = JSON.parse(raw);
    const r = parseProject(JSON.stringify(project));
    if (!r.ok) return false;
    useEditor.getState().loadProject(r.doc, r.name);
    if (dirty) useEditor.setState({ dirty: true });
    return true;
  } catch {
    return false;
  }
}

export function startAutosave() {
  let timer: number | undefined;
  let last = '';
  const save = () => {
    const s = useEditor.getState();
    const payload = JSON.stringify({ project: toProjectFile(s.doc, s.projectName), dirty: s.dirty, savedAt: Date.now() });
    if (payload !== last) {
      last = payload;
      writeStorage(KEY, payload);
    }
  };
  useEditor.subscribe((s, prev) => {
    if (s.doc === prev.doc && s.projectName === prev.projectName && s.dirty === prev.dirty) return;
    window.clearTimeout(timer);
    timer = window.setTimeout(save, 300);
  });
  window.addEventListener('beforeunload', save);
  window.addEventListener('pagehide', save);
}
