import { describe, expect, it } from '@jest/globals';
import type { ImageService } from '../../../images/image.service.js';
import { createOrderRepositoryMock } from '../../../orders/__tests__/mocks/order-repository.mock.js';
import { createOrderEntity } from '../../../orders/__tests__/mocks/order-test-data.mock.js';
import { OrderService } from '../../../orders/order.service.js';
import { PaymentService } from '../../payment.service.js';

const imageService = { toPublicUrl: (path: string) => path } as ImageService;
const CLOSED = { statusCode: 409, id: 'payment_closed' };

function createService(order = createOrderEntity(), isSimulated = true) {
  const mocks = createOrderRepositoryMock(order);
  const orderService = new OrderService(mocks.repository, imageService, isSimulated);
  return { ...mocks, service: new PaymentService(mocks.repository, orderService, isSimulated) };
}

describe('PaymentService', () => {
  it('should not expose customer data in the public link', async () => {
    const order = await createService().service.getPaymentOrder('token-1');
    expect(order).not.toHaveProperty('customer');
    expect(order).not.toHaveProperty('address');
    expect(JSON.stringify(order)).not.toContain('11144477735');
  });

  it('should create a new attempt without changing the deadline', async () => {
    const { service, changes } = createService(createOrderEntity('awaiting_payment', 'declined'));
    await service.retryPayment('token-1');
    expect(changes[0]?.newPayment).toMatchObject({ attempt: 2, method: 'pix', amountInCents: 3990 });
    expect(changes[0]).not.toHaveProperty('order');
  });

  it('should only retry a declined payment', async () => {
    await expect(createService().service.retryPayment('token-1')).rejects.toMatchObject(CLOSED);
  });

  it('should return the stock when the customer cancels', async () => {
    const { service, changes } = createService();
    await service.cancelPayment('token-1');
    expect(changes[0]).toMatchObject({ payment: { status: 'cancelled' }, shouldRestock: true });
  });

  it.each([
    ['cancelled', createOrderEntity('cancelled', 'cancelled')],
    ['already approved', createOrderEntity('paid', 'approved')],
    ['declined', createOrderEntity('awaiting_payment', 'declined')],
    ['overdue', createOrderEntity('awaiting_payment', 'pending', new Date(0))],
  ])('should not approve a payment that is %s', async (_case, order) => {
    const { service, changes } = createService(order);
    await expect(service.simulateOutcome('token-1', 'approved')).rejects.toMatchObject(CLOSED);
    expect(changes).toEqual([]);
  });

  it('should refuse any simulation when the simulator is off', async () => {
    const { service, repository } = createService(createOrderEntity(), false);
    await expect(service.simulateOutcome('token-1', 'approved')).rejects.toMatchObject({
      statusCode: 404,
      id: 'simulator_disabled',
    });
    expect(repository.change).not.toHaveBeenCalled();
    await expect(service.getPaymentOrder('token-1')).resolves.toMatchObject({ isSimulated: false });
  });
});
