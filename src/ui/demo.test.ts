import { expect, test } from 'vitest';
import { demoItem, pickDemo, type DemoEntry } from './demo';

const e = (file: string, gender: 'women' | 'men', categoryId = 'tshirt'): DemoEntry => ({ file, gender, categoryId });

test('the example wardrobe follows the chosen gender, women by default for "all"', () => {
  const all = [e('a.png', 'women'), e('b.png', 'men')];
  expect(pickDemo(all, 'men').map((x) => x.file)).toEqual(['b.png']);
  expect(pickDemo(all, 'all').map((x) => x.file)).toEqual(['a.png']);
});

test('a demo item is marked, keeps a stable id and takes its slot from the category', () => {
  const it = demoItem(e('w_tee.png', 'women', 'tshirt'), new Blob(), [], 100, 2);
  expect(it).toMatchObject({ id: 'demo-w_tee.png', demo: true, slot: 'top', createdAt: 102, cutoutOk: true });
});
