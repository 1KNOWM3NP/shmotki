import { expect, test } from 'vitest';
import { cropBox, fitSize, isCutoutUsable } from './image';

test('huge iPhone photo is scaled to 1024 keeping aspect', () => {
  expect(fitSize(4032, 3024, 1024)).toEqual({ w: 1024, h: 768 });
});
test('small photo is left as is', () => {
  expect(fitSize(500, 400, 1024)).toEqual({ w: 500, h: 400 });
});

const alpha = (n: number, opaque: number) => {
  const a = new Uint8ClampedArray(n);
  a.fill(255, 0, opaque);
  return a;
};
test('empty mask is unusable', () => expect(isCutoutUsable(alpha(100, 0))).toBe(false));
test('half mask is usable', () => expect(isCutoutUsable(alpha(100, 50))).toBe(true));
test('full mask means nothing was removed', () => expect(isCutoutUsable(alpha(100, 100))).toBe(false));

test('crop box hugs opaque pixels with padding', () => {
  // 10x10, opaque square from (3,3) to (6,6)
  const a = new Uint8ClampedArray(100);
  for (let y = 3; y <= 6; y++) for (let x = 3; x <= 6; x++) a[y * 10 + x] = 255;
  expect(cropBox(a, 10, 10, 0)).toEqual({ x: 3, y: 3, w: 4, h: 4 });
  expect(cropBox(a, 10, 10, 0.1)).toEqual({ x: 2, y: 2, w: 6, h: 6 });
});
