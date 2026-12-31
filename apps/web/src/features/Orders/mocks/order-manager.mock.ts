import { jest } from '@jest/globals';
import type { IOrderRepository } from '../types/IOrderRepository';

export function createOrderManagerMocks() {
  const repository = {
    getOrders: jest.fn<IOrderRepository['getOrders']>(),
    getOrderById: jest.fn<IOrderRepository['getOrderById']>(),
    updateOrderStatus: jest.fn<IOrderRepository['updateOrderStatus']>(),
  } satisfies jest.Mocked<IOrderRepository>;
  return { repository };
}
