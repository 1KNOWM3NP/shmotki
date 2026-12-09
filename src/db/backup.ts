import type { Item } from '../domain/types';
import { db, type KV } from './db';

async function blobToB64(b: Blob): Promise<{ type: string; data: string }> {
  const bytes = new Uint8Array(await b.arrayBuffer());
  let s = '';
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return { type: b.type, data: btoa(s) };
}

function b64ToBlob(x: { type: string; data: string }): Blob {
  const s = atob(x.data);
  const bytes = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) bytes[i] = s.charCodeAt(i);
  return new Blob([bytes], { type: x.type });
}

export async function exportAll(): Promise<Blob> {
  const items = await db.items.toArray();
  const kv = await db.kv.toArray();
  const packed = await Promise.all(items.map(async (it) => ({
    ...it,
    image: await blobToB64(it.image),
    original: it.original ? await blobToB64(it.original) : undefined,
  })));
  return new Blob([JSON.stringify({ app: 'shmotki', version: 1, items: packed, kv })], { type: 'application/json' });
}

export async function importAll(file: Blob): Promise<number> {
  const j = JSON.parse(await file.text());
  if (j.app !== 'shmotki') throw new Error('Это не файл шкафа');
  const items: Item[] = j.items.map((it: any) => ({
    ...it,
    image: b64ToBlob(it.image),
    original: it.original ? b64ToBlob(it.original) : undefined,
  }));
  await db.transaction('rw', db.items, db.kv, async () => {
    await db.items.clear();
    await db.kv.clear();
    await db.items.bulkPut(items);
    await db.kv.bulkPut(j.kv as KV[]);
  });
  return items.length;
}
