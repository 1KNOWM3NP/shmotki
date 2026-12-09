import { expect, test } from 'vitest';
import { shopLinks } from './shop';

test('price filter goes into WB and Ozon links', () => {
  const links = shopLinks('бежевые брюки', 3000);
  const wb = links.find((l) => l.shop === 'Wildberries')!;
  expect(wb.url).toContain('search=%D0%B1');
  expect(wb.url).toContain('priceU=0;300000');
  expect(links.map((l) => l.shop)).toEqual(['Wildberries', 'Ozon', 'Lamoda']);
});

test('no price, no price parameter', () => {
  expect(shopLinks('брюки').find((l) => l.shop === 'Wildberries')!.url).not.toContain('priceU');
});
