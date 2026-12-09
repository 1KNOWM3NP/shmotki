export type Shop = 'Wildberries' | 'Ozon' | 'Lamoda';

export function shopLinks(query: string, maxPrice?: number | null): { shop: Shop; url: string }[] {
  const q = encodeURIComponent(query);
  const p = maxPrice && maxPrice > 0 ? maxPrice : null;
  return [
    { shop: 'Wildberries', url: `https://www.wildberries.ru/catalog/0/search.aspx?search=${q}${p ? `&priceU=0;${p * 100}` : ''}` },
    { shop: 'Ozon', url: `https://www.ozon.ru/search/?text=${q}${p ? `&currency_price=0.000%3B${p}.000` : ''}` },
    { shop: 'Lamoda', url: `https://www.lamoda.ru/catalogsearch/result/?q=${q}` },
  ];
}
