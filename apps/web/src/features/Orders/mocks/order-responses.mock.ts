import { createMockStore, MockApiError } from '../../../shared/mocks/mockApi';
import { productMockStore } from '../../Products/mocks/product-responses.mock';
import type { TOrder, TOrderEvent, TOrderStatus } from '../types/TOrder';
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
