import type { Payment } from '@prisma/client';
import type { GatewayPaymentStatus } from '../../adapters/types.js';
import TEXTS from '../../i18n/index.js';
import type { OrderChange, OrderDetails } from '../orders/order.repository.js';
import { canCancel, closeOrder, getCurrentPayment } from '../orders/order.rules.js';

const { events } = TEXTS.orders;

const CLOSE_MESSAGES = {
  expired: events.expired,
  cancelled: events.cancelledByGateway,
} as const;

export const isPaymentOpen = (order: OrderDetails, payment: Payment): boolean =>
  order.status === 'awaiting_payment' &&
  payment.id === getCurrentPayment(order).id &&
  (payment.status === 'pending' || payment.status === 'declined');

export const isLateApproval = (
  order: OrderDetails,
  payment: Payment,
  status: GatewayPaymentStatus,
): boolean =>
  status === 'approved' &&
  !isPaymentOpen(order, payment) &&
  payment.status !== 'approved' &&
  payment.status !== 'refunded';

export function getStatusChange(
  order: OrderDetails,
  payment: Payment,
  status: GatewayPaymentStatus,
): OrderChange | null {
  if (status === 'refunded' && payment.status === 'approved') {
    return canCancel(order)
      ? closeOrder('refunded', events.refundedByGateway)
      : {
          paymentId: payment.id,
          payment: { status },
          event: { status: order.status, message: events.refundedByGateway, author: 'system' },
        };
  }
  if (!isPaymentOpen(order, payment)) {
    return null;
  }

  switch (status) {
    case 'approved':
      return {
        order: { status: 'paid' },
        payment: { status, paidAt: new Date() },
        event: { status: 'paid', message: events.paid, author: 'system' },
      };
    case 'declined':
      return { payment: { status } };
    case 'expired':
    case 'cancelled':
      return closeOrder(status, CLOSE_MESSAGES[status]);
    default:
      return null;
  }
}
