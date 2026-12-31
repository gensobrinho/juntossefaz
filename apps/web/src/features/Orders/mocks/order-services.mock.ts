import { jest } from '@jest/globals';
import { OrderManager } from '../services/OrderManager';
import { mockGetOrderById, mockGetOrders, mockUpdateOrderStatus } from './order-responses.mock';

jest.mock('../services', () => ({
  __esModule: true,
  default: new OrderManager({
    getOrders: mockGetOrders,
    getOrderById: mockGetOrderById,
    updateOrderStatus: mockUpdateOrderStatus,
  }),
}));
