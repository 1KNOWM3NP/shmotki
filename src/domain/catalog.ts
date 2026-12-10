import type { CategoryDef, Gender, Season } from './types';

const ALL: Season[] = ['summer', 'demi', 'winter'];
const WARM: Season[] = ['summer', 'demi'];
const COLD: Season[] = ['demi', 'winter'];

const c = (
  id: string, label: string, slot: CategoryDef['slot'], gender: Gender,
  clipPrompt: string, formality: number, warmth: number, seasons: Season[],
): CategoryDef => ({ id, label, slot, gender, clipPrompt, formality, warmth, seasons });

export const CATEGORIES: CategoryDef[] = [
  c('tshirt', 'Футболка', 'top', 'all', 'a photo of a t-shirt', 1, 1, WARM),
  c('shirt', 'Рубашка', 'top', 'all', 'a photo of a button-up shirt', 3, 2, ALL),
  c('longsleeve', 'Лонгслив', 'top', 'all', 'a photo of a long sleeve top', 2, 2, ALL),
  c('sweater', 'Свитер', 'top', 'all', 'a photo of a knit sweater', 2, 4, COLD),
  c('hoodie', 'Худи', 'top', 'all', 'a photo of a hoodie', 1, 3, COLD),
  c('top', 'Топ', 'top', 'women', 'a photo of a women\'s top', 2, 1, WARM),
  c('blouse', 'Блузка', 'top', 'women', 'a photo of a blouse', 3, 2, ALL),
  c('dress', 'Платье', 'onepiece', 'women', 'a photo of a dress', 3, 2, ALL),
  c('jeans', 'Джинсы', 'bottom', 'all', 'a photo of jeans', 2, 3, ALL),
  c('trousers', 'Брюки', 'bottom', 'all', 'a photo of trousers', 3, 3, ALL),
  c('shorts', 'Шорты', 'bottom', 'all', 'a photo of shorts', 1, 1, ['summer']),
  c('skirt', 'Юбка', 'bottom', 'women', 'a photo of a skirt', 3, 2, ALL),
  c('sneakers', 'Кеды и кроссовки', 'shoes', 'all', 'a photo of sneakers', 1, 2, ALL),
  c('boots', 'Ботинки', 'shoes', 'all', 'a photo of boots', 3, 4, COLD),
  c('loafers', 'Туфли и лоферы', 'shoes', 'all', 'a photo of loafers or dress shoes', 4, 2, WARM),
  c('heels', 'Туфли на каблуке', 'shoes', 'women', 'a photo of high heels', 4, 1, WARM),
  c('light-jacket', 'Лёгкая куртка', 'outer', 'all', 'a photo of a light jacket', 2, 2, ['demi']),
  c('blazer', 'Пиджак', 'outer', 'all', 'a photo of a blazer', 4, 2, ['demi', 'summer']),
  c('coat', 'Пальто', 'outer', 'all', 'a photo of a wool coat', 4, 4, COLD),
  c('puffer', 'Пуховик', 'outer', 'all', 'a photo of a puffer jacket', 1, 5, ['winter']),
  c('bag', 'Сумка', 'accessory', 'all', 'a photo of a bag', 3, 1, ALL),
  c('hat', 'Шапка', 'accessory', 'all', 'a photo of a beanie hat', 1, 3, ['winter']),
  c('scarf', 'Шарф', 'accessory', 'all', 'a photo of a scarf', 3, 3, COLD),
  c('belt', 'Ремень', 'accessory', 'all', 'a photo of a belt', 3, 1, ALL),
  c('glasses', 'Очки', 'accessory', 'all', 'a photo of sunglasses', 2, 1, WARM),
  c('jewelry', 'Украшения', 'accessory', 'women', 'a photo of jewelry', 3, 1, ALL),
  c('watch', 'Часы', 'accessory', 'all', 'a photo of a wristwatch', 3, 1, ALL),
];

const byId = new Map(CATEGORIES.map((x) => [x.id, x]));

export function categoryById(id: string): CategoryDef {
  const found = byId.get(id);
  if (!found) throw new Error(`Unknown category: ${id}`);
  return found;
}

export function categoriesFor(g: Gender): CategoryDef[] {
  if (g === 'all') return CATEGORIES;
  return CATEGORIES.filter((x) => x.gender === 'all' || x.gender === g);
}

const SHORT: Record<string, string> = { sneakers: 'кеды', loafers: 'лоферы', heels: 'туфли' };
/** one noun for a list of what's in the outfit: «кеды», not «кеды и кроссовки» */
export const shortLabel = (id: string) => SHORT[id] ?? categoryById(id).label.toLowerCase();
