import { categoryById } from './catalog';
import { harmony } from './color';
import type { Item, Occasion, Outfit, Prefs, Slot } from './types';
import { formatTemp, type Needs, type Weather } from './weather';

export interface Context {
  occasion: Occasion;
  needs: Needs;
  weather: Weather | null;
  prefs: Prefs;
  recentKeys: Set<string>;
  dislikedKeys: Set<string>;
  anchorId?: string;
  skipped?: Slot[];
}

/** warm layers that can go over a lighter top */
const MID = new Set(['hoodie', 'sweater']);

export const OCCASION_FORMALITY: Record<Occasion, [number, number]> = {
  daily: [1, 3], work: [3, 5], date: [2, 4], evening: [3, 5], sport: [1, 1],
};

export const outfitKey = (ids: string[]) => [...ids].sort().join('|');
export const pairKey = (a: string, b: string) => (a < b ? `${a}|${b}` : `${b}|${a}`);

function fitsWeather(it: Item, needs: Needs) {
  if (!it.seasons.some((s) => needs.seasons.includes(s))) return false;
  if ((it.slot === 'top' || it.slot === 'onepiece') && it.warmth > needs.maxTopWarmth) return false;
  if (it.slot === 'outer') return needs.outerMinWarmth !== null && it.warmth >= needs.outerMinWarmth;
  return true;
}

function bySlot(items: Item[]) {
  const m: Record<Slot, Item[]> = { top: [], bottom: [], onepiece: [], shoes: [], outer: [], accessory: [] };
  for (const it of items) m[it.slot].push(it);
  return m;
}

export function tasteScore(items: Item[], prefs: Prefs): number {
  let s = 0;
  for (let i = 0; i < items.length; i++) {
    s += prefs.item[items[i].id] ?? 0;
    const c = items[i].colors[0];
    if (c) s += prefs.color[c.name] ?? 0;
    for (let j = i + 1; j < items.length; j++) s += prefs.pair[pairKey(items[i].id, items[j].id)] ?? 0;
  }
  return 0.5 + 0.5 * Math.tanh(s / 3);
}

export function evaluate(combo: Item[], ctx: Context, holes: Slot[] = []): Outfit | null {
  const f = combo.filter((x) => x.slot !== 'accessory').map((x) => x.formality);
  const min = Math.min(...f), max = Math.max(...f);
  if (max - min > 2) return null;
  const mean = f.reduce((a, b) => a + b, 0) / f.length;
  const [lo, hi] = OCCASION_FORMALITY[ctx.occasion];
  if (mean < lo - 0.5 || mean > hi + 0.5) return null;

  const h = harmony(combo.flatMap((x) => (x.colors[0] ? [x.colors[0]] : [])));
  if (h.kind === 'clash') return null;

  const ids = combo.map((x) => x.id);
  const key = outfitKey(ids);
  if (ctx.dislikedKeys.has(key)) return null;

  const formalityFit = Math.max(0, 1 - Math.abs(mean - (lo + hi) / 2) / 2);
  // in the cold a layered top beats a single tee
  const layered = ctx.needs.outerRequired && combo.filter((x) => x.slot === 'top').length > 1 ? 0.1 : 0;
  const score = layered + 0.5 * h.score + 0.2 * formalityFit + 0.3 * tasteScore(combo, ctx.prefs) - (ctx.recentKeys.has(key) ? 0.4 : 0);

  let reason = h.reason;
  const outer = combo.find((x) => x.slot === 'outer');
  if (outer && ctx.weather) reason = `${formatTemp(ctx.weather.temp)}° — ${categoryById(outer.categoryId).label.toLowerCase()} сверху · ${reason.toLowerCase()}`;
  return { itemIds: ids, score, reason, key, holes };
}

/** a top alone, or a light top under a hoodie or sweater */
function topLayers(tops: Item[]): Item[][] {
  const res = tops.map((t) => [t]);
  for (const base of tops) {
    if (MID.has(base.categoryId) || base.warmth > 2) continue;
    for (const mid of tops) if (MID.has(mid.categoryId)) res.push([base, mid]);
  }
  return res;
}

function present(items: Item[], ctx: Context) {
  const s = bySlot(items.filter((it) => fitsWeather(it, ctx.needs)));
  // below zero, light shoes only when nothing warmer is in the closet
  if (ctx.needs.seasons.length === 1 && ctx.needs.seasons[0] === 'winter' && s.shoes.some((x) => x.warmth >= 3)) s.shoes = s.shoes.filter((x) => x.warmth >= 3);
  const skip = new Set(ctx.skipped ?? []);
  const wearsTop = s.top.length > 0 || s.onepiece.length > 0;
  const holes: Slot[] = [];
  if (!wearsTop && !skip.has('top')) holes.push('top');
  if (!s.onepiece.length && !s.bottom.length && !skip.has('bottom')) holes.push('bottom');
  if (!s.shoes.length && !skip.has('shoes')) holes.push('shoes');
  if (ctx.needs.outerRequired && !s.outer.length && !skip.has('outer')) holes.push('outer');
  return { s, holes };
}

export function enumerateOutfits(items: Item[], ctx: Context, cap = 20000): Outfit[] {
  const { s, holes } = present(items, ctx);
  const bases: Item[][] = [];
  const tops = topLayers(s.top);
  // a missing slot doesn't block the others: the outfit just gets an empty spot
  if (tops.length && s.bottom.length) for (const t of tops) for (const b of s.bottom) bases.push([...t, b]);
  else if (tops.length) bases.push(...tops);
  else if (s.bottom.length && !s.onepiece.length) bases.push(...s.bottom.map((b) => [b]));
  for (const d of s.onepiece) bases.push([d]);

  const shoeOpts: (Item | null)[] = s.shoes.length ? s.shoes : [null];
  const outerOpts: (Item | null)[] = ctx.needs.outerRequired && s.outer.length
    ? s.outer
    : ctx.needs.outerMinWarmth !== null ? [null, ...s.outer] : [null];
  const accOpts: (Item | null)[] = [null, ...s.accessory];

  const out: Outfit[] = [];
  for (const base of bases)
    for (const shoes of shoeOpts)
      for (const outer of outerOpts)
        for (const acc of accOpts) {
          if (out.length >= cap) return out;
          const combo = [...(outer ? [outer] : []), ...base, ...(shoes ? [shoes] : []), ...(acc ? [acc] : [])];
          if (ctx.anchorId && !combo.some((x) => x.id === ctx.anchorId)) continue;
          const own = holes.filter((h) => !(h === 'bottom' && base.some((x) => x.slot === 'onepiece')));
          const o = evaluate(combo, ctx, own);
          if (o) out.push(o);
        }
  return out;
}

export function missingSlots(items: Item[], ctx: Context): Slot[] {
  return present(items, ctx).holes;
}

export function generateOutfits(items: Item[], ctx: Context, n = 5): { outfits: Outfit[]; missing: Slot[] } {
  const all = enumerateOutfits(items, ctx).sort((a, b) => b.score - a.score);
  const used = new Map<string, number>();
  const outfits: Outfit[] = [];
  for (const o of all) {
    if (outfits.length >= n) break;
    if (o.itemIds.some((id) => (used.get(id) ?? 0) >= 2)) continue;
    outfits.push(o);
    for (const id of o.itemIds) used.set(id, (used.get(id) ?? 0) + 1);
  }
  return { outfits, missing: missingSlots(items, ctx) };
}
