import { mockGetOrderById, mockGetOrders, mockUpdateOrderStatus } from '../mocks/order-responses.mock';
import type { IOrderRepository, TGetOrdersParams, TUpdateOrderStatusPayload } from '../types/IOrderRepository';

export class OrderRepository implements IOrderRepository {
  getOrders(params: TGetOrdersParams) {
    return mockGetOrders(params);
  }

  getOrderById(id: string) {
    return mockGetOrderById(id);
  }

  updateOrderStatus(id: string, payload: TUpdateOrderStatusPayload) {
    return mockUpdateOrderStatus(id, payload);
  }
}
