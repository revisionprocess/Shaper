import { Canvas } from './components/Canvas';
import { ShapeLibrary } from './components/ShapeLibrary';
import { PropertiesPanel } from './components/PropertiesPanel';
import { LayersPanel } from './components/LayersPanel';
import { BottomBar, TopBar } from './components/Bars';
import { ExportDialog, ShortcutsDialog, ToastHost } from './components/Dialogs';
import { ConfirmHost, TooltipLayer, useDialogs } from './components/ui';
import { useShortcuts } from './lib/useShortcuts';

export function App() {
  useShortcuts();
  const open = useDialogs((s) => s.open);
  return (
    <div className="app">
      <TopBar />
      <ShapeLibrary />
      <main className="workspace" aria-label="Artboard">
        <Canvas />
      </main>
      <aside className="panel right-panel" aria-label="Properties and layers">
        <div className="props-scroll">
          <PropertiesPanel />
        </div>
        <LayersPanel />
      </aside>
      <BottomBar />
      {open === 'export' && <ExportDialog />}
      {open === 'shortcuts' && <ShortcutsDialog />}
      <ConfirmHost />
      <ToastHost />
      <TooltipLayer />
    </div>
  );
}
