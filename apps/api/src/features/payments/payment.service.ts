import type { PaymentStatus } from '@prisma/client';
import TEXTS from '../../i18n/index.js';
import { ErrorIdEnum } from '../../types/ErrorIdEnum.js';
import { AppError } from '../../utils/AppError.js';
import type { OrderDto } from '../orders/order.model.js';
import type { OrderChange, OrderDetails, OrderRepository } from '../orders/order.repository.js';
import { closeOrder, getCurrentPayment, isOverdue } from '../orders/order.rules.js';
import type { OrderService } from '../orders/order.service.js';
import type { PaymentOrderDto, SimulatedOutcome } from './payment.model.js';
import { createPaymentAttempt } from './payment.rules.js';

const { events } = TEXTS.orders;

export class PaymentService {
  constructor(
    private readonly orderRepository: OrderRepository,
    private readonly orderService: OrderService,
    private readonly isSimulated: boolean,
  ) {}

  async getPaymentOrder(token: string): Promise<PaymentOrderDto> {
    return this.toDto(await this.orderService.getOrderByToken(token));
  }

  retryPayment(token: string): Promise<PaymentOrderDto> {
    return this.changeOpenOrder(token, ['declined'], (order) => {
      const { attempt, method } = getCurrentPayment(order);
      return {
        newPayment: createPaymentAttempt({
          attempt: attempt + 1,
          method,
          amountInCents: order.totalInCents,
          isSimulated: this.isSimulated,
        }),
      };
    });
  }

  cancelPayment(token: string): Promise<PaymentOrderDto> {
    return this.changeOpenOrder(token, ['pending', 'declined'], () =>
      closeOrder('cancelled', events.cancelledByCustomer),
    );
  }

  async simulateOutcome(token: string, outcome: SimulatedOutcome): Promise<PaymentOrderDto> {
    if (!this.isSimulated) {
      throw new AppError(404, ErrorIdEnum.simulatorDisabled, TEXTS.payments.simulatorDisabled);
    }

    return this.changeOpenOrder(token, ['pending'], () => {
      if (outcome === 'expired') {
        return closeOrder('expired', events.expired);
      }
      if (outcome === 'declined') {
        return { payment: { status: 'declined' } };
      }
      return {
        order: { status: 'paid' },
        payment: { status: 'approved', paidAt: new Date() },
        event: { status: 'paid', message: events.paid, author: 'system' },
      };
    });
  }

  private async changeOpenOrder(
    token: string,
    allowedStatuses: PaymentStatus[],
    decide: (order: OrderDetails) => OrderChange,
  ): Promise<PaymentOrderDto> {
    const { id } = await this.orderService.getOrderByToken(token);
    const updated = await this.orderRepository.change(id, (order) => {
      const isOpen =
        order.status === 'awaiting_payment' &&
        !isOverdue(order) &&
        allowedStatuses.includes(getCurrentPayment(order).status);
      if (!isOpen) {
        throw new AppError(409, ErrorIdEnum.paymentClosed, TEXTS.payments.closed);
      }
      return decide(order);
    });
    return this.toDto(this.orderService.toDto(updated));
  }

  private toDto(order: OrderDto): PaymentOrderDto {
    const { number, items, subtotalInCents, shippingInCents, totalInCents, status, payment } = order;
    return {
      number,
      items,
      subtotalInCents,
      shippingInCents,
      totalInCents,
      status,
      payment,
      isSimulated: this.isSimulated,
    };
  }
}
