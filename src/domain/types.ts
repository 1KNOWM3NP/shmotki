export type Slot = 'top' | 'bottom' | 'onepiece' | 'shoes' | 'outer' | 'accessory';
export type Gender = 'men' | 'women' | 'all';
export type Occasion = 'daily' | 'work' | 'date' | 'evening' | 'sport';
export type Season = 'summer' | 'demi' | 'winter';
export type Rgb = [number, number, number];
export type Lch = [number, number, number];

export interface Swatch {
  rgb: Rgb;
  lch: Lch;
  share: number;
  name: string;
}

export interface CategoryDef {
  id: string;
  label: string;
  slot: Slot;
  gender: Gender;
  clipPrompt: string;
  formality: number;
  warmth: number;
  seasons: Season[];
}

export interface Item {
  id: string;
  createdAt: number;
  categoryId: string;
  slot: Slot;
  colors: Swatch[];
  formality: number;
  warmth: number;
  seasons: Season[];
  image: Blob;
  original?: Blob;
  cutoutOk: boolean;
  embedding: number[];
  wornAt: number[];
  /** part of the example wardrobe; removed in one tap */
  demo?: boolean;
}

export interface Outfit {
  itemIds: string[];
  /** slots the closet has nothing for: shown as empty spots with a buying suggestion */
  holes: Slot[];
  score: number;
  reason: string;
  key: string;
}

export interface Prefs {
  pair: Record<string, number>;
  color: Record<string, number>;
  item: Record<string, number>;
}

export interface Settings {
  city: string;
  lat: number | null;
  lon: number | null;
  gender: Gender;
  maxPrice: number | null;
  lastExportAt: number | null;
  /** slots the user said not to ask about */
  skipped?: Slot[];
  /** free Hugging Face token: turns on in-app studio photos */
  hfToken?: string;
}

export const emptyPrefs = (): Prefs => ({ pair: {}, color: {}, item: {} });
