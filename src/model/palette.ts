/**
 * THE COLOR PALETTE — edit this file to change the app's colors.
 *
 * Objects store a color *key* (e.g. "red"), never a hex value, so changing a
 * hex here updates every existing project that uses that color.
 * Keys must stay stable once projects exist; names and hex values can change freely.
 */
export interface PaletteColor {
  key: string;
  name: string;
  hex: string;
  group: 'hue' | 'neutral' | 'brown';
}

export const PALETTE: readonly PaletteColor[] = [
  // Twelve hues
  { key: 'red', name: 'Red', hex: '#D7322D', group: 'hue' },
  { key: 'red-orange', name: 'Red-orange', hex: '#E85A2C', group: 'hue' },
  { key: 'orange', name: 'Orange', hex: '#F28A24', group: 'hue' },
  { key: 'yellow', name: 'Yellow', hex: '#F6C928', group: 'hue' },
  { key: 'yellow-green', name: 'Yellow-green', hex: '#A4C639', group: 'hue' },
  { key: 'green', name: 'Green', hex: '#3E9E4F', group: 'hue' },
  { key: 'teal', name: 'Teal', hex: '#17918A', group: 'hue' },
  { key: 'cyan', name: 'Cyan', hex: '#2AB3D6', group: 'hue' },
  { key: 'blue', name: 'Blue', hex: '#2C6BD1', group: 'hue' },
  { key: 'indigo', name: 'Indigo', hex: '#3F43A8', group: 'hue' },
  { key: 'purple', name: 'Purple', hex: '#7A3DAE', group: 'hue' },
  { key: 'magenta', name: 'Magenta', hex: '#C7378F', group: 'hue' },
  // Neutrals
  { key: 'white', name: 'White', hex: '#FFFFFF', group: 'neutral' },
  { key: 'light-gray', name: 'Light gray', hex: '#C9C9C9', group: 'neutral' },
  { key: 'medium-gray', name: 'Medium gray', hex: '#8E8E8E', group: 'neutral' },
  { key: 'dark-gray', name: 'Dark gray', hex: '#4A4A4A', group: 'neutral' },
  { key: 'black', name: 'Black', hex: '#151515', group: 'neutral' },
  // Browns
  { key: 'light-brown', name: 'Light brown', hex: '#C59B6D', group: 'brown' },
  { key: 'medium-brown', name: 'Medium brown', hex: '#8A5A36', group: 'brown' },
  { key: 'dark-brown', name: 'Dark brown', hex: '#4B3122', group: 'brown' },
];

const BY_KEY = new Map(PALETTE.map((c) => [c.key, c]));
const FALLBACK = '#FF00FF';

export function colorHex(key: string): string {
  return BY_KEY.get(key)?.hex ?? FALLBACK;
}
export function colorName(key: string): string {
  return BY_KEY.get(key)?.name ?? key;
}
export function isPaletteKey(key: string): boolean {
  return BY_KEY.has(key);
}
