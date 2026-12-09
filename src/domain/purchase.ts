import { deltaE } from './color';
import { enumerateOutfits, type Context } from './engine';
import type { Item, Outfit } from './types';

export function cosine(a: number[], b: number[]): number {
  if (!a.length || a.length !== b.length) return 0;
  let dot = 0, na = 0, nb = 0;
  for (let i = 0; i < a.length; i++) { dot += a[i] * b[i]; na += a[i] ** 2; nb += b[i] ** 2; }
  return na && nb ? dot / Math.sqrt(na * nb) : 0;
}

export function checkPurchase(candidate: Item, items: Item[], ctx: Context): { gain: number; examples: Outfit[]; duplicates: Item[] } {
  const all = enumerateOutfits([...items, candidate], { ...ctx, anchorId: candidate.id }).sort((a, b) => b.score - a.score);
  const c0 = candidate.colors[0];
  const duplicates = items.filter((it) =>
    it.categoryId === candidate.categoryId && !!c0 && !!it.colors[0] &&
    deltaE(it.colors[0].lch, c0.lch) < 15 && cosine(it.embedding, candidate.embedding) > 0.9);
  return { gain: all.length, examples: all.slice(0, 3), duplicates };
}
