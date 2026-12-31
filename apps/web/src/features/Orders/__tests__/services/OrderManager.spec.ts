import { beforeEach, describe, expect, it } from '@jest/globals';
import { createOrderManagerMocks } from '../../mocks/order-manager.mock';
import { createOrderSeed } from '../../mocks/orders.mock';
import { OrderManager } from '../../services/OrderManager';
import type { TOrder, TOrderStatus } from '../../types/TOrder';

const ORDERS = createOrderSeed();
const findOrder = (status: TOrderStatus) => ORDERS.find((order) => order.status === status) as TOrder;
const createPayload = (status: TOrderStatus) => ({ status, message: '', carrier: '', trackingCode: '' });

describe('OrderManager', () => {
  let manager: OrderManager;
  let mocks: ReturnType<typeof createOrderManagerMocks>;

  beforeEach(() => {
    mocks = createOrderManagerMocks();
    manager = new OrderManager(mocks.repository);
  });

  it('should advance a paid order using the default message', async () => {
    const order = findOrder('paid');
    await manager.updateStatus(order, createPayload('preparing'));
    expect(mocks.repository.updateOrderStatus).toHaveBeenCalledWith(
      order.id,
      expect.objectContaining({ status: 'preparing', message: 'Pedido em preparação.' }),
    );
  });

  it.each([
    ['awaiting_payment', 'paid'],
    ['awaiting_payment', 'preparing'],
    ['paid', 'shipped'],
    ['shipped', 'cancelled'],
    ['completed', 'preparing'],
    ['cancelled', 'preparing'],
  ] as const)('should not allow an order to go from %s to %s', async (from, to) => {
    await expect(manager.updateStatus(findOrder(from), createPayload(to))).rejects.toThrow();
    expect(mocks.repository.updateOrderStatus).not.toHaveBeenCalled();
  });

  it('should allow cancelling before shipping', async () => {
    await manager.updateStatus(findOrder('preparing'), createPayload('cancelled'));
    expect(mocks.repository.updateOrderStatus).toHaveBeenCalledTimes(1);
  });
});
