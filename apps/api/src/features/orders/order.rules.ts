import type { OrderEventAuthor, OrderStatus } from '@prisma/client';
import TEXTS from '../../i18n/index.js';
import { ErrorIdEnum } from '../../types/ErrorIdEnum.js';
import { AppError } from '../../utils/AppError.js';
import type { OrderChange, OrderDetails } from './order.repository.js';

export const SHIPPING_IN_CENTS = 1990;
export const PAYMENT_DEADLINE_IN_MS = 30 * 60 * 1000;

const NEXT_STATUS: Partial<Record<OrderStatus, OrderStatus>> = {
  paid: 'preparing',
  preparing: 'shipped',
  shipped: 'completed',
};

const CANCELLABLE: OrderStatus[] = ['awaiting_payment', 'paid', 'preparing'];

export function requireOrder(order: OrderDetails | null): OrderDetails {
  if (!order) {
    throw new AppError(404, ErrorIdEnum.orderNotFound, TEXTS.orders.notFound);
  }
  return order;
}

export const getCurrentPayment = (order: OrderDetails) => order.payments[order.payments.length - 1];

export const isOverdue = (order: OrderDetails, now = new Date()): boolean =>
  order.status === 'awaiting_payment' && order.expiresAt <= now;

export const canCancel = (order: OrderDetails): boolean => CANCELLABLE.includes(order.status);

export const canAdvance = (order: OrderDetails, status: OrderStatus): boolean =>
  getCurrentPayment(order).status === 'approved' && NEXT_STATUS[order.status] === status;

export const closeOrder = (
  paymentStatus: 'expired' | 'cancelled' | 'refunded',
  message: string,
  author: OrderEventAuthor = 'system',
): OrderChange => ({
  order: { status: 'cancelled' },
  payment: { status: paymentStatus },
  event: { status: 'cancelled', message, author },
  shouldRestock: true,
});
