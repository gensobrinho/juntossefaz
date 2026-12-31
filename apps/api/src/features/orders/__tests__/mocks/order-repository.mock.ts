import { jest } from '@jest/globals';
import type { Product } from '@prisma/client';
import type { OrderChange, OrderDetails, OrderRepository } from '../../order.repository.js';

export function createOrderRepositoryMock(order: OrderDetails, products: Product[] = []) {
  const changes: Array<OrderChange | null> = [];
  const repository = {
    create: jest.fn<OrderRepository['create']>(async (_key, _ids, buildOrder) => ({
      ...order,
      requestHash: buildOrder(products).requestHash,
    })),
    change: jest.fn<OrderRepository['change']>(async (_id, decide) => {
      changes.push(await decide(order));
      return order;
    }),
    findMany: jest.fn<OrderRepository['findMany']>(async () => ({ items: [order], total: 1 })),
    findById: jest.fn<OrderRepository['findById']>(async () => order),
    findByToken: jest.fn<OrderRepository['findByToken']>(async () => order),
    findByGatewayId: jest.fn<OrderRepository['findByGatewayId']>(async () => order),
    hasWebhookEvent: jest.fn<OrderRepository['hasWebhookEvent']>(async () => false),
    saveWebhookEvent: jest.fn<OrderRepository['saveWebhookEvent']>(async () => undefined),
    findOverdueIds: jest.fn<OrderRepository['findOverdueIds']>(async () => []),
  } as unknown as jest.Mocked<OrderRepository>;

  return { repository, changes };
}
