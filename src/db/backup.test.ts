import 'fake-indexeddb/auto';
import { expect, test } from 'vitest';
import { db } from './db';
import { exportAll, importAll } from './backup';
import { makeItem, WHITE, GREY } from '../domain/testkit';
import type { Settings } from '../domain/types';

test('export, wipe, import restores items with images and settings', async () => {
  const a = makeItem('tshirt', WHITE, { image: new Blob([new Uint8Array([1, 2, 3, 4])], { type: 'image/webp' }) });
  const b = makeItem('jeans', GREY, { image: new Blob([new Uint8Array(10)], { type: 'image/webp' }) });
  const settings: Settings = { city: 'Москва', lat: 55.7, lon: 37.6, gender: 'men', maxPrice: 5000, lastExportAt: null };
  await db.items.bulkPut([a, b]);
  await db.kv.put({ key: 'settings', value: settings });

  const file = await exportAll();
  await db.items.clear();
  await db.kv.clear();

  expect(await importAll(file)).toBe(2);
  const back = await db.items.get(a.id);
  expect(back!.image.size).toBe(4);
  expect((await db.items.get(b.id))!.image.size).toBe(10);
  expect((await db.kv.get('settings'))!.value).toEqual(settings);
});

test('garbage file is rejected with a readable message and closet is kept', async () => {
  await db.items.clear();
  await db.items.put(makeItem('tshirt', WHITE));
  await expect(importAll(new Blob(['not json']))).rejects.toThrow('Файл не подошёл');
  await expect(importAll(new Blob([JSON.stringify({ app: 'shmotki' })]))).rejects.toThrow('Файл не подошёл');
  expect(await db.items.count()).toBe(1);
});

test('items with unknown categories are skipped on import', async () => {
  const good = makeItem('jeans', GREY, { image: new Blob([new Uint8Array(3)]) });
  await db.items.clear();
  await db.items.put(good);
  const file = await exportAll();
  const j = JSON.parse(await file.text());
  j.items.push({ ...j.items[0], id: 'bad', categoryId: 'spacesuit' });
  expect(await importAll(new Blob([JSON.stringify(j)]))).toBe(1);
});

test('peekBackup reports how many items a file holds', async () => {
  const { peekBackup } = await import('./backup');
  await db.items.clear();
  await db.items.bulkPut([makeItem('tshirt', WHITE), makeItem('jeans', GREY)]);
  expect(await peekBackup(await exportAll())).toBe(2);
});
