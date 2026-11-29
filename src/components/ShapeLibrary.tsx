import { useState } from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';
import { CATEGORIES, SHAPES } from '../shapes/library';
import { useEditor, selectCount } from '../store/editor';
import { MAX_OBJECTS } from '../model/types';
import { ShapeIcon } from './Thumbs';

export function ShapeLibrary() {
  const addShape = useEditor((s) => s.addShape);
  const full = useEditor(selectCount) >= MAX_OBJECTS;
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});

  return (
    <aside className="panel left-panel" aria-label="Shape library">
      <div className="panel-title">
        Shapes <span className="muted">{SHAPES.length}</span>
      </div>
      {full && <div className="panel-note">Object limit reached ({MAX_OBJECTS}/{MAX_OBJECTS}). Delete an object to add more.</div>}
      <div className="panel-scroll">
        {CATEGORIES.map((cat) => {
          const shapes = SHAPES.filter((s) => s.category === cat.id);
          const isCollapsed = collapsed[cat.id];
          return (
            <section key={cat.id} className="lib-section">
              <button
                className="lib-header"
                aria-expanded={!isCollapsed}
                onClick={() => setCollapsed((c) => ({ ...c, [cat.id]: !c[cat.id] }))}
              >
                {isCollapsed ? <ChevronRight size={14} /> : <ChevronDown size={14} />}
                {cat.name}
                <span className="muted">{shapes.length}</span>
              </button>
              {!isCollapsed && (
                <div className="lib-grid">
                  {shapes.map((def) => (
                    <button
                      key={def.id}
                      className="lib-item"
                      data-tip={full ? `${def.name} — object limit reached` : def.name}
                      aria-label={`Add ${def.name}`}
                      aria-disabled={full}
                      onClick={() => addShape(def.id)}
                    >
                      <ShapeIcon def={def} size={34} />
                    </button>
                  ))}
                </div>
              )}
            </section>
          );
        })}
      </div>
    </aside>
  );
}
