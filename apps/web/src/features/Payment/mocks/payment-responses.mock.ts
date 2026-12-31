import { MockApiError, mockResponse } from '../../../shared/mocks/mockApi';
import { createOrderEvent, moveStock, readOrders, requireOrder, saveOrder } from '../../Orders/mocks/order-responses.mock';
import { createMockPayment } from '../../Orders/mocks/orders.mock';
import type { TOrder } from '../../Orders/types/TOrder';
import type { TPaymentOrder, TSimulatedOutcome } from '../types/IPaymentRepository';

const findByToken = (token: string) =>
  requireOrder(readOrders().find((order) => order.trackingToken === token));

const toPaymentOrder = (order: TOrder): TPaymentOrder => ({
  number: order.number,
  items: order.items,
  subtotalInCents: order.subtotalInCents,
  shippingInCents: order.shippingInCents,
  totalInCents: order.totalInCents,
  status: order.status,
  payment: order.payment,
  createdAt: order.createdAt,
  delivery: {
    district: order.address.district,
    city: order.address.city,
    state: order.address.state,
    carrier: order.carrier,
    trackingCode: order.trackingCode,
  },
  history: order.history.map(({ id, status, message, createdAt }) => ({ id, status, message, createdAt })),
  isSimulated: true,
});

function requirePending(order: TOrder) {
  if (order.status !== 'awaiting_payment' || order.payment.status !== 'pending') {
    throw new MockApiError(409, 'payment_closed', 'Este pagamento já foi encerrado.');
  }
}

function closeOrder(order: TOrder, status: 'expired' | 'cancelled', message: string): TOrder {
  moveStock(order, 1);
  return {
    ...order,
    status: 'cancelled',
    payment: { ...order.payment, status },
    history: [...order.history, createOrderEvent('cancelled', message)],
  };
}

function save(order: TOrder) {
  saveOrder(order);
  return mockResponse(toPaymentOrder(order));
}

export async function mockGetPaymentOrder(token: string) {
  return mockResponse(toPaymentOrder(findByToken(token)));
}

export async function mockRetryPayment(token: string) {
  const order = findByToken(token);
  if (order.status !== 'awaiting_payment' || order.payment.status !== 'declined') {
    throw new MockApiError(409, 'payment_closed', 'Este pagamento já foi encerrado.');
  }
  return save({
    ...order,
    payment: {
      ...createMockPayment(order.payment.method, order.totalInCents),
      expiresAt: order.payment.expiresAt,
    },
  });
}

export async function mockCancelPayment(token: string) {
  const order = findByToken(token);
  if (order.status !== 'awaiting_payment') {
    throw new MockApiError(409, 'payment_closed', 'Este pagamento já foi encerrado.');
  }
  return save(closeOrder(order, 'cancelled', 'Compra cancelada pelo cliente.'));
}

export async function mockSimulateOutcome(token: string, outcome: TSimulatedOutcome) {
  const order = findByToken(token);
  requirePending(order);

  if (outcome === 'expired') {
    return save(closeOrder(order, 'expired', 'O prazo de pagamento terminou.'));
  }
  if (outcome === 'declined') {
    return save({ ...order, payment: { ...order.payment, status: 'declined' } });
  }
  return save({
    ...order,
    status: 'paid',
    payment: { ...order.payment, status: 'approved', paidAt: new Date().toISOString() },
    history: [...order.history, createOrderEvent('paid', 'Pagamento confirmado.')],
  });
}
