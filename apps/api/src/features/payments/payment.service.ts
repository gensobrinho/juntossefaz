import type { IncomingHttpHeaders } from 'node:http';
import type { OrderEventAuthor, Payment, PaymentStatus } from '@prisma/client';
import type {
  GatewayPaymentAction,
  GatewayPaymentStatus,
  PaymentAdapter,
} from '../../adapters/types.js';
import TEXTS from '../../i18n/index.js';
import { ErrorIdEnum } from '../../types/ErrorIdEnum.js';
import { AppError } from '../../utils/AppError.js';
import type { ImageService } from '../images/image.service.js';
import type { NotificationService } from '../notifications/notification.service.js';
import { toOrderDto } from '../orders/order.mapper.js';
import type { OrderChange, OrderDetails, OrderRepository } from '../orders/order.repository.js';
import { closeOrder, getCurrentPayment, isOverdue, requireOrder } from '../orders/order.rules.js';
import type { PaymentOrderDto, SimulatedOutcome } from './payment.model.js';
import { getStatusChange, isLateApproval } from './payment.rules.js';

const { events } = TEXTS.orders;
const EXPIRATION_BATCH = 50;

const SIMULATED_ACTIONS: Record<SimulatedOutcome, GatewayPaymentAction> = {
  approved: 'approve',
  declined: 'decline',
  expired: 'expire',
};

const isGatewayUnavailable = (error: unknown): boolean =>
  error instanceof AppError && error.id === ErrorIdEnum.gatewayUnavailable;

export class PaymentService {
  constructor(
    private readonly orderRepository: OrderRepository,
    private readonly paymentAdapter: PaymentAdapter,
    private readonly imageService: ImageService,
    private readonly notificationService: NotificationService,
    private readonly isSimulated: boolean,
  ) {}

  async getPaymentOrder(token: string): Promise<PaymentOrderDto> {
    return this.toDto(await this.findByToken(token));
  }

  async chargeNewOrder(orderId: string): Promise<void> {
    try {
      await this.charge(orderId);
    } catch (error) {
      if (!isGatewayUnavailable(error)) {
        throw error;
      }
    }
  }

  async retryPayment(token: string): Promise<PaymentOrderDto> {
    const { id } = await this.findByToken(token);
    await this.orderRepository.change(id, (order) => {
      const { attempt, method, status, gatewayId } = this.requireOpenPayment(order, [
        'pending',
        'declined',
      ]);
      if (status === 'pending') {
        if (gatewayId) {
          throw this.createClosedError();
        }
        return null;
      }
      return { newPayment: { attempt: attempt + 1, method, amountInCents: order.totalInCents } };
    });
    return this.toDto(await this.charge(id));
  }

  async cancelPayment(token: string): Promise<PaymentOrderDto> {
    const { id } = await this.findByToken(token);
    const updated = await this.orderRepository.change(id, (order) => {
      this.requireOpenPayment(order, ['pending', 'declined']);
      return this.releasePayment(order, events.cancelledByCustomer);
    });
    return this.toDto(updated);
  }

  async confirmPayment(token: string): Promise<PaymentOrderDto> {
    const { payment, gatewayId } = this.requireChargedPayment(await this.findByToken(token));
    await this.paymentAdapter.requestConfirmation({
      paymentId: gatewayId,
      amountInCents: payment.amountInCents,
    });
    return this.getPaymentOrder(token);
  }

  async simulateOutcome(token: string, outcome: SimulatedOutcome): Promise<PaymentOrderDto> {
    if (!this.isSimulated) {
      throw new AppError(404, ErrorIdEnum.simulatorDisabled, TEXTS.payments.simulatorDisabled);
    }

    const { id } = await this.findByToken(token);
    const updated = await this.changePaymentStatus(id, async (order) => {
      const { payment, gatewayId } = this.requireChargedPayment(order);
      const status = await this.paymentAdapter.runAction(gatewayId, SIMULATED_ACTIONS[outcome]);
      return getStatusChange(order, payment, status);
    });
    return this.toDto(updated);
  }

  async receiveWebhook(rawBody: Buffer, headers: IncomingHttpHeaders): Promise<void> {
    const event = this.paymentAdapter.readWebhook(rawBody, headers);
    if (await this.orderRepository.hasWebhookEvent(event.id)) {
      return;
    }

    await this.expireOverdueOrders();
    const found = await this.orderRepository.findByGatewayId(event.paymentId);
    if (!found) {
      throw new AppError(404, ErrorIdEnum.paymentNotFound, TEXTS.payments.notFound);
    }

    await this.changePaymentStatus(found.id, async (order) => {
      const payment = order.payments.find(({ gatewayId }) => gatewayId === event.paymentId)!;
      if (payment.amountInCents !== event.amountInCents) {
        throw new AppError(422, ErrorIdEnum.amountMismatch, TEXTS.payments.amountMismatch);
      }
      return isLateApproval(order, payment, event.status)
        ? this.refundLateApproval(order, payment)
        : getStatusChange(order, payment, event.status);
    });
    await this.orderRepository.saveWebhookEvent({
      id: event.id,
      gatewayId: event.paymentId,
      status: event.status,
    });
  }

  async releasePayment(
    order: OrderDetails,
    message: string,
    author?: OrderEventAuthor,
  ): Promise<OrderChange> {
    const payment = getCurrentPayment(order);
    if (payment.status === 'approved') {
      await this.runGatewayAction(payment, 'refund', 'refunded');
      return closeOrder('refunded', message, author);
    }
    if (payment.status === 'pending') {
      await this.runGatewayAction(payment, 'cancel', 'cancelled');
    }
    return closeOrder('cancelled', message, author);
  }

  async expireOverdueOrders(): Promise<number> {
    const ids = await this.orderRepository.findOverdueIds(new Date(), EXPIRATION_BATCH);
    const expired: Payment[] = [];

    for (const id of ids) {
      await this.orderRepository.change(id, (order) => {
        if (!isOverdue(order)) {
          return null;
        }
        expired.push(getCurrentPayment(order));
        return closeOrder('expired', events.expired);
      });
    }

    void this.expireAtGateway(expired);
    return expired.length;
  }

  private async changePaymentStatus(
    orderId: string,
    decide: (order: OrderDetails) => Promise<OrderChange | null>,
  ): Promise<OrderDetails> {
    let isNowPaid = false;
    const updated = await this.orderRepository.change(orderId, async (order) => {
      const change = await decide(order);
      isNowPaid = change?.order?.status === 'paid';
      return change;
    });
    if (isNowPaid) {
      void this.notificationService.sendOrderPaid(updated);
    }
    return updated;
  }

  private async expireAtGateway(payments: Payment[]): Promise<void> {
    for (const payment of payments.filter(({ status }) => status === 'pending')) {
      await this.runGatewayAction(payment, 'expire', 'expired').catch(() => undefined);
    }
  }

  private charge(orderId: string): Promise<OrderDetails> {
    return this.orderRepository.change(orderId, async (order) => {
      const payment = getCurrentPayment(order);
      if (
        order.status !== 'awaiting_payment' ||
        isOverdue(order) ||
        payment.status !== 'pending' ||
        payment.gatewayId
      ) {
        return null;
      }
      const { id, pixCode } = await this.paymentAdapter.createPayment({
        reference: payment.id,
        amountInCents: payment.amountInCents,
        method: payment.method,
      });
      return { payment: { gatewayId: id, pixCode } };
    });
  }

  private async refundLateApproval(order: OrderDetails, payment: Payment): Promise<OrderChange> {
    await this.runGatewayAction(payment, 'refund', 'refunded');
    return {
      paymentId: payment.id,
      payment: { status: 'refunded' },
      event: { status: order.status, message: events.lateRefund, author: 'system' },
    };
  }

  private async runGatewayAction(
    payment: Payment,
    action: GatewayPaymentAction,
    expected: GatewayPaymentStatus,
  ): Promise<void> {
    if (!payment.gatewayId) {
      return;
    }
    const status = await this.paymentAdapter.runAction(payment.gatewayId, action);
    if (status !== expected) {
      console.error(
        TEXTS.payments.log.gatewayFailed,
        TEXTS.payments.log.unexpectedStatus(status),
      );
      throw new AppError(
        502,
        ErrorIdEnum.gatewayUnavailable,
        TEXTS.payments.gatewayUnavailable,
      );
    }
  }

  private async findByToken(token: string): Promise<OrderDetails> {
    await this.expireOverdueOrders();
    return requireOrder(await this.orderRepository.findByToken(token));
  }

  private requireOpenPayment(order: OrderDetails, allowed: PaymentStatus[]): Payment {
    const payment = getCurrentPayment(order);
    const isOpen =
      order.status === 'awaiting_payment' && !isOverdue(order) && allowed.includes(payment.status);
    if (!isOpen) {
      throw this.createClosedError();
    }
    return payment;
  }

  private requireChargedPayment(order: OrderDetails): { payment: Payment; gatewayId: string } {
    const payment = this.requireOpenPayment(order, ['pending']);
    if (!payment.gatewayId) {
      throw this.createClosedError();
    }
    return { payment, gatewayId: payment.gatewayId };
  }

  private createClosedError(): AppError {
    return new AppError(409, ErrorIdEnum.paymentClosed, TEXTS.payments.closed);
  }

  private toDto(order: OrderDetails): PaymentOrderDto {
    const { address, carrier, trackingCode, history, ...dto } = toOrderDto(
      order,
      this.imageService,
    );
    return {
      number: dto.number,
      items: dto.items,
      subtotalInCents: dto.subtotalInCents,
      shippingInCents: dto.shippingInCents,
      totalInCents: dto.totalInCents,
      status: dto.status,
      payment: dto.payment,
      createdAt: dto.createdAt,
      delivery: {
        district: address.district,
        city: address.city,
        state: address.state,
        carrier,
        trackingCode,
      },
      history: history.map(({ id, status, message, createdAt }) => ({
        id,
        status,
        message,
        createdAt,
      })),
      isSimulated: this.isSimulated,
    };
  }
}
