import { categoriesFor } from './catalog';
import { colorName, deltaE, rgbToLch } from './color';
import { enumerateOutfits, type Context } from './engine';
import type { Gender, Item, Rgb } from './types';
import { phrase } from './words';

export interface Gap { categoryId: string; colorName: string; gain: number; query: string; title: string }

export const BASE_COLORS: [string, Rgb][] = [
  ['чёрный', [20, 20, 20]], ['белый', [245, 245, 240]], ['серый', [130, 130, 130]],
  ['бежевый', [215, 195, 165]], ['тёмно-синий', [35, 50, 95]], ['деним', [70, 100, 150]],
  ['хаки', [140, 135, 95]], ['коричневый', [100, 70, 45]],
];

export function virtualItem(categoryId: string, rgb: Rgb, cat: { slot: Item['slot']; formality: number; warmth: number; seasons: Item['seasons'] }, id = `virtual-${categoryId}`): Item {
  const lch = rgbToLch(rgb);
  return {
    id, createdAt: 0, categoryId, slot: cat.slot,
    colors: [{ rgb, lch, share: 1, name: colorName(lch) }],
    formality: cat.formality, warmth: cat.warmth, seasons: cat.seasons,
    image: new Blob(), cutoutOk: false, embedding: [], wornAt: [],
  };
}

export function findGaps(items: Item[], ctx: Context, gender: Gender, limit = 4): Gap[] {
  const cats = categoriesFor(gender).filter((c) => ['top', 'bottom', 'shoes', 'outer'].includes(c.slot));
  const daily: Context = { ...ctx, occasion: 'daily', anchorId: undefined };
  const best = new Map<string, Gap>();

  for (const cat of cats) {
    for (const [name, rgb] of BASE_COLORS) {
      const v = virtualItem(cat.id, rgb, cat);
      const hasSimilar = items.some((it) => it.categoryId === cat.id && it.colors[0] && deltaE(it.colors[0].lch, v.colors[0].lch) < 12);
      if (hasSimilar) continue;
      const gain = enumerateOutfits([...items, v], { ...daily, anchorId: v.id }, 5000).length;
      if (gain === 0) continue;
      const prev = best.get(cat.id);
      if (!prev || gain > prev.gain) {
        const title = phrase(name, cat.id);
        const suffix = gender === 'men' ? ' мужские' : gender === 'women' ? ' женские' : '';
        best.set(cat.id, { categoryId: cat.id, colorName: name, gain, title, query: title + suffix });
      }
    }
  }
  return [...best.values()].sort((a, b) => b.gain - a.gain).slice(0, limit);
}
