import { db } from '../db/db';
import { categoryById } from '../domain/catalog';
import { extractPalette } from '../domain/palette';
import type { Gender, Item, Swatch } from '../domain/types';

export interface DemoEntry { file: string; categoryId: string; gender: 'women' | 'men' }

const base = () => `${import.meta.env.BASE_URL}demo/`;

/** Entries of the example wardrobe that suit the chosen gender. */
export function pickDemo(all: DemoEntry[], gender: Gender): DemoEntry[] {
  return gender === 'all' ? all.filter((e) => e.gender === 'women') : all.filter((e) => e.gender === gender);
}

export function demoItem(e: DemoEntry, image: Blob, colors: Swatch[], now: number, i: number): Item {
  const cat = categoryById(e.categoryId);
  return {
    id: `demo-${e.file}`, createdAt: now + i, categoryId: cat.id, slot: cat.slot, colors,
    formality: cat.formality, warmth: cat.warmth, seasons: cat.seasons,
    image, cutoutOk: true, embedding: [], wornAt: [], demo: true,
  };
}

export async function loadDemo(gender: Gender): Promise<number> {
  const all: DemoEntry[] = await (await fetch(base() + 'manifest.json')).json();
  const list = pickDemo(all, gender);
  const now = Date.now();
  const items = await Promise.all(list.map(async (e, i) => {
    const blob = await (await fetch(base() + e.file)).blob();
    return demoItem(e, blob, await paletteOf(blob), now, i);
  }));
  await db.items.bulkPut(items);
  return items.length;
}

export async function removeDemo() {
  const ids = (await db.items.toArray()).filter((i) => i.demo).map((i) => i.id);
  await db.items.bulkDelete(ids);
}

/** Colours straight from the picture, the same way a photographed item gets them. */
async function paletteOf(blob: Blob): Promise<Swatch[]> {
  const bmp = await createImageBitmap(blob);
  const k = 96 / Math.max(bmp.width, bmp.height);
  const w = Math.round(bmp.width * k), h = Math.round(bmp.height * k);
  const c = new OffscreenCanvas(w, h);
  const ctx = c.getContext('2d')!;
  ctx.drawImage(bmp, 0, 0, w, h);
  return extractPalette(ctx.getImageData(0, 0, w, h).data, w, h);
}
