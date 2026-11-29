/** Raster export: renders the artwork vector data directly at the chosen pixel size. */
import { documentToSVG } from '../model/render';
import type { ArtDocument } from '../model/types';

export type ExportFormat = 'png' | 'jpg';
export const EXPORT_SIZES = [512, 1024, 2048, 4096] as const;

export interface ExportOptions {
  size: number;
  format: ExportFormat;
  transparent: boolean; // PNG only
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Could not render artwork'));
    img.src = src;
  });
}

export async function renderToCanvas(doc: ArtDocument, opts: ExportOptions): Promise<HTMLCanvasElement> {
  const transparent = opts.format === 'png' && opts.transparent;
  // JPG has no transparency: a transparent artboard is exported on white.
  const background = transparent ? null : (doc.background ?? 'white');
  const svg = documentToSVG(doc, { pixelSize: opts.size, background });
  const img = await loadImage('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg));
  const canvas = document.createElement('canvas');
  canvas.width = opts.size;
  canvas.height = opts.size;
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, 0, 0, opts.size, opts.size);
  return canvas;
}

export async function exportBlob(doc: ArtDocument, opts: ExportOptions): Promise<Blob> {
  const canvas = await renderToCanvas(doc, opts);
  const type = opts.format === 'png' ? 'image/png' : 'image/jpeg';
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Export failed'))), type, 0.95),
  );
}
