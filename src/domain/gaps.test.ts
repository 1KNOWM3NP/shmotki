import { expect, test } from 'vitest';
import { categoryById } from './catalog';
import { findGaps } from './gaps';
import { WHITE, makeCtx, makeItem } from './testkit';

test('closet of white tees and sneakers is missing a bottom first', () => {
  const items = [makeItem('tshirt', WHITE), makeItem('tshirt', WHITE), makeItem('tshirt', WHITE), makeItem('sneakers', WHITE)];
  const gaps = findGaps(items, makeCtx(20), 'men');
  expect(gaps.length).toBeGreaterThan(0);
  expect(categoryById(gaps[0].categoryId).slot).toBe('bottom');
  expect(gaps[0].gain).toBeGreaterThan(0);
  expect(gaps[0].query).toContain('мужские');
});

test('phrase agrees adjective with noun', async () => {
  const { phrase } = await import('./words');
  expect(phrase('бежевый', 'trousers')).toBe('бежевые брюки');
  expect(phrase('тёмно-синий', 'skirt')).toBe('тёмно-синяя юбка');
  expect(phrase('хаки', 'coat')).toBe('хаки пальто');
});
