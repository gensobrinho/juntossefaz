import { jest } from '@jest/globals';
import { CheckoutManager } from '../services/CheckoutManager';
import { mockCreateOrder, mockGetShipping } from './checkout-responses.mock';

jest.mock('../services', () => ({
  __esModule: true,
  default: new CheckoutManager({
    getShippingInCents: mockGetShipping,
    createOrder: mockCreateOrder,
  }),
}));
