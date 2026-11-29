import { useEffect } from 'react';
import { useEditor } from '../store/editor';
import { isEffectivelyLocked } from '../model/tree';
import { translateNodes } from '../model/transform';
import { isTypingTarget } from './keys';
import { saveProject } from './fileio';
import { openProjectFlow } from '../components/Bars';
import { useDialogs } from '../components/ui';

const ARROWS: Record<string, [number, number]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
};

/** Global keyboard shortcuts. Ignored while typing in a field or when a dialog is open. */
export function useShortcuts() {
  useEffect(() => {
    let nudging = false;
    const onKey = (e: KeyboardEvent) => {
      const dialogs = useDialogs.getState();
      if (dialogs.open || dialogs.confirm) return;
      if (isTypingTarget(e.target)) return;
      const st = useEditor.getState();
      const mod = e.metaKey || e.ctrlKey;
      const k = e.key.toLowerCase();
      const run = (fn: () => void) => {
        e.preventDefault();
        fn();
      };

      if (mod) {
        if (k === 'z') return run(e.shiftKey ? st.redo : st.undo);
        if (k === 'y') return run(st.redo);
        if (k === 'd') return run(() => st.duplicateSelection());
        if (k === 'c') return run(st.copySelection);
        if (k === 'x') return run(st.cutSelection);
        if (k === 'v') return run(st.paste);
        if (k === 'g') return run(e.shiftKey ? st.ungroupSelection : st.groupSelection);
        if (k === 'a') return run(st.selectAll);
        if (k === 's') return run(() => void saveProject(e.shiftKey));
        if (k === 'o') return run(() => void openProjectFlow());
        if (k === 'e') return run(() => dialogs.setOpen('export'));
        if (k === '0') return run(st.fitToScreen);
        if (k === '=' || k === '+') return run(() => st.zoomBy(1.25));
        if (k === '-') return run(() => st.zoomBy(1 / 1.25));
        if (e.code === 'BracketRight') return run(() => st.reorderSelection(e.shiftKey ? 'front' : 'forward'));
        if (e.code === 'BracketLeft') return run(() => st.reorderSelection(e.shiftKey ? 'back' : 'backward'));
        return;
      }
      if (e.altKey) return;

      if (e.key === 'Delete' || e.key === 'Backspace') return run(st.deleteSelection);
      if (e.key === 'Escape') return run(st.clearSelection);
      if (e.key === '?') return run(() => dialogs.setOpen('shortcuts'));
      if (e.shiftKey && k === 'h') return run(() => st.flipSelection('x'));
      if (e.shiftKey && k === 'v') return run(() => st.flipSelection('y'));
      const arrow = ARROWS[e.key];
      if (arrow) {
        const ids = st.selection.filter((id) => !isEffectivelyLocked(st.doc.layers, id));
        if (!ids.length) return;
        e.preventDefault();
        const step = e.shiftKey ? 10 : 1;
        // Holding an arrow key = one history step.
        if (!nudging) {
          st.beginGesture();
          nudging = true;
        }
        const cur = useEditor.getState();
        cur.updateGesture({ ...cur.doc, layers: translateNodes(cur.doc.layers, ids, arrow[0] * step, arrow[1] * step) });
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (nudging && ARROWS[e.key]) {
        nudging = false;
        useEditor.getState().endGesture();
      }
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);
}
