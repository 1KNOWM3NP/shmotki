import { expect, test } from 'vitest';
import { applyFeedback } from './taste';
import { emptyPrefs, type Outfit } from './types';
import { GREY, WHITE, makeItem } from './testkit';

const a = makeItem('tshirt', WHITE, { id: 'a' });
const b = makeItem('jeans', GREY, { id: 'b' });
const outfit: Outfit = { itemIds: ['a', 'b'], score: 0, reason: '', key: 'a|b', holes: [] };

test('like raises the pair weight by 1 without mutating input', () => {
  const p = emptyPrefs();
  const next = applyFeedback(p, outfit, [a, b], 'like');
  expect(next.pair['a|b']).toBe(1);
  expect(p.pair['a|b']).toBeUndefined();
});

test('two dislikes give -2', () => {
  const once = applyFeedback(emptyPrefs(), outfit, [a, b], 'dislike');
  expect(applyFeedback(once, outfit, [a, b], 'dislike').pair['a|b']).toBe(-2);
});
