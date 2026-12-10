import { categoryById } from '../domain/catalog';
import type { Item, Season } from '../domain/types';
import type { Analysis } from '../ml/client';

export interface Draft {
  categoryId: string;
  formality: number;
  seasons: Season[];
}

export function draftFrom(a: Analysis, allowed: Set<string>): Draft {
  const best = a.categoryScores.find((s) => allowed.has(s.id)) ?? a.categoryScores[0];
  const cat = categoryById(best.id);
  return { categoryId: cat.id, formality: cat.formality, seasons: cat.seasons };
}

/** A new category brings its own formality and seasons. */
export function withCategory(d: Draft, categoryId: string): Draft {
  if (d.categoryId === categoryId) return d;
  const cat = categoryById(categoryId);
  return { categoryId, formality: cat.formality, seasons: cat.seasons };
}

export function itemFrom(a: Analysis, d: Draft, id: string = crypto.randomUUID()): Item {
  const cat = categoryById(d.categoryId);
  return {
    id,
    createdAt: Date.now(),
    categoryId: cat.id,
    slot: cat.slot,
    colors: a.colors,
    formality: d.formality,
    warmth: cat.warmth,
    seasons: d.seasons,
    image: a.cutout,
    cutoutOk: a.cutoutOk,
    embedding: a.embedding,
    wornAt: [],
  };
}

export const FORMALITY_LABELS = ['Расслабленно', 'Повседневно', 'Аккуратно', 'Деловое', 'Нарядно'];
export const SEASON_LABELS: [Season, string][] = [['summer', 'Лето'], ['demi', 'Межсезонье'], ['winter', 'Зима']];

/** «1 образ», «3 образа», «7 образов» */
export function plural(n: number, one: string, few: string, many: string) {
  const m10 = n % 10, m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return one;
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return few;
  return many;
}

/** «верх · лето, межсезонье · повседневно» — what the app decided, in one line */
export function describeDraft(d: Draft) {
  const seasons = SEASON_LABELS.filter(([s]) => d.seasons.includes(s)).map(([, l]) => l.toLowerCase()).join(', ');
  return `${seasons} · ${FORMALITY_LABELS[d.formality - 1].toLowerCase()}`;
}
