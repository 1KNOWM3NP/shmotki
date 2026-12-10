import { describe, expect, test } from 'vitest';
import { enumerateOutfits, generateOutfits } from './engine';
import { BLACK, GREEN, GREY, RED, WHITE, makeCtx, makeItem } from './testkit';

describe('engine', () => {
  test('below zero: warm shoes win over sneakers when both exist', () => {
    const items = [makeItem('sweater', WHITE), makeItem('jeans', GREY), makeItem('puffer', BLACK), makeItem('sneakers', WHITE), makeItem('boots', BLACK)];
    const sneakers = items[3].id;
    const r = generateOutfits(items, makeCtx(-6));
    expect(r.outfits.length).toBeGreaterThan(0);
    expect(r.outfits.every((o) => !o.itemIds.includes(sneakers))).toBe(true);
  });

  test('below zero with only sneakers: sneakers still used', () => {
    const items = [makeItem('sweater', WHITE), makeItem('jeans', GREY), makeItem('puffer', BLACK), makeItem('sneakers', WHITE)];
    expect(generateOutfits(items, makeCtx(-6)).outfits[0].itemIds).toContain(items[3].id);
  });

  test('no shoes: outfits still come, with a shoes hole', () => {
    const r = generateOutfits([makeItem('tshirt', WHITE), makeItem('jeans', GREY)], makeCtx(20));
    expect(r.outfits.length).toBe(1);
    expect(r.outfits[0].holes).toEqual(['shoes']);
    expect(r.missing).toContain('shoes');
  });

  test('only tops: each top becomes an outfit with bottom and shoes holes', () => {
    const r = generateOutfits([makeItem('tshirt', WHITE), makeItem('tshirt', BLACK)], makeCtx(20));
    expect(r.outfits.length).toBe(2);
    expect(r.outfits[0].holes).toEqual(['bottom', 'shoes']);
  });

  test('only shoes: nothing to wear, no outfits', () => {
    expect(generateOutfits([makeItem('sneakers', WHITE)], makeCtx(20)).outfits).toEqual([]);
  });

  test('full closet: no holes', () => {
    const r = generateOutfits([makeItem('tshirt', WHITE), makeItem('jeans', GREY), makeItem('sneakers', WHITE)], makeCtx(20));
    expect(r.outfits[0].holes).toEqual([]);
  });

  test('skipped slot is never a hole and never reported missing', () => {
    const r = generateOutfits([makeItem('tshirt', WHITE), makeItem('jeans', GREY)], makeCtx(20, { skipped: ['shoes'] }));
    expect(r.outfits[0].holes).toEqual([]);
    expect(r.missing).not.toContain('shoes');
  });

  test('tee can go under a hoodie, and hoodie under a jacket', () => {
    const tee = makeItem('tshirt', WHITE, { seasons: ['summer', 'demi', 'winter'] });
    const hoodie = makeItem('hoodie', GREY);
    const jacket = makeItem('light-jacket', BLACK, { seasons: ['demi', 'winter'] });
    const items = [tee, hoodie, jacket, makeItem('jeans', GREY), makeItem('boots', BLACK)];
    const all = enumerateOutfits(items, makeCtx(12));
    expect(all.some((o) => [tee.id, hoodie.id, jacket.id].every((id) => o.itemIds.includes(id)))).toBe(true);
  });

  test('two hoodies are never worn together', () => {
    const items = [makeItem('hoodie', GREY), makeItem('hoodie', BLACK), makeItem('jeans', GREY), makeItem('boots', BLACK)];
    const all = enumerateOutfits(items, makeCtx(5));
    expect(all.every((o) => o.itemIds.filter((id) => id.startsWith('hoodie')).length === 1)).toBe(true);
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

  test('frost without outerwear: outfits come with an outer hole', () => {
    const items = [makeItem('sweater', GREY), makeItem('jeans', GREY), makeItem('boots', BLACK)];
    const r = generateOutfits(items, makeCtx(-5));
    expect(r.missing).toContain('outer');
    expect(r.outfits[0].holes).toEqual(['outer']);
  });

  test('frost with a coat puts the coat in and explains it', () => {
    const coat = makeItem('coat', BLACK);
    const items = [makeItem('sweater', GREY), makeItem('jeans', GREY), makeItem('boots', BLACK), coat];
    const { outfits } = generateOutfits(items, makeCtx(-5));
    expect(outfits[0].itemIds).toContain(coat.id);
    expect(outfits[0].reason).toContain('−5');
  });
});
