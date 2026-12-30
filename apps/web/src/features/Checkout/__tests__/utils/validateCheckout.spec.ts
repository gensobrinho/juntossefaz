import { describe, expect, it } from '@jest/globals';
import { EMPTY_CHECKOUT_FORM, type TCheckoutForm } from '../../types/TCheckoutForm';
import { validateCheckout } from '../../utils/validateCheckout';

const VALID_FORM: TCheckoutForm = {
  name: 'Ana Exemplo',
  email: 'ana@exemplo.com',
  phone: '(11) 90000-0000',
  document: '111.444.777-35',
  zipCode: '01001-000',
  street: 'Rua Central',
  number: '10',
  complement: '',
  district: 'Centro',
  city: 'São Paulo',
  state: 'SP',
  paymentMethod: 'pix',
};

describe('validateCheckout', () => {
  it('should accept a complete form, with an optional complement', () => {
    expect(validateCheckout(VALID_FORM)).toEqual({});
  });

  it('should report every required field when the form is empty', () => {
    expect(Object.keys(validateCheckout(EMPTY_CHECKOUT_FORM)).sort()).toEqual([
      'city', 'district', 'document', 'email', 'name', 'number', 'phone', 'state', 'street', 'zipCode',
    ]);
  });

  it.each([
    ['document', '111.444.777-36'],
    ['document', '111.111.111-11'],
    ['email', 'ana@exemplo'],
    ['name', 'Ana'],
    ['zipCode', '0100'],
  ] as const)('should reject %s "%s"', (field, value) => {
    expect(validateCheckout({ ...VALID_FORM, [field]: value })).toHaveProperty(field);
  });
});
