import { pairKey } from './engine';
import type { Item, Outfit, Prefs } from './types';

export type Feedback = 'like' | 'dislike' | 'wear';
const DELTA: Record<Feedback, number> = { like: 1, dislike: -1, wear: 0.5 };

export function applyFeedback(prefs: Prefs, outfit: Outfit, items: Item[], fb: Feedback): Prefs {
  const d = DELTA[fb];
  const next: Prefs = { pair: { ...prefs.pair }, color: { ...prefs.color }, item: { ...prefs.item } };
  const its = outfit.itemIds.map((id) => items.find((x) => x.id === id)).filter((x): x is Item => !!x);
  for (let i = 0; i < outfit.itemIds.length; i++)
    for (let j = i + 1; j < outfit.itemIds.length; j++) {
      const k = pairKey(outfit.itemIds[i], outfit.itemIds[j]);
      next.pair[k] = (next.pair[k] ?? 0) + d;
    }
  for (const it of its) {
    next.item[it.id] = (next.item[it.id] ?? 0) + d / 2;
    const c = it.colors[0]?.name;
    if (c) next.color[c] = (next.color[c] ?? 0) + d / 4;
  }
  return next;
}
