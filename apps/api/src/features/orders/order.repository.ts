import { Prisma, type Order, type OrderStatus, type PrismaClient, type Product } from '@prisma/client';

const DETAILS = {
  items: { orderBy: { name: 'asc' } },
  payments: { orderBy: { attempt: 'asc' } },
  events: { orderBy: { createdAt: 'asc' } },
} satisfies Prisma.OrderInclude;

export type OrderDetails = Prisma.OrderGetPayload<{ include: typeof DETAILS }>;

export type OrderChange = {
  order?: Prisma.OrderUpdateInput;
  paymentId?: string;
  payment?: Prisma.PaymentUpdateInput;
  newPayment?: Prisma.PaymentCreateWithoutOrderInput;
  event?: Prisma.OrderEventCreateWithoutOrderInput;
  shouldRestock?: boolean;
};

export class OrderRepository {
  constructor(private readonly prisma: PrismaClient) {}

  create(
    idempotencyKey: string,
    productIds: string[],
    buildOrder: (products: Product[]) => Prisma.OrderCreateInput,
  ): Promise<Order> {
    return this.prisma.$transaction(async (transaction) => {
      await transaction.$executeRaw`SELECT pg_advisory_xact_lock(hashtextextended(${idempotencyKey}, 0))`;
      const existing = await transaction.order.findUnique({ where: { idempotencyKey } });
      if (existing) {
        return existing;
      }

      await this.lockProducts(transaction, productIds);
      const products = await transaction.product.findMany({ where: { id: { in: productIds } } });
      const order = await transaction.order.create({
        data: buildOrder(products),
        include: { items: true },
      });

      for (const { productId, quantity } of order.items) {
        await transaction.product.update({
          where: { id: productId },
          data: { stock: { decrement: quantity } },
        });
      }
      return order;
    });
  }

  change(
    id: string,
    decide: (order: OrderDetails) => OrderChange | null | Promise<OrderChange | null>,
  ): Promise<OrderDetails> {
    return this.prisma.$transaction(async (transaction) => {
      await transaction.$executeRaw`SELECT "id" FROM "Order" WHERE "id" = ${id} FOR UPDATE`;
      const current = await transaction.order.findUniqueOrThrow({ where: { id }, include: DETAILS });
      const change = await decide(current);
      if (!change) {
        return current;
      }

      if (change.shouldRestock) {
        await this.lockProducts(transaction, current.items.map((item) => item.productId));
        for (const { productId, quantity } of current.items) {
          await transaction.product.updateMany({
            where: { id: productId },
            data: { stock: { increment: quantity } },
          });
        }
      }
      if (change.payment) {
        await transaction.payment.update({
          where: { id: change.paymentId ?? current.payments[current.payments.length - 1].id },
          data: change.payment,
        });
      }
      return transaction.order.update({
        where: { id },
        data: {
          ...change.order,
          payments: change.newPayment && { create: change.newPayment },
          events: change.event && { create: change.event },
        },
        include: DETAILS,
      });
    });
  }

  async findMany(params: {
    search?: string;
    status?: OrderStatus;
    skip: number;
    take: number;
  }): Promise<{ items: OrderDetails[]; total: number }> {
    const { search, status, skip, take } = params;
    const where: Prisma.OrderWhereInput = {
      status,
      OR: search
        ? [
            { searchText: { contains: search } },
            ...(/^\d{1,9}$/.test(search) ? [{ number: Number(search) }] : []),
          ]
        : undefined,
    };

    const [items, total] = await this.prisma.$transaction([
      this.prisma.order.findMany({
        where,
        include: DETAILS,
        orderBy: [{ createdAt: 'desc' }, { number: 'desc' }],
        skip,
        take,
      }),
      this.prisma.order.count({ where }),
    ]);

    return { items, total };
  }

  findById(id: string): Promise<OrderDetails | null> {
    return this.prisma.order.findUnique({ where: { id }, include: DETAILS });
  }

  findByToken(trackingToken: string): Promise<OrderDetails | null> {
    return this.prisma.order.findUnique({ where: { trackingToken }, include: DETAILS });
  }

  findByGatewayId(gatewayId: string): Promise<OrderDetails | null> {
    return this.prisma.order.findFirst({
      where: { payments: { some: { gatewayId } } },
      include: DETAILS,
    });
  }

  async hasWebhookEvent(id: string): Promise<boolean> {
    return (await this.prisma.webhookEvent.count({ where: { id } })) > 0;
  }

  async saveWebhookEvent(event: Prisma.WebhookEventCreateManyInput): Promise<void> {
    await this.prisma.webhookEvent.createMany({ data: event, skipDuplicates: true });
  }

  async findOverdueIds(now: Date, take: number): Promise<string[]> {
    const orders = await this.prisma.order.findMany({
      where: { status: 'awaiting_payment', expiresAt: { lte: now } },
      select: { id: true },
      orderBy: { expiresAt: 'asc' },
      take,
    });
    return orders.map((order) => order.id);
  }

  private async lockProducts(
    transaction: Prisma.TransactionClient,
    ids: string[],
  ): Promise<void> {
    await transaction.$executeRaw`
      SELECT "id" FROM "Product" WHERE "id" IN (${Prisma.join(ids)}) ORDER BY "id" FOR UPDATE
    `;
  }
}
