/** Project files: serialization and validation of the portable JSON format. */
import { z } from 'zod';
import { getShape } from '../shapes/library';
import { isPaletteKey } from './palette';
import { countShapes } from './tree';
import { ARTBOARD_SIZE, MAX_OBJECTS, PROJECT_FORMAT, PROJECT_VERSION, type ArtDocument, type LayerNode, type ProjectFile } from './types';

const colorKey = z.string().refine(isPaletteKey, { message: 'Unknown palette color' });
const finite = z.number().finite();

const shapeSchema = z.object({
  type: z.literal('shape'),
  id: z.string().min(1),
  name: z.string().max(200),
  shapeId: z.string().refine((id) => !!getShape(id), { message: 'Unknown shape' }),
  x: finite,
  y: finite,
  width: finite.positive(),
  height: finite.positive(),
  rotation: finite,
  flipX: z.boolean(),
  flipY: z.boolean(),
  fill: z.object({ enabled: z.boolean(), color: colorKey }),
  stroke: z.object({ enabled: z.boolean(), color: colorKey, width: finite.min(0).max(500) }),
  opacity: finite.min(0).max(1),
  cornerRadius: finite.min(0),
  visible: z.boolean(),
  locked: z.boolean(),
});

type GroupInput = {
  type: 'group';
  id: string;
  name: string;
  children: LayerInput[];
  visible: boolean;
  locked: boolean;
  collapsed: boolean;
};
type LayerInput = z.infer<typeof shapeSchema> | GroupInput;

const layerSchema: z.ZodType<LayerInput> = z.lazy(() =>
  z.union([
    shapeSchema,
    z.object({
      type: z.literal('group'),
      id: z.string().min(1),
      name: z.string().max(200),
      children: z.array(layerSchema).min(1),
      visible: z.boolean(),
      locked: z.boolean(),
      collapsed: z.boolean().default(false),
    }),
  ]),
);

const projectSchema = z.object({
  format: z.literal(PROJECT_FORMAT),
  version: z.number().int().min(1),
  name: z.string().max(200).default('Untitled'),
  artboard: z.object({ size: z.number(), background: colorKey.nullable() }),
  layers: z.array(layerSchema),
});

export function toProjectFile(doc: ArtDocument, name: string): ProjectFile {
  return {
    format: PROJECT_FORMAT,
    version: PROJECT_VERSION,
    name,
    artboard: { size: ARTBOARD_SIZE, background: doc.background },
    layers: doc.layers,
  };
}

export type ParseResult = { ok: true; doc: ArtDocument; name: string } | { ok: false; error: string };

export function parseProject(text: string): ParseResult {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return { ok: false, error: 'This file is not valid JSON.' };
  }
  const r = projectSchema.safeParse(raw);
  if (!r.success) {
    const issue = r.error.issues[0];
    return { ok: false, error: `This is not a valid Shapesmith project (${issue.path.join('.') || 'file'}: ${issue.message}).` };
  }
  const p = r.data;
  if (p.version > PROJECT_VERSION) {
    return { ok: false, error: 'This project was made with a newer version of Shapesmith.' };
  }
  const layers = p.layers as LayerNode[];
  // Ids must be unique.
  const ids = new Set<string>();
  let dup = false;
  const visit = (l: LayerNode[]) =>
    l.forEach((n) => {
      if (ids.has(n.id)) dup = true;
      ids.add(n.id);
      if (n.type === 'group') visit(n.children);
    });
  visit(layers);
  if (dup) return { ok: false, error: 'This project contains duplicate layer ids.' };
  if (countShapes(layers) > MAX_OBJECTS) {
    return { ok: false, error: `This project has more than ${MAX_OBJECTS} objects.` };
  }
  // Scale coordinates if a future version used a different artboard size.
  const scale = ARTBOARD_SIZE / (p.artboard.size || ARTBOARD_SIZE);
  const scaled = scale === 1 ? layers : scaleLayers(layers, scale);
  return { ok: true, doc: { background: p.artboard.background, layers: scaled }, name: p.name };
}

function scaleLayers(layers: LayerNode[], k: number): LayerNode[] {
  return layers.map((n) =>
    n.type === 'group'
      ? { ...n, children: scaleLayers(n.children, k) }
      : { ...n, x: n.x * k, y: n.y * k, width: n.width * k, height: n.height * k, cornerRadius: n.cornerRadius * k, stroke: { ...n.stroke, width: n.stroke.width * k } },
  );
}
