import { expect, test } from 'vitest';
import { describeDraft, withCategory } from './itemFactory';

test('changing category resets formality and seasons to the new category defaults', () => {
  const d = withCategory({ categoryId: 'tshirt', formality: 1, seasons: ['summer', 'demi'] }, 'puffer');
  expect(d).toEqual({ categoryId: 'puffer', formality: 1, seasons: ['winter'] });
  expect(withCategory(d, 'coat').formality).toBe(4);
});

test('describeDraft lists seasons in calendar order and the formality word', () => {
  expect(describeDraft({ categoryId: 'tshirt', formality: 2, seasons: ['demi', 'summer'] })).toBe('лето, межсезонье · повседневно');
});
