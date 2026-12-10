import { describe, expect, test } from 'vitest';
import { CATEGORIES, categoriesFor, categoryById } from './catalog';
import type { Slot } from './types';

describe('catalog', () => {
  test('every category has label, prompt and ranges 1..5', () => {
    for (const c of CATEGORIES) {
      expect(c.label.length).toBeGreaterThan(0);
      expect(c.clipPrompt.length).toBeGreaterThan(0);
      expect(c.formality).toBeGreaterThanOrEqual(1);
      expect(c.formality).toBeLessThanOrEqual(5);
      expect(c.warmth).toBeGreaterThanOrEqual(1);
      expect(c.warmth).toBeLessThanOrEqual(5);
    }
  });

  test('men list excludes women-only categories', () => {
    expect(categoriesFor('men').some((c) => c.gender === 'women')).toBe(false);
  });

  test('slot coverage per gender', () => {
    const slots: Slot[] = ['top', 'bottom', 'onepiece', 'shoes', 'outer', 'accessory'];
    for (const s of slots) expect(categoriesFor('women').some((c) => c.slot === s)).toBe(true);
    for (const s of slots.filter((x) => x !== 'onepiece')) expect(categoriesFor('men').some((c) => c.slot === s)).toBe(true);
  });

  test('categoryById finds by id', () => {
    expect(categoryById('jeans').slot).toBe('bottom');
  });
});

import { shortLabel } from './catalog';
test('shortLabel gives one noun for combined categories', () => {
  expect(shortLabel('sneakers')).toBe('кеды');
  expect(shortLabel('jeans')).toBe('джинсы');
});
