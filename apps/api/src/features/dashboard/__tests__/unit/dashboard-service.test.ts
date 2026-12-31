import { describe, expect, it, jest } from '@jest/globals';
import { getDashboardSchema } from '../../dashboard.model.js';
import type { DashboardRepository } from '../../dashboard.repository.js';
import { DashboardService } from '../../dashboard.service.js';

function createService(dailyRevenue: Awaited<ReturnType<DashboardRepository['findDailyRevenue']>>) {
  const repository = {
    findDailyRevenue: jest.fn<DashboardRepository['findDailyRevenue']>(async () => dailyRevenue),
    findTopProducts: jest.fn<DashboardRepository['findTopProducts']>(async () => []),
    findOrdersToHandle: jest.fn<DashboardRepository['findOrdersToHandle']>(async () => [
      {
        id: 'order-1',
        number: 1001,
        status: 'paid',
        createdAt: new Date('2026-01-01T12:00:00.000Z'),
        totalInCents: 3990,
        customerName: 'Ana Exemplo',
      },
    ]),
    findLowStock: jest.fn<DashboardRepository['findLowStock']>(async () => []),
  };
  return { repository, service: new DashboardService(repository as unknown as DashboardRepository) };
}

describe('DashboardService', () => {
  it('should add up the days of the period', async () => {
    const { service, repository } = createService([
      { date: '2026-01-01', revenueInCents: 10000, orders: 2 },
      { date: '2026-01-02', revenueInCents: 0, orders: 0 },
      { date: '2026-01-03', revenueInCents: 5001, orders: 1 },
    ]);
    const dashboard = await service.getDashboard(7);

    expect(dashboard).toMatchObject({
      revenueInCents: 15001,
      paidOrders: 3,
      averageTicketInCents: 5000,
    });
    expect(dashboard.ordersToHandle[0].createdAt).toBe('2026-01-01T12:00:00.000Z');
    expect(repository.findDailyRevenue).toHaveBeenCalledWith(7);
    expect(repository.findTopProducts).toHaveBeenCalledWith(7, 5);
  });

  it('should not divide by zero when nothing was sold', async () => {
    const { service } = createService([{ date: '2026-01-01', revenueInCents: 0, orders: 0 }]);
    await expect(service.getDashboard(30)).resolves.toMatchObject({ averageTicketInCents: 0 });
  });
});

describe('getDashboardSchema', () => {
  it('should accept only the periods shown on the screen', () => {
    expect(getDashboardSchema.parse({})).toEqual({ period: 30 });
    expect(getDashboardSchema.parse({ period: '7' })).toEqual({ period: 7 });
    expect(getDashboardSchema.safeParse({ period: '365' }).success).toBe(false);
  });
});
