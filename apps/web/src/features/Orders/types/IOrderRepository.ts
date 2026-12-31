import type { TPaginated } from '../../../shared/types/TPaginated';
import type { TOrder, TOrderStatus } from './TOrder';

export type TGetOrdersParams = {
  search?: string;
  status?: TOrderStatus;
  page?: number;
  limit?: number;
};

export type TUpdateOrderStatusPayload = {
  status: TOrderStatus;
  message: string;
  carrier: string;
  trackingCode: string;
};

export interface IOrderRepository {
  getOrders(params: TGetOrdersParams): Promise<TPaginated<TOrder>>;
  getOrderById(id: string): Promise<TOrder>;
  updateOrderStatus(id: string, payload: TUpdateOrderStatusPayload): Promise<TOrder>;
}
