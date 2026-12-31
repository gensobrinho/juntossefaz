import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import type { ImageService } from '../../../images/image.service.js';
import { createNotificationServiceMock } from '../../../notifications/__tests__/mocks/notification-service.mock.js';
import { createOrderRepositoryMock } from '../../../orders/__tests__/mocks/order-repository.mock.js';
import { createOrderEntity } from '../../../orders/__tests__/mocks/order-test-data.mock.js';
import { PaymentService } from '../../payment.service.js';
import { createPaymentAdapterMock, GATEWAY_ERROR } from '../mocks/payment-adapter.mock.js';

const imageService = { toPublicUrl: (path: string) => path } as ImageService;
const CLOSED = { statusCode: 409, id: 'payment_closed' };
const BODY = Buffer.from('{}');
const HEADERS = { 'x-assinatura': 'assinatura' };

function createService(order = createOrderEntity(), isSimulated = true) {
  const mocks = createOrderRepositoryMock(order);
  const adapter = createPaymentAdapterMock();
  const notifications = createNotificationServiceMock();
  const service = new PaymentService(
    mocks.repository,
    adapter,
    imageService,
    notifications,
    isSimulated,
  );
  return { ...mocks, adapter, notifications, service };
}

const createUncharged = () => {
  const order = createOrderEntity();
  order.payments[0].gatewayId = null;
  return order;
};

describe('PaymentService', () => {
  beforeEach(() => {
    jest.spyOn(console, 'error').mockImplementation(() => undefined);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('should not expose customer data in the public link', async () => {
    const entity = createOrderEntity('shipped', 'approved');
    entity.events = [
      {
        id: 'event-1',
        orderId: 'order-1',
        status: 'shipped',
        message: 'Enviado.',
        author: 'admin',
        createdAt: new Date('2026-01-02T00:00:00.000Z'),
      },
    ];
    const order = await createService(entity).service.getPaymentOrder('token-1');
    expect(order.delivery).toEqual({
      district: 'Centro',
      city: 'São Paulo',
      state: 'SP',
      carrier: '',
      trackingCode: '',
    });
    expect(order.history).toEqual([
      {
        id: 'event-1',
        status: 'shipped',
        message: 'Enviado.',
        createdAt: '2026-01-02T00:00:00.000Z',
      },
    ]);
    expect(JSON.stringify(order)).not.toMatch(/Ana Exemplo|ana@exemplo|11900000000|Rua Central|01001000/);
    expect(order).not.toHaveProperty('customer');
    expect(order).not.toHaveProperty('address');
    expect(JSON.stringify(order)).not.toContain('11144477735');
  });

  it('should charge once and save the gateway data', async () => {
    const { service, adapter, changes } = createService(createUncharged());
    await service.chargeNewOrder('order-1');
    expect(adapter.createPayment).toHaveBeenCalledWith({
      reference: 'payment-1',
      amountInCents: 3990,
      method: 'pix',
    });
    expect(changes).toEqual([{ payment: { gatewayId: 'gateway-2', pixCode: 'PIX' } }]);

    const charged = createService();
    await charged.service.chargeNewOrder('order-1');
    expect(charged.adapter.createPayment).not.toHaveBeenCalled();
  });

  it('should create a new attempt without changing the deadline', async () => {
    const { service, changes } = createService(createOrderEntity('awaiting_payment', 'declined'));
    await service.retryPayment('token-1');
    expect(changes[0]).toEqual({ newPayment: { attempt: 2, method: 'pix', amountInCents: 3990 } });
  });

  it('should reuse the attempt that was never charged', async () => {
    const { service, changes, adapter } = createService(createUncharged());
    await service.retryPayment('token-1');
    expect(changes[0]).toBeNull();
    expect(adapter.createPayment).toHaveBeenCalledTimes(1);
  });

  it('should not retry a payment waiting for the customer', async () => {
    await expect(createService().service.retryPayment('token-1')).rejects.toMatchObject(CLOSED);
  });

  it('should cancel at the gateway before returning the stock', async () => {
    const { service, changes, adapter } = createService();
    await service.cancelPayment('token-1');
    expect(adapter.runAction).toHaveBeenCalledWith('gateway-1', 'cancel');
    expect(changes[0]).toMatchObject({ payment: { status: 'cancelled' }, shouldRestock: true });

    adapter.runAction.mockRejectedValue(GATEWAY_ERROR);
    await expect(service.cancelPayment('token-1')).rejects.toBe(GATEWAY_ERROR);
    expect(changes).toHaveLength(1);
  });

  it('should follow the status answered by the gateway', async () => {
    const { service, changes, adapter, notifications } = createService();
    await service.simulateOutcome('token-1', 'approved');
    expect(notifications.sendOrderPaid).toHaveBeenCalledTimes(1);
    expect(adapter.runAction).toHaveBeenCalledWith('gateway-1', 'approve');
    expect(changes[0]).toMatchObject({ order: { status: 'paid' }, payment: { status: 'approved' } });

    adapter.runAction.mockResolvedValue('declined');
    await service.simulateOutcome('token-1', 'approved');
    expect(changes[1]).toEqual({ payment: { status: 'declined' } });
    expect(notifications.sendOrderPaid).toHaveBeenCalledTimes(1);

    adapter.runAction.mockRejectedValue(GATEWAY_ERROR);
    await expect(service.simulateOutcome('token-1', 'approved')).rejects.toBe(GATEWAY_ERROR);
    expect(changes).toHaveLength(2);
  });

  it('should leave the approval to the webhook when the customer says it is paid', async () => {
    const { service, repository, adapter } = createService(createOrderEntity(), false);
    await service.confirmPayment('token-1');
    expect(adapter.requestConfirmation).toHaveBeenCalledWith({
      paymentId: 'gateway-1',
      amountInCents: 3990,
    });
    expect(repository.change).not.toHaveBeenCalled();

    adapter.requestConfirmation.mockRejectedValue(GATEWAY_ERROR);
    await expect(service.confirmPayment('token-1')).rejects.toBe(GATEWAY_ERROR);
  });

  it.each([
    ['cancelled', createOrderEntity('cancelled', 'cancelled')],
    ['already approved', createOrderEntity('paid', 'approved')],
    ['declined', createOrderEntity('awaiting_payment', 'declined')],
    ['overdue', createOrderEntity('awaiting_payment', 'pending', new Date(0))],
    ['not charged yet', createUncharged()],
  ])('should not approve a payment that is %s', async (_case, order) => {
    const { service, changes, adapter } = createService(order);
    await expect(service.simulateOutcome('token-1', 'approved')).rejects.toMatchObject(CLOSED);
    await expect(service.confirmPayment('token-1')).rejects.toMatchObject(CLOSED);
    expect(adapter.runAction).not.toHaveBeenCalled();
    expect(adapter.requestConfirmation).not.toHaveBeenCalled();
    expect(changes).toEqual([]);
  });

  it('should refuse any simulation when the simulator is off', async () => {
    const { service, repository, adapter } = createService(createOrderEntity(), false);
    await expect(service.simulateOutcome('token-1', 'approved')).rejects.toMatchObject({
      statusCode: 404,
      id: 'simulator_disabled',
    });
    expect(repository.change).not.toHaveBeenCalled();
    expect(adapter.runAction).not.toHaveBeenCalled();
  });

  it('should expire only orders that are still overdue when locked', async () => {
    const overdue = createService(createOrderEntity('awaiting_payment', 'pending', new Date(0)));
    overdue.repository.findOverdueIds.mockResolvedValue(['order-1']);
    overdue.adapter.runAction.mockRejectedValue(GATEWAY_ERROR);
    await expect(overdue.service.expireOverdueOrders()).resolves.toBe(1);
    expect(overdue.changes[0]).toMatchObject({ payment: { status: 'expired' }, shouldRestock: true });
    expect(overdue.adapter.runAction).toHaveBeenCalledWith('gateway-1', 'expire');

    const paid = createService(createOrderEntity('paid', 'approved', new Date(0)));
    paid.repository.findOverdueIds.mockResolvedValue(['order-1']);
    await expect(paid.service.expireOverdueOrders()).resolves.toBe(0);
    expect(paid.changes).toEqual([null]);
  });

  describe('webhook', () => {
    const EVENT = { id: 'evt-1', paymentId: 'gateway-1', status: 'approved', amountInCents: 3990 } as const;

    it('should approve the order and remember the event', async () => {
      const { service, changes, adapter, repository } = createService();
      adapter.readWebhook.mockReturnValue(EVENT);
      await service.receiveWebhook(BODY, HEADERS);
      expect(adapter.readWebhook).toHaveBeenCalledWith(BODY, HEADERS);
      expect(changes[0]).toMatchObject({ order: { status: 'paid' } });
      expect(repository.saveWebhookEvent).toHaveBeenCalledWith({
        id: 'evt-1',
        gatewayId: 'gateway-1',
        status: 'approved',
      });
    });

    it('should ignore an event already received', async () => {
      const { service, repository, adapter } = createService();
      adapter.readWebhook.mockReturnValue(EVENT);
      repository.hasWebhookEvent.mockResolvedValue(true);
      await service.receiveWebhook(BODY, HEADERS);
      expect(repository.change).not.toHaveBeenCalled();
    });

    it('should refuse a different amount without remembering the event', async () => {
      const { service, changes, repository, adapter } = createService();
      adapter.readWebhook.mockReturnValue({ ...EVENT, amountInCents: 1 });
      await expect(service.receiveWebhook(BODY, HEADERS)).rejects.toMatchObject({ id: 'amount_mismatch' });
      expect(changes).toEqual([]);
      expect(repository.saveWebhookEvent).not.toHaveBeenCalled();
    });

    it('should refund an approval received after the order was closed', async () => {
      const { service, changes, adapter, notifications } = createService(
        createOrderEntity('cancelled', 'expired'),
      );
      adapter.readWebhook.mockReturnValue(EVENT);
      await service.receiveWebhook(BODY, HEADERS);
      expect(notifications.sendOrderPaid).not.toHaveBeenCalled();
      expect(adapter.runAction).toHaveBeenCalledWith('gateway-1', 'refund');
      expect(changes[0]).toMatchObject({ payment: { status: 'refunded' }, event: { status: 'cancelled' } });
      expect(changes[0]).not.toHaveProperty('order');
    });

    it('should refund an approval of an old attempt and keep the current one', async () => {
      const order = createOrderEntity('awaiting_payment', 'declined');
      order.payments.push({ ...order.payments[0], id: 'payment-2', attempt: 2, status: 'pending', gatewayId: 'gateway-2' });
      const { service, changes, adapter } = createService(order);
      adapter.readWebhook.mockReturnValue(EVENT);
      await service.receiveWebhook(BODY, HEADERS);
      expect(changes[0]).toMatchObject({ paymentId: 'payment-1', payment: { status: 'refunded' } });
    });

    it.each(['declined', 'expired', 'cancelled', 'approved', 'pending'] as const)(
      'should not change a paid order when it receives %s',
      async (status) => {
        const { service, changes, adapter, notifications } = createService(
          createOrderEntity('paid', 'approved'),
        );
        adapter.readWebhook.mockReturnValue({ ...EVENT, status });
        await service.receiveWebhook(BODY, HEADERS);
        expect(notifications.sendOrderPaid).not.toHaveBeenCalled();
        expect(changes).toEqual([null]);
        expect(adapter.runAction).not.toHaveBeenCalled();
      },
    );

    it('should tell when the payment does not exist', async () => {
      const { service, repository, adapter } = createService();
      adapter.readWebhook.mockReturnValue(EVENT);
      repository.findByGatewayId.mockResolvedValue(null);
      await expect(service.receiveWebhook(BODY, HEADERS)).rejects.toMatchObject({ statusCode: 404 });
    });
  });
});
