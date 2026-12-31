import { ORDER_API, type DemoApi } from '@shared/api';
import type { TPaginated } from '../../../shared/types/TPaginated';
import type { IOrderRepository, TGetOrdersParams, TUpdateOrderStatusPayload } from '../types/IOrderRepository';
import type { TOrder } from '../types/TOrder';

const { ENTRY_POINTS } = ORDER_API;

export class OrderRepository implements IOrderRepository {
  constructor(private readonly api: DemoApi) {}

  async getOrders(params: TGetOrdersParams) {
    const response = await this.api.get<TPaginated<TOrder>>(ENTRY_POINTS.ADMIN_ORDERS, { params });
    return response.data;
  }

  async getOrderById(id: string) {
    const response = await this.api.get<TOrder>(`${ENTRY_POINTS.ADMIN_ORDERS}/${encodeURIComponent(id)}`);
    return response.data;
  }

  async updateOrderStatus(id: string, payload: TUpdateOrderStatusPayload) {
    const response = await this.api.patch<TOrder>(
      `${ENTRY_POINTS.ADMIN_ORDERS}/${encodeURIComponent(id)}/status`, payload,
    );
    return response.data;
  }
}
