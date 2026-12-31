import { describe, expect, it } from '@jest/globals';
import type { Product } from '@prisma/client';
import type { ImageService } from '../../../images/image.service.js';
import { PRODUCT_ENTITY } from '../../../products/__tests__/mocks/product-test-data.mock.js';
import { createOrderSchema, idempotencyKeySchema } from '../../order.model.js';
import { createNotificationServiceMock } from '../../../notifications/__tests__/mocks/notification-service.mock.js';
import { createPaymentAdapterMock, GATEWAY_ERROR } from '../../../payments/__tests__/mocks/payment-adapter.mock.js';
import { PaymentService } from '../../../payments/payment.service.js';
import { OrderService } from '../../order.service.js';
import { createOrderRepositoryMock } from '../mocks/order-repository.mock.js';
import { createOrderEntity, IDEMPOTENCY_KEY, ORDER_INPUT } from '../mocks/order-test-data.mock.js';

const imageService = { toPublicUrl: (path: string) => path } as ImageService;

function createService(order = createOrderEntity(), products: Product[] = [PRODUCT_ENTITY]) {
  const mocks = createOrderRepositoryMock(order, products);
  const adapter = createPaymentAdapterMock();
  const notifications = createNotificationServiceMock();
  const paymentService = new PaymentService(
    mocks.repository,
    adapter,
    imageService,
    notifications,
    true,
  );
  const service = new OrderService(
    mocks.repository,
    imageService,
    paymentService,
    notifications,
  );
  return { ...mocks, adapter, notifications, service };
}

const PAYLOAD = { message: 'Mensagem', carrier: 'Correios', trackingCode: 'AB1' };

describe('OrderService', () => {
  it('should build the order with the prices stored in the database', async () => {
    const { service, repository } = createService();
    await expect(service.createOrder(ORDER_INPUT, IDEMPOTENCY_KEY)).resolves.toEqual({
      number: 1001,
      trackingToken: 'token-1',
    });

    const [key, ids, buildOrder] = repository.create.mock.calls[0];
    expect([key, ids]).toEqual([IDEMPOTENCY_KEY, ['prod-1']]);
    const order = buildOrder([PRODUCT_ENTITY]);
    expect(order).toMatchObject({ subtotalInCents: 2000, shippingInCents: 1990, totalInCents: 3990 });
    expect(order.payments?.create).toMatchObject({ attempt: 1, method: 'pix', amountInCents: 3990 });
    const minutesToPay = ((order.expiresAt as Date).getTime() - Date.now()) / 60_000;
    expect(Math.round(minutesToPay)).toBe(30);
  });

  it.each([
    ['is out of stock', { ...PRODUCT_ENTITY, stock: 1 }, 'out_of_stock'],
    ['is hidden', { ...PRODUCT_ENTITY, status: 'hidden' as const }, 'product_unavailable'],
    ['was deleted', { ...PRODUCT_ENTITY, id: 'outro' }, 'product_unavailable'],
  ])('should refuse the order when the product %s', async (_case, product, id) => {
    const { service } = createService(createOrderEntity(), [product]);
    await expect(service.createOrder(ORDER_INPUT, IDEMPOTENCY_KEY)).rejects.toMatchObject({
      statusCode: 409,
      id,
    });
  });

  it('should keep the order when the gateway does not answer', async () => {
    const order = createOrderEntity();
    order.payments[0].gatewayId = null;
    const { service, adapter } = createService(order);
    adapter.createPayment.mockRejectedValue(GATEWAY_ERROR);
    await expect(service.createOrder(ORDER_INPUT, IDEMPOTENCY_KEY)).resolves.toMatchObject({ number: 1001 });
    expect(adapter.createPayment).toHaveBeenCalledTimes(1);
  });

  it('should keep a paid order when the refund fails', async () => {
    const { service, adapter, changes } = createService(createOrderEntity('paid', 'approved'));
    adapter.runAction.mockRejectedValue(GATEWAY_ERROR);
    await expect(service.updateStatus('order-1', { ...PAYLOAD, status: 'cancelled' })).rejects.toBe(GATEWAY_ERROR);
    expect(changes).toEqual([]);
  });

  it('should refuse a key already used with other data', async () => {
    const { service, repository } = createService();
    repository.create.mockResolvedValue(createOrderEntity());
    await expect(service.createOrder(ORDER_INPUT, IDEMPOTENCY_KEY)).rejects.toMatchObject({
      statusCode: 409,
      id: 'idempotency_conflict',
    });
  });

  it.each([
    ['awaiting_payment', 'pending', 'preparing'],
    ['paid', 'approved', 'shipped'],
    ['shipped', 'approved', 'cancelled'],
    ['completed', 'approved', 'preparing'],
    ['cancelled', 'refunded', 'cancelled'],
  ] as const)('should not let an order in %s (%s) go to %s', async (from, payment, to) => {
    const { service } = createService(createOrderEntity(from, payment));
    await expect(service.updateStatus('order-1', { ...PAYLOAD, status: to })).rejects.toMatchObject({
      statusCode: 409,
      id: 'invalid_transition',
    });
  });

  it('should tell the customer only when the order is shipped', async () => {
    const preparing = createService(createOrderEntity('paid', 'approved'));
    await preparing.service.updateStatus('order-1', { ...PAYLOAD, status: 'preparing' });
    expect(preparing.notifications.sendOrderShipped).not.toHaveBeenCalled();

    const shipped = createService(createOrderEntity('preparing', 'approved'));
    await shipped.service.updateStatus('order-1', { ...PAYLOAD, status: 'shipped' });
    expect(shipped.notifications.sendOrderShipped).toHaveBeenCalledTimes(1);
  });

  it('should save the tracking data when shipping', async () => {
    const { service, changes } = createService(createOrderEntity('preparing', 'approved'));
    await service.updateStatus('order-1', { ...PAYLOAD, status: 'shipped' });
    expect(changes[0]).toEqual({
      order: { status: 'shipped', carrier: 'Correios', trackingCode: 'AB1' },
      event: { status: 'shipped', message: 'Mensagem', author: 'admin' },
    });
  });

  it.each([
    ['paid', 'approved', 'refunded'],
    ['awaiting_payment', 'pending', 'cancelled'],
  ] as const)('should return the stock when cancelling an order in %s', async (from, payment, result) => {
    const { service, changes, adapter } = createService(createOrderEntity(from, payment));
    await service.updateStatus('order-1', { ...PAYLOAD, status: 'cancelled' });
    expect(changes[0]).toMatchObject({ payment: { status: result }, shouldRestock: true });
    expect(adapter.runAction).toHaveBeenCalledWith('gateway-1', from === 'paid' ? 'refund' : 'cancel');
  });

  it('should tell when the order does not exist', async () => {
    const { service, repository } = createService();
    repository.findById.mockResolvedValue(null);
    const notFound = { statusCode: 404, id: 'order_not_found' };
    await expect(service.getOrderById('x')).rejects.toMatchObject(notFound);
  });
});

describe('order schemas', () => {
  it('should accept a complete order', () => {
    expect(createOrderSchema.parse(ORDER_INPUT)).toEqual(ORDER_INPUT);
  });

  it.each([
    ['customer.document', { customer: { ...ORDER_INPUT.customer, document: '11144477736' } }],
    ['customer.name', { customer: { ...ORDER_INPUT.customer, name: 'Ana' } }],
    ['customer.email', { customer: { ...ORDER_INPUT.customer, email: 'ana@exemplo' } }],
    ['address.state', { address: { ...ORDER_INPUT.address, state: 'XX' } }],
    ['items', { items: [] }],
    ['items', { items: [ORDER_INPUT.items[0], ORDER_INPUT.items[0]] }],
    ['items.0.quantity', { items: [{ productId: 'prod-1', quantity: 0 }] }],
  ])('should reject an invalid %s', (path, change) => {
    const result = createOrderSchema.safeParse({ ...ORDER_INPUT, ...change });
    expect(result.error?.issues.map((issue) => issue.path.join('.'))).toEqual([path]);
  });

  it.each([undefined, 'curta', 'chave com espaços no meio'])('should reject the key %s', (key) => {
    expect(idempotencyKeySchema.safeParse(key).success).toBe(false);
  });
});
