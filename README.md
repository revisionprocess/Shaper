# Shaper

**Simple shapes. Endless possibilities.**

Shaper is a free, shape-based graphic design app that runs entirely in your browser. Build emblems,
logos and icons from a curated shape library, round every corner with one slider, pixelate, unite
and subtract shapes, and export real vector SVG, PNG, JPG or a `.shaper` project file.

- Free. No account, no subscription, no ads, no tracking.
- Private. Your artwork never leaves your device; the app makes no network requests while you use it.
- Works offline. Install it from the website, or run the single portable HTML file.
- No AI services. Every feature is plain geometry code.

## Use it

| Version | How |
|---|---|
| Web | Open **https://revisionprocess.github.io/blackops/** — nothing to install, no account. |
| Installable | In Chrome or Edge, open the site and choose **Install** in the address bar. It then works offline. |
| Offline file | Download `dist/shaper-offline.html` and double-click it. No internet needed. |

Projects are saved as `.shaper` files on your own computer (File → Save). Autosave keeps your last
session in the browser.

## Features

- 168-shape library in 8 categories (Basic, Geometry, Stars, Edges, Complex, Organic, Repeats, Extra)
- 20-layer system with groups (A, B, C …), thumbnails, drag to reorder, lock and hide
- Rounded Edges (0–100 %) for every shape — always the final step, so it also rounds pixelated
  outlines and the results of Unite, Subtract and Divide
- Pixelate (0–100 %) for shapes and groups
- Pathfinder: Unite, Subtract and Divide (Unite on a single shape "bakes" it so you can round again)
- Contextual tools that follow your selection: Pathfinder for shapes; Black & White, Image Trace and
  six-colour Posterize (palette colours only) for images; Convert to Shape, Arc and Chunky for text
- 20-colour palette, outlines, halftone dot and 45° halftone line fills
- Text in Serif, Sans and Cursive; images
- Align to selection or canvas, flip, Rotate tool (snaps to 22.5°), 32 × 32 guide grid
- Right-click menu, full undo/redo, keyboard shortcuts (press **?** in the app for the full list)
- Export: PNG (512–4096 px, transparent), JPG, SVG (true vectors), `.shaper`

## Keyboard shortcuts (new in v5)

Cmd on Mac, Ctrl on Windows/Linux.

| Keys | Action |
|---|---|
| Cmd D | Duplicate |
| R | Rotate tool (drag to rotate; R or Esc to leave) |
| Shift X | Swap Fill and Outline colours |
| 1 / 2 / 3 | Add triangle / square / circle |
| Cmd ↑ / ↓ | Scale up / down 5 % around the centre |
| Cmd ← / → | Opacity −5 / +5 points |

## Develop

Requirements: Python 3. That is all you need to build.

```
python3 build.py          # writes index.html (web) and dist/shaper-offline.html (portable)
```

Edit the source in `src/` (`app.js` for code, `shaper.css` for styles), then rebuild. See
[CLAUDE.md](CLAUDE.md) for the architecture, data model and rules, and [CHANGELOG.md](CHANGELOG.md).

Optional tools:
- Shape library: `node tools/convert-shapes.js shapes/svg shapes/library.json` then
  `python3 tools/add-geometry-supplements.py`
- Fonts: `pip install fonttools` then `python3 fonts/build_fonts.py`
- Tests: `pip install playwright pillow`, Chrome, `rsvg-convert`; `python3 build.py --test`, then
  run the scripts in `tests/`

## Host on GitHub Pages (free)

1. Push this folder to a GitHub repository.
2. Settings → Pages → Source: *Deploy from a branch* → `main`, folder `/ (root)`.
3. Your site appears at `https://<username>.github.io/<repo>/`.

There is no server, database or paid service to run.

## Limitations

- Cursive text uses your device's script font, so it can look different on other computers, is
  exported to SVG as live `<text>`, and can't use Convert to Shape, Arc or Chunky. Serif and Sans
  are bundled and support everything.
- Image tools work on your computer without uploading anything; on very large images Posterize
  takes about a second. Posterized images stay pictures (not vectors); Image Trace makes one colour.
- Unite, Subtract and Divide turn curves into fine straight segments (more points than the
  originals). Unite on a single shape keeps its curves.
- Rounding a shape again softens earlier rounding up to a safe maximum, after which more passes
  make no further change.
- Files from v4 that combine Pixelate and Rounded Edges look different in v5, because rounding now
  happens after pixelation.
- SVG files have been checked in Chrome and librsvg. They have not yet been tested in Adobe
  Illustrator or Inkscape.
- Opacity set on a group is applied to each object in it, so overlapping parts show through.
- Photos you import stay embedded images in SVG; Shaper does not trace them into vectors.

## Licence

Third-party components and their licences are listed in
[THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md). The shape artwork and Shaper logo belong to their author.
