import { expect, test } from 'vitest';
import { weatherNeeds } from './weather';

test('frost needs a warm outer layer', () => {
  expect(weatherNeeds({ temp: -5, precip: false }, 0).outerMinWarmth).toBe(4);
});
test('heat means summer only, no outer', () => {
  const n = weatherNeeds({ temp: 26, precip: false }, 6);
  expect(n.outerMinWarmth).toBeNull();
  expect(n.seasons).toEqual(['summer']);
});
test('no weather in January still requires outerwear', () => {
  expect(weatherNeeds(null, 0).outerRequired).toBe(true);
});
test('no weather in July needs no outerwear', () => {
  expect(weatherNeeds(null, 6).outerMinWarmth).toBeNull();
});
