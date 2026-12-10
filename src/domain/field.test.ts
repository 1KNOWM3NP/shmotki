import { expect, test } from 'vitest';
import { fieldColor } from './field';
import type { Swatch } from './types';

const sw = (rgb: [number, number, number], lch: [number, number, number], share = 0.5): Swatch => ({ rgb, lch, share, name: '' });

test('the outfit field takes a pale tint of its strongest accent', () => {
  const red = sw([200, 30, 40], [45, 70, 30]);
  const black = sw([20, 20, 20], [8, 0, 0], 0.9);
  const f = fieldColor([[black], [red]]);
  // pale, warm, never pure white
  expect(f[0]).toBeGreaterThan(f[2]);
  expect(Math.min(...f)).toBeGreaterThan(200);
  expect(Math.max(...f)).toBeLessThan(255);
});

test('an all-neutral outfit gets a quiet light field', () => {
  const f = fieldColor([[sw([20, 20, 20], [8, 0, 0])], [sw([240, 240, 240], [95, 0, 0])]]);
  expect(Math.max(...f) - Math.min(...f)).toBeLessThan(14);
  expect(Math.min(...f)).toBeGreaterThan(220);
});
