/** Short search nouns and grammatical form for each category. */
type Form = 'm' | 'f' | 'n' | 'pl';
export const NOUN: Record<string, [string, Form]> = {
  tshirt: ['футболка', 'f'], shirt: ['рубашка', 'f'], longsleeve: ['лонгслив', 'm'], sweater: ['свитер', 'm'],
  hoodie: ['худи', 'n'], top: ['топ', 'm'], blouse: ['блузка', 'f'], dress: ['платье', 'n'],
  jeans: ['джинсы', 'pl'], trousers: ['брюки', 'pl'], shorts: ['шорты', 'pl'], skirt: ['юбка', 'f'],
  sneakers: ['кроссовки', 'pl'], boots: ['ботинки', 'pl'], loafers: ['лоферы', 'pl'], heels: ['туфли', 'pl'],
  'light-jacket': ['куртка', 'f'], blazer: ['пиджак', 'm'], coat: ['пальто', 'n'], puffer: ['пуховик', 'm'],
  bag: ['сумка', 'f'], hat: ['шапка', 'f'], scarf: ['шарф', 'm'], belt: ['ремень', 'm'],
  glasses: ['очки', 'pl'], jewelry: ['украшения', 'pl'], watch: ['часы', 'pl'],
};

/** «бежевый» + брюки → «бежевые». Invariable words (хаки, деним) stay as is. */
export function agree(adj: string, form: Form): string {
  const m = adj.match(/^(.*?)(ый|ий|ой)$/);
  if (!m) return adj;
  const [, stem, end] = m;
  const soft = end === 'ий' && !/[кгх]$/.test(stem);
  if (form === 'm') return adj;
  if (form === 'f') return stem + (soft ? 'яя' : 'ая');
  if (form === 'n') return stem + (soft ? 'ее' : 'ое');
  return stem + (soft ? 'ие' : 'ые');
}

export function phrase(color: string, categoryId: string): string {
  const [noun, form] = NOUN[categoryId] ?? [categoryId, 'm'];
  if (color === 'деним') return `${noun} из денима`;
  return `${agree(color, form)} ${noun}`;
}
