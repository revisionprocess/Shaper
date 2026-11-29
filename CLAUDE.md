# Shapesmith — instructions for Claude

Standalone browser-based graphic design app (emblem-editor style). The product owner is a
professional graphic designer and non-programmer: explain technical decisions in plain language.

## Ground rules
- Never remove or change previously approved functionality without the owner's permission.
- Do not claim a feature is complete until it is implemented and tested (unit tests + a real browser check).
- Fix root causes, not visual workarounds.
- Keep the creative constraints: 1:1 artboard, max 20 objects (`MAX_OBJECTS`), curated palette, premade shapes only, raster export only.
- No backend, accounts, paid services, or external network calls; artwork never leaves the browser.
- Future-expansion features (see docs/ROADMAP.md) are not built until requested.

## Commands
- `npm install` · `npm run dev` · `npm test` · `npm run typecheck`
- `npm run build` (static site in dist/) · `npm run build:single` (one offline HTML file in dist-single/)

## Where things live
- Document model, palette, tree ops, transforms, project format: `src/model/`
- Shape geometry + library (add shapes in `src/shapes/library.ts`): `src/shapes/`
- State, undo/redo, all editing commands: `src/store/editor.ts`
- UI: `src/components/`; design tokens at top of `src/styles/app.css`

## Process
- Update docs/CHANGELOG.md, and docs/ROADMAP.md / docs/SPEC.md when behaviour or decisions change.
- Checkpoints: when the owner approves a milestone, push a branch named `checkpoint/vX.Y.Z`
  (this environment cannot push git tags).
