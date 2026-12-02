# Changelog

## 6.0.0 — 2026-11-29

### Added
- **Contextual panel**: the Pathfinder section now follows the selection — PATHFINDER (Unite,
  Subtract, Divide), IMAGE or TYPE — with larger round buttons and the same footprint in every state.
- **Image tools**: Black & White (true grayscale, transparency kept), Image Trace (one-click
  black "stamp" vector with automatic threshold, specks removed, holes kept; becomes a normal
  shape), Posterize (up to six colours, all from Shaper's palette).
- **Type tools**: Convert to Shape (exact glyph outlines, compound shape with counters), Arc
  (−100…+100 %, letters follow the curve, text stays editable), Chunky (0…100 %, true outward
  thickening with round corners, works with Arc). Slider popovers update live.
- Project format version 4 (text `arc`, `chunky`). Older projects open unchanged.
- `tests/t_v6.py`.

### Changed
- Minimum zoom is now the comfortable whole-artboard view for your window (no more 5 % thumbnail);
  new documents and Fit to Screen use it, it follows window resizes, and zooming out glides the
  artboard back to the centre.

### Fixed
- Number fields committed twice on Enter (two undo steps for one change).
- A number field showed the typed value even when the app clamped it (e.g. zoom).
- The outline thickness field showed "Mixed" when only text or images were selected.

## 5.0.0 — 2026-11-29

### Added
- **Pathfinder Divide** (toolbar and right-click menu): overlapping shapes split into independent,
  editable pieces (two overlapping circles → three shapes), coloured by the front-most shape, holes
  kept, pieces selected together, one undo step, respects the 20-layer limit.
- **Bake**: Unite on a single shape turns its current look (rounding, pixelation) into new geometry
  with a fresh Rounded Edges control, for repeated rounding passes.
- **Rotate tool** (R, or the toolbar button): drag anywhere to rotate the selection around its centre.
- Shortcuts: Shift+X swap fill/outline, 1/2/3 add triangle/square/circle, Cmd/Ctrl+↑/↓ scale 5 %,
  Cmd/Ctrl+←/→ opacity ±5 points (per object, relative values kept).
- `tests/t_v5.py` and `tests/t_keys.py` acceptance suites.

### Changed
- **Rounded Edges is now the final geometry step**: it rounds the pixelated contour (pixelate,
  then round) and Unite/Subtract/Divide results, which start at 0 % rounding.
- Re-rounding custom shapes softens earlier fillets (progressively softer, up to a safe maximum).
- None, Halftone dots and Halftone lines are 2 × 1 tiles (twice a colour swatch, same height).
- Outline chip on the left, Fill on the right; outline thickness moved to a strip above the Layer
  and Color panels.
- Keyboard handling rebuilt as one shortcut table.

### Fixed
- **Cmd/Ctrl+D reliability.** Causes found and fixed:
  - Pressing Cmd+D while a number field (X, Y, W, H, %) still had focus was ignored and the browser
    opened "Bookmark this page". It now commits the field and duplicates.
  - On macOS the keyup of an arrow key is not delivered while Command is held, which left the
    arrow-nudge gesture open for the rest of the session: the next duplicate merged with the nudge
    into one undo step and later nudges could not be undone. Key gestures now always close.
  - Holding Cmd+D created a duplicate per key repeat; it now makes one per press.
  - Letter shortcuts now also work with non-QWERTY layouts and Option held.
- Arrow keys on a focused slider also nudged the selected object.
- Space-to-pan could get stuck on after switching windows.

## 4.0.0 — 2026-11-29 — Shaper

### Added
- Rebrand to **Shaper** with the official wordmark; Shaper naming in title, files and exports.
- **Pixelate** slider (0–100 %) for shapes and groups; groups share one pixel grid.
- **Pathfinder**: Unite and Subtract (toolbar and right-click menu). Results stay editable and roundable.
- Halftone **dots** and **45° lines** fill swatches.
- Unified **Export** dialog: PNG (512/1024/2048/4096, transparent), JPG, SVG, `.shaper`.
- Genuine-vector **SVG export**: groups as named `<g>`, rounded/pixelated/boolean geometry, holes,
  opacity, outlines, halftone patterns, Serif/Sans text as outlines, images embedded.
- Bundled fonts (Crimson Text Bold, Montserrat Bold) as glyph outlines with kerning; no font downloads.
- `.shaper` project format v3 with `app` and `settings`; strict validation; older Shapesmith files open.
- Installable web app (manifest + service worker) and portable offline HTML from one codebase.
- `CLAUDE.md`, `README.md`, `THIRD-PARTY-NOTICES.md`, Python build script.

### Changed
- Guide grid 64 × 64 → **32 × 32**.
- Type controls moved to their own full-width row below the Control Panel.

### Fixed
- Dragging a layer to the top slot sometimes did nothing: the whole panel is now one drop zone.
- Some grid lines (including the centre lines) disappeared at certain window sizes.

## 3.0.0 — Shapesmith
- Four-panel layout (Shape, Canvas, Layer, Color panels), Control Panel row.
- 165-shape custom library from the designer's SVGs (+3 Geometry supplements).
- Universal Rounded Edges engine for all vector shapes.
- Layer thumbnails, group letters, align to Selection/Canvas, rotation snapping to 22.5°.

## 2.0.0
- Right-click context menu; guide grid; alignment; images; text; group counting toward the 20-layer limit.
