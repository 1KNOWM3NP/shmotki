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
