import { describe, expect, test } from 'vitest';
import { colorName, harmony, hueDistance, isNeutral, rgbToLch } from './color';
import type { Rgb, Swatch } from './types';

const sw = (rgb: Rgb): Swatch => {
  const lch = rgbToLch(rgb);
  return { rgb, lch, share: 1, name: colorName(lch) };
};

describe('color names', () => {
  test('black', () => expect(colorName(rgbToLch([0, 0, 0]))).toBe('чёрный'));
  test('white', () => expect(colorName(rgbToLch([245, 245, 240]))).toBe('белый'));
  test('navy', () => expect(colorName(rgbToLch([30, 50, 120]))).toBe('тёмно-синий'));
  test('red', () => expect(colorName(rgbToLch([200, 30, 40]))).toBe('красный'));
  test('beige', () => expect(colorName(rgbToLch([215, 195, 165]))).toBe('бежевый'));
});

describe('neutrality', () => {
  test('denim blue is neutral', () => expect(isNeutral(rgbToLch([70, 100, 150]))).toBe(true));
  test('grey is neutral', () => expect(isNeutral(rgbToLch([128, 128, 128]))).toBe(true));
  test('brown is neutral', () => expect(isNeutral(rgbToLch([100, 70, 45]))).toBe(true));
  test('red is not neutral', () => expect(isNeutral(rgbToLch([200, 30, 40]))).toBe(false));
});

test('hue distance wraps around', () => expect(hueDistance(350, 10)).toBe(20));

describe('harmony', () => {
  test('all neutrals', () => {
    expect(harmony([sw([0, 0, 0]), sw([245, 245, 240]), sw([128, 128, 128])]).kind).toBe('neutral');
  });
  test('single accent names the accent', () => {
    const h = harmony([sw([215, 195, 165]), sw([200, 30, 40]), sw([245, 245, 240])]);
    expect(h.kind).toBe('single-accent');
    expect(h.reason).toContain('красный');
  });
  test('three unrelated brights clash', () => {
    expect(harmony([sw([200, 30, 40]), sw([40, 160, 60]), sw([40, 60, 220])]).kind).toBe('clash');
  });
});
