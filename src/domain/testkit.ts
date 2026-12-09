import { colorName, rgbToLch } from './color';
import { categoryById } from './catalog';
import { emptyPrefs, type Item, type Rgb } from './types';
import type { Context } from './engine';
import { weatherNeeds } from './weather';

let n = 0;
export function makeItem(categoryId: string, rgb: Rgb, extra: Partial<Item> = {}): Item {
  const cat = categoryById(categoryId);
  const lch = rgbToLch(rgb);
  return {
    id: extra.id ?? `${categoryId}-${++n}`,
    createdAt: 0,
    categoryId,
    slot: cat.slot,
    colors: [{ rgb, lch, share: 1, name: colorName(lch) }],
    formality: cat.formality,
    warmth: cat.warmth,
    seasons: cat.seasons,
    image: new Blob(),
    cutoutOk: true,
    embedding: [1, 0, 0],
    wornAt: [],
    ...extra,
  };
}

export function makeCtx(temp: number, extra: Partial<Context> = {}): Context {
  const weather = { temp, precip: false };
  return {
    occasion: 'daily',
    needs: weatherNeeds(weather, 5),
    weather,
    prefs: emptyPrefs(),
    recentKeys: new Set(),
    dislikedKeys: new Set(),
    ...extra,
  };
}

export const BLACK: Rgb = [15, 15, 15];
export const WHITE: Rgb = [245, 245, 240];
export const GREY: Rgb = [128, 128, 128];
export const RED: Rgb = [200, 30, 40];
export const GREEN: Rgb = [40, 160, 60];
