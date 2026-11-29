# Product Specification (living document)

Owner: product owner / creative director. This file records decisions as built; the original
master prompt is the source brief.

## Identity
Creativity through constraints. Fixed 1:1 artboard, ≤ 20 objects, curated palette, premade
shapes only, no freehand/pen/Bézier editing, raster export only.

## Technical architecture
| Concern | Choice | Why |
|---|---|---|
| UI | React 19 + TypeScript | Reliable, typed, modular components |
| Build | Vite | Fast; outputs a static site or a single offline HTML file |
| State | Zustand | Small, predictable store; keeps state separate from the UI |
| Rendering | SVG (custom) | Vector-exact on screen; the same drawing code feeds export |
| Validation | Zod | Checks opened project files before loading |
| Icons | lucide-react | Consistent open-source icon set |
| Tests | Vitest + Playwright | Logic tests plus real-browser checks |

**Fabric.js was considered and not used.** Fabric keeps its own copy of every object, which
must be kept in sync with the app's document for undo, layers, groups, the object limit and
saving. Nested groups, 22.5° rotation snapping with modifiers, and snapping to other objects
would all need workarounds. Here, a single document is the source of truth and everything
(canvas, layer thumbnails, project files, export) is derived from it.

## Coordinate system
- Internal artboard: 1000 × 1000 units, independent of screen and export size.
- Object X/Y fields are the object's **centre**.
- Objects may extend beyond the artboard. Outside areas are dimmed in the editor and clipped on export.

## Objects
- A shape stores: shape id, centre, width, height, rotation, flip H/V, fill, outline, opacity,
  corner radius, visibility, lock, name.
- Geometry is regenerated at the object's real size, so outlines and rounded corners never distort when stretched.
- Rounded corners are available on all straight-edged shapes (34 of 62).
- Outlines are centred on the shape edge with round joins.

## Groups
- Groups are folders. They have no transform of their own; transforming a group transforms its children.
- Groups can be nested. Empty groups are removed automatically.
- Clicking an object on the artboard selects its top-level group; double-click selects one level deeper.
- Groups never count toward the 20-object limit; only shapes do, so grouping cannot bypass it.
- Non-proportional scaling of a group that contains rotated shapes keeps each shape's rotation and adjusts
  its width/height (no skewing), the same behaviour as Figma/Illustrator groups.

## Interaction rules
- Rotation snaps to 22.5°. Hold Alt/Option for free rotation. Single shapes snap to absolute angles; multi-selections snap the rotation delta.
- Resize is free by default; hold Shift for proportional.
- Move snapping: artboard edges and centre, other objects' edges and centres; pink guides appear while snapping.
- Shift while moving constrains to one axis. Alt/Option-drag duplicates.
- Locked layers cannot be selected or changed on the artboard or in the layer panel (lock, visibility and rename still work).
- New shapes use the most recently chosen fill/outline colours.

## Colour
20 colours in `src/model/palette.ts`; objects store colour keys, so palette edits update existing artwork.
Same palette for fill, outline and background. Background can also be transparent.

## History
Snapshot history, 100 states (requirement: ≥ 50). Drags, slider movements and held arrow keys
each register as one step. Undo/redo also restores the selection.

## Files
- Project format: JSON, `format: "shapesmith-project"`, `version: 1`, file extension `.shapesmith.json`.
- Validated on open (structure, known shapes and colours, unique ids, ≤ 20 objects).
- Save: Chrome/Edge save to a chosen file and overwrite it on later saves; other browsers download a copy.
- Autosave to this browser's local storage after every change; restored on reload.

## Export
PNG, transparent PNG, JPG at 512, 1024 (default), 2048 or 4096 px. Rendered from vector data at the
target size, clipped to the artboard, without any interface elements. JPG of a transparent
artboard is exported on white.

## Known limitations / open decisions
- `Cmd/Ctrl+N` is reserved by browsers, so New is available from the toolbar only.
- Snapping applies while moving, not while resizing (candidate for Phase 5 refinement).
- The app name "Shapesmith" is a working title.
- Desktop-first; the minimum supported window width is 960 px.
