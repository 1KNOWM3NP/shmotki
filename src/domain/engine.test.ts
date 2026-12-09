import { describe, expect, test } from 'vitest';
import { enumerateOutfits, generateOutfits } from './engine';
import { BLACK, GREEN, GREY, RED, WHITE, makeCtx, makeItem } from './testkit';

describe('engine', () => {
  test('no shoes: nothing to show and shoes reported missing', () => {
    const r = generateOutfits([makeItem('tshirt', WHITE), makeItem('jeans', GREY)], makeCtx(20));
    expect(r.outfits).toEqual([]);
    expect(r.missing).toContain('shoes');
  });

  test('2 tops x 2 bottoms x 1 shoes, all neutral, warm: 4 outfits', () => {
    const items = [
      makeItem('tshirt', WHITE), makeItem('tshirt', BLACK),
      makeItem('jeans', GREY), makeItem('trousers', BLACK),
      makeItem('sneakers', WHITE),
    ];
    expect(enumerateOutfits(items, makeCtx(20))).toHaveLength(4);
  });

  test('red top with green bottom never appears', () => {
    const red = makeItem('tshirt', RED);
    const green = makeItem('trousers', GREEN);
    const items = [red, green, makeItem('jeans', GREY), makeItem('sneakers', RED)];
    const all = enumerateOutfits(items, makeCtx(20));
    expect(all.some((o) => o.itemIds.includes(red.id) && o.itemIds.includes(green.id))).toBe(false);
  });

  test('anchor item is in every outfit', () => {
    const anchor = makeItem('jeans', GREY);
    const items = [makeItem('tshirt', WHITE), makeItem('tshirt', BLACK), anchor, makeItem('trousers', BLACK), makeItem('sneakers', WHITE)];
    const all = enumerateOutfits(items, makeCtx(20, { anchorId: anchor.id }));
    expect(all.length).toBeGreaterThan(0);
    for (const o of all) expect(o.itemIds).toContain(anchor.id);
  });

  test('disliked outfit is excluded', () => {
    const items = [makeItem('tshirt', WHITE), makeItem('jeans', GREY), makeItem('sneakers', WHITE)];
    const [only] = enumerateOutfits(items, makeCtx(20));
    expect(enumerateOutfits(items, makeCtx(20, { dislikedKeys: new Set([only.key]) }))).toEqual([]);
  });

  test('no item repeats in more than 2 of 5 outfits', () => {
    const items = [
      ...[WHITE, BLACK, GREY].map((c) => makeItem('tshirt', c)),
      ...[WHITE, BLACK, GREY].map((c) => makeItem('jeans', c)),
      makeItem('sneakers', WHITE), makeItem('sneakers', BLACK), makeItem('sneakers', GREY),
    ];
    const { outfits } = generateOutfits(items, makeCtx(20), 5);
    expect(outfits).toHaveLength(5);
    const count = new Map<string, number>();
    for (const o of outfits) for (const id of o.itemIds) count.set(id, (count.get(id) ?? 0) + 1);
    for (const v of count.values()) expect(v).toBeLessThanOrEqual(2);
  });

  test('frost without outerwear reports outer missing', () => {
    const items = [makeItem('sweater', GREY), makeItem('jeans', GREY), makeItem('boots', BLACK)];
    expect(generateOutfits(items, makeCtx(-5)).missing).toContain('outer');
  });

  test('frost with a coat puts the coat in and explains it', () => {
    const coat = makeItem('coat', BLACK);
    const items = [makeItem('sweater', GREY), makeItem('jeans', GREY), makeItem('boots', BLACK), coat];
    const { outfits } = generateOutfits(items, makeCtx(-5));
    expect(outfits[0].itemIds).toContain(coat.id);
    expect(outfits[0].reason).toContain('−5');
  });
});
