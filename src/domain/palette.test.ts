import { describe, expect, test } from 'vitest';
import { extractPalette } from './palette';

function image(w: number, h: number, px: (x: number, y: number) => [number, number, number, number]) {
  const d = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) d.set(px(x, y), (y * w + x) * 4);
  return d;
}

describe('extractPalette', () => {
  test('two halves give two colors of equal share', () => {
    const p = extractPalette(image(10, 10, (x) => (x < 5 ? [220, 20, 20, 255] : [20, 20, 220, 255])), 10, 10);
    expect(p).toHaveLength(2);
    for (const s of p) expect(Math.abs(s.share - 0.5)).toBeLessThanOrEqual(0.05);
  });
  test('fully transparent gives nothing', () => {
    expect(extractPalette(image(10, 10, () => [0, 0, 0, 0]), 10, 10)).toEqual([]);
  });
  test('solid color gives one swatch', () => {
    expect(extractPalette(image(10, 10, () => [30, 120, 30, 255]), 10, 10)).toHaveLength(1);
  });
});
