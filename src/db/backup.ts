import { CATEGORIES } from '../domain/catalog';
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
  // built from parts so a big closet never becomes one giant string
  const items = await db.items.toArray();
  const kv = await db.kv.toArray();
  const parts: BlobPart[] = [`{"app":"shmotki","version":1,"kv":${JSON.stringify(kv)},"items":[`];
  for (let i = 0; i < items.length; i++) {
    const it = items[i];
    const packed = { ...it, image: await blobToB64(it.image), original: it.original ? await blobToB64(it.original) : undefined };
    parts.push((i ? ',' : '') + JSON.stringify(packed));
  }
  parts.push(']}');
  return new Blob(parts, { type: 'application/json' });
}

const BAD_FILE = 'Файл не подошёл: это не копия шкафа из Шмоток.';
const known = new Set(CATEGORIES.map((c) => c.id));

async function parse(file: Blob): Promise<{ items: any[]; kv: KV[] }> {
  let j: any;
  try { j = JSON.parse(await file.text()); } catch { throw new Error(BAD_FILE); }
  if (!j || j.app !== 'shmotki' || !Array.isArray(j.items) || !Array.isArray(j.kv)) throw new Error(BAD_FILE);
  return j;
}

/** Number of items in a backup file, without touching the closet. */
export async function peekBackup(file: Blob): Promise<number> {
  return (await parse(file)).items.filter((it) => known.has(it?.categoryId)).length;
}

export async function importAll(file: Blob): Promise<number> {
  const j = await parse(file);
  const items: Item[] = j.items
    .filter((it) => it && typeof it.id === 'string' && known.has(it.categoryId) && it.image?.data)
    .map((it) => ({
      ...it,
      image: b64ToBlob(it.image),
      original: it.original ? b64ToBlob(it.original) : undefined,
    }));
  await db.transaction('rw', db.items, db.kv, async () => {
    await db.items.clear();
    await db.kv.clear();
    await db.items.bulkPut(items);
    await db.kv.bulkPut(j.kv);
  });
  return items.length;
}
