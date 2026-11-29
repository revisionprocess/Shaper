# Shapesmith

A browser-based graphic design tool for building artwork from premade shapes, inspired by
emblem editors. Creativity through constraints: a fixed square artboard, a 62-shape library,
a curated 20-colour palette, and a maximum of 20 objects.

It runs entirely in your browser. No account, no server, no AI, no paid services. Your
artwork never leaves your computer.

## Using it without any setup

`npm run build:single` produces **`dist-single/index.html`**, one self-contained file.
Double-click it to open Shapesmith in Chrome, Edge, Firefox or Safari, even offline.
Copy that file anywhere; it is the whole application.

## Developing

Requirements: [Node.js](https://nodejs.org) 20 or newer (includes `npm`).

```bash
npm install        # once, downloads the libraries
npm run dev        # live development server at http://localhost:5173
npm test           # automated tests
npm run build      # static website in dist/ (upload to any static host)
npm run build:single   # single-file app in dist-single/index.html
```

## Hosting as a website (free)

Upload the contents of `dist/` to any static host: GitHub Pages, Netlify, Cloudflare Pages
or your own server. No backend is needed.

## Project structure

```
src/
  model/        the document: types, palette, layer tree, transforms, project files, rendering
  shapes/       geometry engine + the shape library (add shapes in library.ts)
  store/        application state, undo/redo, all editing commands
  lib/          snapping, export, file saving, autosave, keyboard shortcuts
  components/   the interface (canvas, panels, dialogs)
  styles/       app.css, with colour and spacing tokens at the top
tests/          automated tests for the model and editing commands
docs/           specification, roadmap, changelog
CLAUDE.md       working rules for Claude sessions
```

### Common customisations

- **Colours**: edit `src/model/palette.ts`. Keep each `key`; change `name`/`hex` freely.
- **Shapes**: add an entry to `SHAPES` in `src/shapes/library.ts`.
- **Limits**: `MAX_OBJECTS` and `ARTBOARD_SIZE` in `src/model/types.ts`.
- **Interface colours**: the variables at the top of `src/styles/app.css`.

See `docs/SPEC.md` for the product specification, `docs/ROADMAP.md` for phases and
acceptance criteria, and `docs/CHANGELOG.md` for history.

## Checkpoints

Approved milestones are saved as branches named `checkpoint/vX.Y.Z` on GitHub
(for example `checkpoint/v0.1.0`). On GitHub, use the branch menu to view any checkpoint.
