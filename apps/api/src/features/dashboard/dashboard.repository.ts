import { Prisma, type PrismaClient } from '@prisma/client';
import type { DailyRevenue, LowStockProduct, OrderToHandle, TopProduct } from './dashboard.model.js';

const STORE_TIME_ZONE = 'America/Sao_Paulo';

const TODAY = Prisma.sql`(now() AT TIME ZONE ${STORE_TIME_ZONE})::date`;
const PAID_DAY = Prisma.sql`("paidAt" AT TIME ZONE 'UTC' AT TIME ZONE ${STORE_TIME_ZONE})::date`;

export class DashboardRepository {
  constructor(private readonly prisma: PrismaClient) {}

  findDailyRevenue(period: number): Promise<DailyRevenue[]> {
    return this.prisma.$queryRaw<DailyRevenue[]>`
      WITH "Day" AS (
        SELECT generate_series(${TODAY} - ${period - 1}::int, ${TODAY}, interval '1 day')::date AS "day"
      ), "Paid" AS (
        SELECT ${PAID_DAY} AS "day", "amountInCents" FROM "Payment" WHERE "status" = 'approved'
      )
      SELECT
        to_char("Day"."day", 'YYYY-MM-DD') AS "date",
        coalesce(sum("Paid"."amountInCents"), 0)::float8 AS "revenueInCents",
        count("Paid"."day")::int AS "orders"
      FROM "Day" LEFT JOIN "Paid" ON "Paid"."day" = "Day"."day"
      GROUP BY "Day"."day"
      ORDER BY "Day"."day"
    `;
  }

  findTopProducts(period: number, take: number): Promise<TopProduct[]> {
    return this.prisma.$queryRaw<TopProduct[]>`
      SELECT
        "OrderItem"."productId",
        max("OrderItem"."name") AS "name",
        sum("OrderItem"."quantity")::int AS "quantity"
      FROM "OrderItem"
      JOIN "Payment" ON "Payment"."orderId" = "OrderItem"."orderId" AND "Payment"."status" = 'approved'
      WHERE ${PAID_DAY} BETWEEN ${TODAY} - ${period - 1}::int AND ${TODAY}
      GROUP BY "OrderItem"."productId"
      ORDER BY "quantity" DESC, "name"
      LIMIT ${take}
    `;
  }

  findOrdersToHandle(take: number): Promise<OrderToHandle[]> {
    return this.prisma.order.findMany({
      where: { status: { in: ['paid', 'preparing'] } },
      select: {
        id: true,
        number: true,
        status: true,
        createdAt: true,
        totalInCents: true,
        customerName: true,
      },
      orderBy: { createdAt: 'asc' },
      take,
    });
  }

  findLowStock(maxStock: number, take: number): Promise<LowStockProduct[]> {
    return this.prisma.product.findMany({
      where: { status: 'active', stock: { lte: maxStock } },
      select: { id: true, name: true, stock: true },
      orderBy: [{ stock: 'asc' }, { name: 'asc' }],
      take,
    });
  }
}
