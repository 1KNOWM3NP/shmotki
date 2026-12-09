import { useLiveQuery } from 'dexie-react-hooks';
import { useEffect, useState } from 'react';
import { db } from '../db/db';
import { emptyPrefs, type Item, type Prefs, type Settings } from '../domain/types';
import { fetchWeather, type Weather } from '../domain/weather';

const NO_SETTINGS = Symbol('none');

/** undefined while loading, null when the app was never set up. */
export function useSettings(): [Settings | null | undefined, (s: Partial<Settings>) => Promise<void>] {
  const v = useLiveQuery(async () => (await db.kv.get('settings'))?.value ?? NO_SETTINGS, []);
  const settings = v === undefined ? undefined : v === NO_SETTINGS ? null : (v as Settings);
  const save = async (patch: Partial<Settings>) => {
    const cur = ((await db.kv.get('settings'))?.value as Settings | undefined) ?? {
      city: '', lat: null, lon: null, gender: 'all', maxPrice: null, lastExportAt: null,
    };
    await db.kv.put({ key: 'settings', value: { ...cur, ...patch } });
  };
  return [settings, save];
}

export function useItems(): Item[] | undefined {
  return useLiveQuery(() => db.items.orderBy('createdAt').reverse().toArray(), []);
}

export function usePrefs(): [Prefs, (p: Prefs) => Promise<void>] {
  const p = useLiveQuery(async () => (await db.kv.get('prefs'))?.value as Prefs | undefined, []);
  return [p ?? emptyPrefs(), async (next) => { await db.kv.put({ key: 'prefs', value: next }); }];
}

export function useKeyList(key: 'recent' | 'disliked'): [string[], (k: string) => Promise<void>] {
  const list = useLiveQuery(async () => ((await db.kv.get(key))?.value as string[] | undefined) ?? [], [key]) ?? [];
  const push = async (k: string) => {
    const cur = ((await db.kv.get(key))?.value as string[] | undefined) ?? [];
    const next = [...cur.filter((x) => x !== k), k];
    await db.kv.put({ key, value: key === 'recent' ? next.slice(-30) : next });
  };
  return [list, push];
}

export function useWeather(s: Settings | null | undefined): Weather | null {
  const [w, setW] = useState<Weather | null>(null);
  useEffect(() => {
    if (s?.lat == null || s?.lon == null) return;
    let live = true;
    fetchWeather(s.lat, s.lon).then((x) => live && setW(x));
    return () => { live = false; };
  }, [s?.lat, s?.lon]);
  return w;
}
