import { isNeutral } from './color';
import type { Rgb, Swatch } from './types';

const QUIET: Rgb = [236, 234, 230];

/**
 * The ground an outfit stands on: a pale tint of its strongest accent colour,
 * so every look on the feed has its own field. All-neutral looks get a quiet stone.
 */
export function fieldColor(itemColors: Swatch[][]): Rgb {
  const accents = itemColors.flat().filter((s) => !isNeutral(s.lch)).sort((a, b) => b.lch[1] * b.share - a.lch[1] * a.share);
  const a = accents[0];
  if (!a) return QUIET;
  const k = 0.82; // share of white in the mix
  return a.rgb.map((v) => Math.round(v * (1 - k) + 247 * k)) as unknown as Rgb;
}
