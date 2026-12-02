# CLAUDE.md — Shaper

Read this file, `README.md` and `CHANGELOG.md` before changing anything. Keep all three in step with
the code; update them in the same change that alters behaviour.

## Purpose and philosophy

**Shaper — Simple shapes. Endless possibilities.**

Shaper is a free, lightweight, shape-based graphic design app inspired by the original Call of Duty
emblem editor, with enough precision to produce professional assets. It competes on simplicity, not
on matching Illustrator feature for feature. Its identity: a curated custom shape library, universal
Rounded Edges, a 20-layer compositional system, intuitive grouping, minimal typography, a fixed
colour palette, professional vector export, local project ownership, and free independent operation.
Every new feature must reinforce that identity; reject features that add complexity without it.

## Permanent architectural requirements (non-negotiable)

- Runs entirely in the browser on the user's device. Static files only.
- Free to use. No accounts, subscriptions, paid APIs, cloud storage, analytics or tracking.
- **No AI at runtime.** AI may help develop Shaper; Shaper never calls an AI service. Normal use
  consumes zero AI tokens and must keep working if the developer's Claude subscription ends.
- No server-side processing of artwork. No runtime network requests: shapes, fonts, icons and all
  code are bundled. (`tests/t_v4.py` asserts zero network requests during use.)
- Every feature is conventional code and maths (geometry, canvas, SVG).
- Must deploy on free static hosting (GitHub Pages) and run as a single offline HTML file.
- New dependencies need a clear reason, a permissive licence, a small size, and an entry in
  `THIRD-PARTY-NOTICES.md`. Prefer writing a small algorithm over adding a library.

## Code map

| Path | What it is |
|---|---|
| `src/head.html` | HTML head + vendor bundle (React 19, React DOM, scheduler). Do not edit by hand. |
| `src/app.js` | All application code (store, canvas, panels, geometry, export). Readable, edit here. |
| `src/tail.html` | Base stylesheet + closing tags. |
| `src/shaper.css` | Shaper's layout/theme overrides (appended into the stylesheet by the build). |
| `shapes/svg/` | The authoritative shape library: the designer's original SVG files. |
| `shapes/library.json` | Generated, normalised vector geometry for the library (do not hand-edit). |
| `tools/convert-shapes.js` | Node script: `shapes/svg` → `shapes/library.json` (parse, sanitise, outline strokes, normalise). |
| `fonts/*.json`, `fonts/build_fonts.py` | Bundled glyph outlines + kerning (OFL fonts), generated with fontTools. |
| `build.py` | Assembles `index.html` (web/PWA) and `dist/shaper-offline.html` (portable). Python only. |
| `sw.js`, `manifest.webmanifest`, `icons/` | Installable / offline web app. |
| `tests/` | Playwright acceptance suites (development only). |

Identifiers inside `app.js` that are short (`F`, `Ff`, `da`, `Kn` …) come from the original
minified build; everything added since is prefixed `ss`/`Ss`. Key ones:

- `F` — the document store (Zustand-style). `F.getState().commit(doc, selection)` is the only way to
  make an undoable change; `updateShapes(ids, fn, live)` and `setNodesProp(ids, fn, live)` wrap it
  (`live=true` during slider drags = one undo step at the end via `endGesture`).
- `Ff(node, layers)` — the rendered outline of a shape: original geometry → Pixelate → Rounded Edges
  (rounding is always the final operation).
- `ssShortcuts` / `r5()` — the single keyboard-shortcut table and listener (see Keyboard).
- `W_(doc, opts)` — SVG serialiser used by SVG export and (rasterised) PNG/JPG export.
- `iv(doc, name)` / `uv(text)` — write / validate-and-read `.shaper` project files.

## Data model

- Document: `{ background, layers }`; `layers` is ordered back → front.
- Node types: `shape` (`shapeId` from the library, or `"custom"` with inline `geometry`), `text`,
  `image`, `group` (`children`, `tag` letter). Every node has `x, y` (centre), `width, height`,
  `rotation`, `flipX/flipY`, `opacity`, `visible`, `locked`.
- Shape extras: `fill {enabled, color, pattern?: "dots"|"lines"}`, `stroke {enabled, color, width}`,
  `rounding` 0–1, `pixelate` 0–1. Groups may have `pixelate`.
- Colours are palette keys (`f1` list), never free hex values.
- Original geometry is never modified. Rounding and pixelation are derived on render and cached.

## Interface organisation (approved — do not redesign)

- **Top:** brand + file/undo/export bar; **Control Panel** row (Transform incl. Rotate tool, Align
  with Selection/Canvas reference, Opacity, Rounded Edges, Pixelate, and the **contextual panel**);
  **Type** on its own full-width row (text, font, size, All Caps).
- **Left — Shape Panel:** Add Type, Add Image, collapsible categories. Adds objects only.
- **Centre — Canvas:** 1000 × 1000 artboard, 32 × 32 guide grid (toggle top-right; never exported,
  never selectable, drawn above artwork, no snapping).
- **Right — Layer Panel:** 20 slots, thumbnails only (no names), front at top, group letters, drag
  to reorder (whole panel is one drop zone), visibility/lock, group/ungroup/duplicate/delete.
- **Outline strip:** outline thickness (slider + value) spans the top of the Layer and Color panels.
- **Far right — Color Panel:** target chips (Outline on the left, Fill on the right), 20 palette
  colours (1 × 1), then None, Halftone dots and 45° Halftone lines as 2 × 1 tiles (two swatches +
  the gap wide, same height). With nothing selected it sets the canvas background.
- Must fit without scrolling at 1280 × 800, 1440 × 900 and 1920 × 1080.

## Shape library

- Categories (folder → name): 01 Main → Basic (3), 02 Basic → Geometry (11 + 3 supplements: Right
  Triangle, Diamond, Tall Diamond), 03 Stars, 04 Edges, 05 Complex, 06 Organic, 07 Repeats, 08 Extra.
  Files sort numerically. 165 supplied shapes + 3 supplements = 168.
- Never redesign the supplied artwork. To change the library: edit `shapes/svg`, run
  `node tools/convert-shapes.js shapes/svg shapes/library.json`, then re-add the Geometry supplements
  (see the converter header) and rebuild.
- The converter sanitises (drops scripts/foreignObject/comments, ignores metadata files), converts
  `<rect>/<circle>/<ellipse>/<polygon>/<polyline>/<line>/<path>` (all commands incl. arcs) into
  line/cubic segments, outlines stroked artwork into filled geometry, normalises orientation so
  separate parts union under the nonzero rule (even-odd sources converted), and normalises to a unit box.
- Legacy built-in shapes stay registered (hidden) so older projects still open.

## Layers and grouping

- Maximum **20 top-level layers**; a group counts as one regardless of contents. Internal cap of 200
  objects in total for performance.
- Ungrouping or dragging out of a group that would exceed 20 is blocked with an explanation.
- Groups get letters A, B, C … (then AA …): first free letter, kept while the group exists, stored
  in the file. Duplicates/pastes get a new letter.

## Rounded Edges (defining feature)

- One 0–100 % slider; live; applies to every vector shape (library, legacy, Unite/Subtract results).
  Never to text or images. For groups it rounds the shapes inside, not the group box.
- 0 % returns the exact original path (byte-identical). Always computed from the original geometry.
- **Rounding is the final operation.** Pipeline: original → Pixelate → Rounded Edges, so rounding
  works on the visible pixel contour (rectilinear outlines skip micro-fillet collapse and may round a
  one-cell step almost fully). Unite / Subtract / Divide bake the visible outline into new `custom`
  geometry with rounding reset to 0; Unite on a single shape "bakes" it (curves kept exactly), which
  is how repeated rounding passes work. Custom geometry uses a longer micro-fillet reach (25 % instead
  of 6 % of the size) so earlier fillets are collapsed and re-rounded larger (progressively softer,
  up to the safe maximum).
- Engine (`ssRoundedD`): detects corners (tangent breaks > 6°, tiny built-in fillets collapsed to
  virtual corners, tight-curvature tips split out), splits contours into smooth edge chains, limits
  each corner to the nearly-straight run of its edges (≤ half an edge, scaled down for sharp spikes,
  72 % of the safe maximum at 100 %), and inserts circular-arc cubic fillets. Convex and concave,
  holes, compound and disconnected paths supported. Smooth shapes stay unchanged.
- Rounded geometry is what is drawn, hit-tested, aligned, exported (PNG/SVG) and booleaned.

## Pixelate

- 0–100 % slider on shapes and groups. 0 = off; otherwise 64 → 4 cells across the object.
- Grid is axis-aligned to the canvas; a pixelated group shares one grid for all its shapes.
- Implemented by rasterising the outline to a coverage mask (≥ 50 % = filled) and tracing it back
  into rectilinear vector loops (`ssTraceMask`), with a separate mask for outlines. Non-destructive.

## Pathfinder (Unite / Subtract / Divide)

- Unite: union of selected shapes; style of the front-most. With one shape: bake (see above).
  Subtract: back-most minus all others; style of the back-most. Results are `custom` shapes
  (editable, roundable). Text/images not allowed.
- Divide: every region of the arrangement becomes its own top-level `custom` shape, styled like the
  front-most shape covering it; disconnected parts are separate pieces, holes kept, slivers
  (< 0.5 sq units) dropped. Pieces replace the selection at the front-most selected position, are
  selected together (not grouped), one undo step. Refused with a message if the result would exceed
  20 layers or 200 objects.
- Engine: `ssArrangement` (curves flattened at 0.35 units, all intersections and collinear overlaps,
  unique edges) → `ssBoolean` classifies edges by inside/outside of the result, `ssDivide` by the set
  of shapes covering each side → `ssLinkLoops` links directed edges into loops. Curves come back as
  fine polylines (see Limitations).

## Contextual panel (v6) — `SsContextTools`

- Far right of the Control Panel. Three 30 px round buttons (17 px icons), fixed width so the layout
  never shifts. Heading and tools follow the first selected object:
  - **Pathfinder** (shapes, and nothing selected = disabled): Unite, Subtract, Divide.
  - **Image**: Black & White, Image Trace, Posterize (`ssImageOp`, applies to every selected image,
    one undo step, async with a "processing" toast).
  - **Type**: Convert to Shape (`ssTextToShape`), Arc and Chunky (fixed-position slider popover
    `SsCtxPopover`; live drags = one undo step).
- Mixed kinds: the panel of the first object, all buttons disabled with an explanation.
- Black & White: Rec. 709 luminance, alpha untouched, JPEG stays JPEG, PNG/WebP become PNG.
- Image Trace (`ssTraceImage`): ≤ 700 px working copy over white → 3×3 blur → Otsu threshold →
  drop dark specks / fill pinholes smaller than 0.025 % of the image → blurred mask contoured with
  marching squares (`ssMarchingLoops`) → Douglas-Peucker (`ssSimplifyClosed`) → `custom` shape, solid
  black, same position/rotation/flip (`ssCustomFromLocal`).
- Posterize (`ssPosterizeImage`): ≤ 1400 px, k-means (k = 6) in CIE Lab, clusters mapped to the
  palette `f1` (largest first, a free colour when within 12 ΔE of the nearest, else shared), 3×3
  majority filter ×2, PNG with the original alpha. Output colours are always palette colours.
- Text Arc (`arc`, −1…1; 100 % = half circle) and Chunky (`chunky`, 0…1; 100 % = +0.065 em per side
  plus matching tracking) are live text properties applied inside `ssTextOutline`. Arc places each
  glyph rigidly on a circle by baseline arc length (curves stay exact). Chunky rasterises, takes an
  exact distance transform (`ssEDT`) and contours at the offset (round, no spikes; a lighter "draft"
  resolution while a slider is dragged). `ssRetext` keeps the centre and any stretch.
- Cursive has no bundled outlines, so the Type tools are disabled for it (never substituted).

## Zoom (v6)

- Minimum zoom = `ssFitZoom(view)`: artboard at 86 % of the shorter workspace side (~58–64 % at a
  1440 × 900 window). New documents, Fit to Screen and window resizes at the minimum use it; it is
  recomputed on resize. Zooming out eases the artboard back to the centre over the last 50 % above
  the minimum (`ssEaseToCenter`), so it lands centred without a jump. View only: never changes the
  document or export size.

## Keyboard

- One table (`ssShortcuts`) and one window listener. Cmd on macOS, Ctrl elsewhere. Letters fall
  back to the physical key (`e.code`) when a layout or Option produces another character.
- Never fires while typing in text/number fields, selects or IME composition; focused sliders keep
  their own arrow keys. The browser default is prevented only for keys Shaper handles.
- Discrete commands ignore key auto-repeat (holding Cmd+D makes one duplicate).
- Continuous keys (arrows nudge, Cmd+↑/↓ scale ×1.05 / ÷1.05 around the selection centre,
  Cmd+←/→ opacity ±5 points per object) share one "hold" gesture = one undo step. It ends on key or
  modifier release, window blur, any other shortcut, or 700 ms idle (macOS drops keyup while Cmd is
  held). Before v5 a lost keyup left the nudge gesture open and later commands merged into it.
- Cmd/Ctrl+D inside a number field commits the field and duplicates (otherwise the browser's
  bookmark dialog opens); all other shortcuts stay off while a field has focus.
- R toggles the Rotate tool (drag anywhere: rotates the selection around its centre, 22.5° snaps,
  Alt/Option free); Esc or R leaves it. Shift+X swaps fill/outline colour (and on/off), keeping
  width and halftone. 1/2/3 add the Basic triangle/square/circle (same as clicking the tile).
  Step sizes: `ssScaleStep`, `ssOpacityStep`.

## Export requirements

- Formats: **PNG** (transparent option, 512/1024/2048/4096), **JPG** (background filled), **SVG**
  (genuine vectors), **.shaper** (native project). All produced locally.
- SVG: 1000 × 1000 viewBox, groups as `<g id="group-A">`, shapes as `<path>` with rounded/pixelated/
  boolean geometry, fill rules kept (holes), opacity, outline colour/width, halftones as `<pattern>`,
  Serif/Sans text as outlines, Cursive text as `<text>`, images embedded as data URLs, artboard clip.
- Never export the grid, selection outlines, handles, thumbnails or other UI.

## .shaper project format

JSON: `{ format: "shaper-project", version, app: "Shaper", name, artboard: {size, background},
settings: {grid}, layers }`. Version 1 = shapes/groups, 2 = + images/text, 3 = + custom geometry,
pixelate, halftone fills, 4 = + text `arc` / `chunky`. Older `shapesmith-project` files still open. Files are validated with a
strict schema before loading (unknown shapes, malformed geometry, external image URLs, > 20 layers,
> 200 objects, > 60 MB are rejected). Images are embedded, so files are self-contained.

## Coding conventions

- Edit `src/app.js` / `src/shaper.css`; never edit `index.html` directly — run `python3 build.py`.
- New identifiers use the `ss`/`Ss` prefix to avoid collisions with minified names (a collision with
  an icon component once caused an infinite render loop).
- All document changes go through `commit` (undo/redo). Sliders use `live` gestures.
- Keep geometry pure and cached (`uc`, `ssPixCache`, `ssOutlineCache`).
- No external URLs at runtime. No `fetch` to other origins. No new global CSS that affects panels.

## Testing requirements

Development only: Python 3, Playwright for Python, Chrome/Chromium, Pillow, `rsvg-convert` (librsvg).

```
python3 build.py && python3 build.py --test     # then: cd tests
python3 t_v6.py        # contextual panel, image tools, type tools, zoom, persistence, export
python3 t_v5.py        # rounding as final op, Divide, bake, 20-layer limit, colour/outline layout
python3 t_keys.py      # every keyboard shortcut, focus/typing guards, Cmd+D reliability
python3 t_pwa.py       # installable + offline (needs `python3 -m http.server 8765` in the repo root)
python3 t_v4.py        # Shaper features, export dialog, .shaper round trip, zero network
python3 t_v3.py        # layout at 3 sizes, library, Rounded Edges on all shapes, grid, align, layers, colours, type
python3 t_export.py    # SVG vs live canvas, librsvg cross-check, PNG sizes, JPG, project validation
python3 test_ctx.py    # right-click menu (uses tests/test.html with test hooks)
```

Test real behaviour (pixels, files, DOM), not just that it builds. Run from `tests/` (images in `tests/assets`). The `file:///…`
URLs in the tests point at the author's checkout; adjust them to yours.

## Deployment

1. `python3 build.py` → commit `index.html`, `sw.js`, `manifest.webmanifest`, `icons/`.
2. GitHub → Settings → Pages → deploy from branch, root folder.
3. Visitors use it immediately; Chrome/Edge offer "Install"; it then works offline.
4. Portable copy: give people `dist/shaper-offline.html` (double-click, no internet needed).

## Known limitations (keep current)

- Cursive text uses the device's script font: looks different per OS, exports as `<text>`, and
  cannot use Convert to Shape, Arc or Chunky. Bundle an OFL script font via `fonts/build_fonts.py`.
- Image tools run on the main thread (largest 2048 px image: Posterize ≈ 0.7 s, others ≈ 0.15 s in
  Chrome on the test machine). Posterized images stay raster (PNG). Image Trace is one-colour only.
- Chunky outlines and traced images are fine polylines (no curve fitting).
- Unite/Subtract/Divide return curves as fine polylines (more anchor points than the originals).
  Bake (Unite on one shape) keeps curves exactly.
- Re-rounding softens earlier fillets only while they are short relative to the shape (≤ 25 % of
  its size); beyond that further passes leave it unchanged (safe maximum).
- Projects made in v4 that use Pixelate and Rounded Edges together look different in v5 (rounding
  now happens after pixelation).
- SVG verified in Chrome and librsvg only; not yet opened in Illustrator or Inkscape.
- "Vectorize" (raster tracing) not implemented: no meaningful benefit because all artwork already
  exports as true vectors; imported photos stay embedded images.
- Opacity on a group is applied to each object inside it.
