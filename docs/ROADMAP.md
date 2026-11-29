# Development Roadmap & Acceptance Criteria

Status key: ✅ implemented and tested · 🔍 implemented, awaiting creative-director review · ⏳ not started

Phases 1–6 were built together in the first pass because their foundations are shared
(one document model drives everything). Each item is tested; items stay 🔍 until approved.

## Phase 1: Foundation 🔍
- ✅ Architecture chosen and documented (SPEC.md)
- ✅ Dev environment, dependencies, Git
- ✅ Interface layout: top bar, shape library, artboard, properties, layers, bottom bar
- ✅ Square artboard with fixed 1000-unit coordinates
- ✅ 62-shape library in 4 categories
- ✅ Click a shape to place it centred at a default size (longest side 300 units)
**Acceptance:** every library shape places, renders identically on canvas/thumbnail/export, and can be selected.

## Phase 2: Transformations 🔍
- ✅ Move, resize (free / Shift-proportional), rotate with 22.5° snapping (Alt = free)
- ✅ Flip H/V, duplicate, copy/paste, delete, multi-select (Shift-click, marquee)
- ✅ Numeric X, Y, W, H, rotation; arrow / Shift+arrow nudging
**Acceptance:** rotation lands on 22.5° multiples unless Alt is held; Shift-resize keeps proportions; numeric edits are exact.

## Phase 3: Layers 🔍
- ✅ Layer panel with thumbnail, name, visibility, lock, selection, drag handle
- ✅ Rename (double-click), drag reorder (including into/out of groups), forward/backward/front/back
- ✅ Group/ungroup as collapsible folders; nested groups
- ✅ 20-object limit with counter, disabled actions and explanations
**Acceptance:** no action (add, duplicate, paste, Alt-drag, open file) can exceed 20 objects.

## Phase 4: Appearance 🔍
- ✅ 20-colour palette (centralised), fill on/off + colour, outline on/off + colour + weight
- ✅ Opacity slider + number, rounded corners for straight-edged shapes
- ✅ Background colour / transparent with checkerboard
- ✅ Changes apply to all selected objects (including inside groups)

## Phase 5: Precision 🔍
- ✅ Align left/centre/right/top/middle/bottom (to artboard for one item, to selection for several)
- ✅ Distribute horizontally/vertically (3+ items)
- ✅ Smart snapping with temporary guides; snapping toggle
- ✅ Optional grid and centre guides
- ✅ Keyboard shortcuts + reference dialog (`?`)
- ✅ Undo/redo (100 states, gestures = one step)
- ⏳ Snapping while resizing (proposed)

## Phase 6: Saving & Exporting 🔍
- ✅ New / Open / Save / Save As, versioned validated JSON
- ✅ Autosave + recovery after refresh
- ✅ PNG / transparent PNG / JPG at 512–4096 px, preview, filename

## Phase 7: Refinement ⏳
- Cross-browser testing (Firefox, Safari); currently verified in Chromium
- Performance profiling at 20 complex objects
- Interface refinement from creative-director feedback
- Deployment (GitHub Pages or similar)

## Future (not to be built until requested)
Custom shape libraries, SVG imports, text, cutouts/masking, symmetry & mirror tools,
additional palettes, gradients, textures, templates, galleries, mobile/tablet, other artboard formats.
