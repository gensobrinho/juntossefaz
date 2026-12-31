import { createMockStore, MockApiError, mockResponse } from '../../../shared/mocks/mockApi';
import { normalizeText } from '../../../shared/utils/format';
import { paginate } from '../../../shared/utils/paginate';
import { productMockStore } from '../../Products/mocks/product-responses.mock';
import type { TGetOrdersParams, TUpdateOrderStatusPayload } from '../types/IOrderRepository';
import type { TOrder, TOrderEvent, TOrderStatus } from '../types/TOrder';
import { canChangeStatus } from '../utils/orderTransitions';
import { createOrderSeed } from './orders.mock';

export const orderMockStore = createMockStore<TOrder[]>('orders', createOrderSeed);

export function createOrderEvent(
  status: TOrderStatus,
  message: string,
  author: TOrderEvent['author'] = 'system',
): TOrderEvent {
  return {
    id: `event-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    status,
    message,
    author,
    createdAt: new Date().toISOString(),
  };
}

export function moveStock(order: Pick<TOrder, 'items'>, direction: 1 | -1) {
  productMockStore.write(productMockStore.read().map((product) => {
    const item = order.items.find((line) => line.productId === product.id);
    return item ? { ...product, stock: product.stock + direction * item.quantity } : product;
  }));
}

export function readOrders(): TOrder[] {
  const now = Date.now();
  let hasExpired = false;
  const orders = orderMockStore.read().map((order) => {
    const isOpen = order.payment.status === 'pending' || order.payment.status === 'declined';
    if (order.status !== 'awaiting_payment' || !isOpen || Date.parse(order.payment.expiresAt) > now) {
      return order;
    }
    hasExpired = true;
    moveStock(order, 1);
    return {
      ...order,
      status: 'cancelled' as const,
      payment: { ...order.payment, status: 'expired' as const },
      history: [...order.history, createOrderEvent('cancelled', 'O prazo de pagamento terminou.')],
    };
  });
  if (hasExpired) {
    orderMockStore.write(orders);
  }
  return orders;
}

export function requireOrder(order: TOrder | undefined): TOrder {
  if (!order) {
    throw new MockApiError(404, 'order_not_found', 'Pedido não encontrado.');
  }
  return order;
}

export function saveOrder(updated: TOrder) {
  orderMockStore.write(readOrders().map((order) => (order.id === updated.id ? updated : order)));
}

export async function mockGetOrders(params: TGetOrdersParams) {
  const search = normalizeText(params.search ?? '').replace(/^#/, '');
  const orders = readOrders()
    .filter((order) => !params.status || order.status === params.status)
    .filter((order) => !search
      || normalizeText(`${order.number} ${order.customer.name} ${order.customer.email}`).includes(search))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return mockResponse(paginate(orders, params.page ?? 1, params.limit ?? 10));
}

export async function mockGetOrderById(id: string) {
  return mockResponse(requireOrder(readOrders().find((order) => order.id === id)));
}

export async function mockUpdateOrderStatus(id: string, payload: TUpdateOrderStatusPayload) {
  const order = requireOrder(readOrders().find((item) => item.id === id));
  if (!canChangeStatus(order, payload.status)) {
    throw new MockApiError(409, 'invalid_transition', 'O pedido já tinha mudado de etapa. Confira a situação atual.');
  }

  const isCancelling = payload.status === 'cancelled';
  if (isCancelling) {
    moveStock(order, 1);
  }
  const wasPaid = order.payment.status === 'approved';
  const updated: TOrder = {
    ...order,
    status: payload.status,
    carrier: payload.carrier || order.carrier,
    trackingCode: payload.trackingCode || order.trackingCode,
    payment: isCancelling
      ? { ...order.payment, status: wasPaid ? 'refunded' : 'cancelled' }
      : order.payment,
    history: [...order.history, createOrderEvent(payload.status, payload.message, 'admin')],
  };
  saveOrder(updated);
  return mockResponse(updated);
}
