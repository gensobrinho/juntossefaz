import { beforeEach, describe, expect, it } from '@jest/globals';
import { orderMockStore, readOrders } from '../../../Orders/mocks/order-responses.mock';
import { productMockStore } from '../../../Products/mocks/product-responses.mock';
import { mockCreateOrder } from '../../mocks/checkout-responses.mock';
import type { TCreateOrderPayload } from '../../types/ICheckoutRepository';

const PAYLOAD: TCreateOrderPayload = {
  idempotencyKey: 'key-1',
  customer: { name: 'Ana Exemplo', email: 'ana@exemplo.com', phone: '11900000000', document: '11144477735' },
  address: {
    zipCode: '01001000', street: 'Rua Central', number: '10', complement: '', district: 'Centro', city: 'São Paulo', state: 'SP',
  },
  items: [{ productId: 'prod-1', quantity: 1 }],
  paymentMethod: 'pix',
};

const getStock = () => productMockStore.read()[0].stock;

describe('mockCreateOrder', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('should return the same order for a repeated idempotency key', async () => {
    const stock = getStock();
    const first = await mockCreateOrder(PAYLOAD);
    const second = await mockCreateOrder(PAYLOAD);
    expect(second).toEqual(first);
    expect(getStock()).toBe(stock - 1);
  });

  it('should cancel an expired order and give the stock back once', async () => {
    const stock = getStock();
    const { number } = await mockCreateOrder(PAYLOAD);
    orderMockStore.write(orderMockStore.read().map((order) => (
      order.number === number
        ? { ...order, payment: { ...order.payment, expiresAt: new Date(0).toISOString() } }
        : order
    )));

    readOrders();
    const order = readOrders().find((item) => item.number === number);
    expect(order).toMatchObject({ status: 'cancelled', payment: { status: 'expired' } });
    expect(getStock()).toBe(stock);
  });
});
