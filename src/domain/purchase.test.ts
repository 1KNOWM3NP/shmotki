import { expect, test } from 'vitest';
import { checkPurchase } from './purchase';
import { BLACK, GREY, WHITE, makeCtx, makeItem } from './testkit';

test('copy of an existing item is reported as duplicate', () => {
  const tee = makeItem('tshirt', WHITE, { embedding: [1, 0, 0] });
  const items = [tee, makeItem('jeans', GREY), makeItem('sneakers', BLACK)];
  const candidate = makeItem('tshirt', WHITE, { id: 'cand', embedding: [1, 0, 0] });
  const r = checkPurchase(candidate, items, makeCtx(20));
  expect(r.duplicates.map((d) => d.id)).toEqual([tee.id]);
  expect(r.gain).toBeGreaterThan(0);
  expect(r.examples.length).toBeGreaterThan(0);
});

test('different item is not a duplicate', () => {
  const items = [makeItem('tshirt', WHITE, { embedding: [1, 0, 0] }), makeItem('jeans', GREY), makeItem('sneakers', BLACK)];
  const candidate = makeItem('tshirt', BLACK, { id: 'cand2', embedding: [0, 1, 0] });
  expect(checkPurchase(candidate, items, makeCtx(20)).duplicates).toEqual([]);
});
