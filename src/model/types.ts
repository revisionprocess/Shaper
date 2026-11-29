/**
 * The document model. This is the single source of truth for artwork; the canvas,
 * layer panel, thumbnails, project files and exports are all derived from it.
 *
 * Coordinates use a fixed internal artboard of ARTBOARD_SIZE × ARTBOARD_SIZE units,
 * independent of screen size and export resolution.
 */
export const ARTBOARD_SIZE = 1000;
export const MAX_OBJECTS = 20;
export const PROJECT_FORMAT = 'shapesmith-project';
export const PROJECT_VERSION = 1;

export interface Fill {
  enabled: boolean;
  color: string; // palette key
}
export interface Stroke {
  enabled: boolean;
  color: string; // palette key
  width: number; // artboard units
}

export interface ShapeNode {
  type: 'shape';
  id: string;
  name: string;
  shapeId: string;
  /** Centre position in artboard units. */
  x: number;
  y: number;
  width: number;
  height: number;
  /** Degrees, clockwise. */
  rotation: number;
  flipX: boolean;
  flipY: boolean;
  fill: Fill;
  stroke: Stroke;
  /** 0..1 */
  opacity: number;
  cornerRadius: number;
  visible: boolean;
  locked: boolean;
}

/**
 * Groups are folders: they hold children but have no transform of their own.
 * Moving/rotating/scaling a group transforms its children directly.
 */
export interface GroupNode {
  type: 'group';
  id: string;
  name: string;
  children: LayerNode[]; // bottom → top
  visible: boolean;
  locked: boolean;
  collapsed: boolean;
}

export type LayerNode = ShapeNode | GroupNode;

export interface ArtDocument {
  /** Palette key, or null for transparent. */
  background: string | null;
  /** Bottom → top (render order). The layer panel shows this reversed. */
  layers: LayerNode[];
}

export interface ProjectFile {
  format: typeof PROJECT_FORMAT;
  version: number;
  name: string;
  artboard: { size: number; background: string | null };
  layers: LayerNode[];
}

export function emptyDocument(): ArtDocument {
  return { background: 'white', layers: [] };
}
