import { describe, expect, it } from '@jest/globals';
import { validateCard } from '../../utils/validateCard';

const NOW = new Date(2026, 11, 31);
const CARD = { cardNumber: '4242 4242 4242 4242', cardHolder: 'Ana Exemplo', cardExpiry: '12/26', cardCode: '123' };

describe('validateCard', () => {
  it('should accept a test card until the end of its month', () => {
    expect(validateCard(CARD, NOW)).toEqual({});
    expect(validateCard(CARD, new Date(2027, 0, 1))).toHaveProperty('cardExpiry');
  });

  it.each([
    ['cardNumber', '5555 5555 5555 4444'],
    ['cardHolder', ' '],
    ['cardExpiry', '13/30'],
    ['cardExpiry', '11/26'],
    ['cardExpiry', '1'],
    ['cardCode', '12'],
  ])('should refuse %s with "%s"', (field, value) => {
    expect(Object.keys(validateCard({ ...CARD, [field]: value }, NOW))).toEqual([field]);
  });
});
