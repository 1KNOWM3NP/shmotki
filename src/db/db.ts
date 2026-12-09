import Dexie, { type Table } from 'dexie';
import type { Item } from '../domain/types';

export interface KV { key: string; value: unknown }

export class ShmotkiDB extends Dexie {
  items!: Table<Item, string>;
  kv!: Table<KV, string>;
  constructor() {
    super('shmotki');
    this.version(1).stores({ items: 'id, slot, categoryId, createdAt', kv: 'key' });
  }
}

export const db = new ShmotkiDB();
