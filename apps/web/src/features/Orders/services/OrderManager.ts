import TEXTS from '@shared/i18n';
import type { TPaginated } from '../../../shared/types/TPaginated';
import type { IOrderRepository, TGetOrdersParams, TUpdateOrderStatusPayload } from '../types/IOrderRepository';
import type { TOrder } from '../types/TOrder';
import { canChangeStatus } from '../utils/orderTransitions';

export const ORDERS_PAGE_SIZE = 10;

export class OrderManager {
  constructor(private readonly repository: IOrderRepository) {}

  getOrders(params: TGetOrdersParams): Promise<TPaginated<TOrder>> {
    return this.repository.getOrders({
      ...params,
      page: params.page ?? 1,
      limit: params.limit ?? ORDERS_PAGE_SIZE,
    });
  }

  getOrderById(id: string): Promise<TOrder> {
    return this.repository.getOrderById(id);
  }

  async updateStatus(order: TOrder, payload: TUpdateOrderStatusPayload): Promise<TOrder> {
    if (!canChangeStatus(order, payload.status)) {
      throw new Error(TEXTS.adminOrders.errors.invalidTransition);
    }
    return this.repository.updateOrderStatus(order.id, {
      status: payload.status,
      message: payload.message.trim() || TEXTS.adminOrders.defaultMessages[payload.status],
      carrier: payload.carrier.trim(),
      trackingCode: payload.trackingCode.trim(),
    });
  }
}
