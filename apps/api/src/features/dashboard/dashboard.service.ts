import type { DashboardDto } from './dashboard.model.js';
import type { DashboardRepository } from './dashboard.repository.js';

const LOW_STOCK_LIMIT = 5;
const LIST_LIMIT = 5;

export class DashboardService {
  constructor(private readonly dashboardRepository: DashboardRepository) {}

  async getDashboard(period: number): Promise<DashboardDto> {
    const [dailyRevenue, topProducts, ordersToHandle, lowStock] = await Promise.all([
      this.dashboardRepository.findDailyRevenue(period),
      this.dashboardRepository.findTopProducts(period, LIST_LIMIT),
      this.dashboardRepository.findOrdersToHandle(LIST_LIMIT),
      this.dashboardRepository.findLowStock(LOW_STOCK_LIMIT, LIST_LIMIT),
    ]);
    const revenueInCents = dailyRevenue.reduce((total, day) => total + day.revenueInCents, 0);
    const paidOrders = dailyRevenue.reduce((total, day) => total + day.orders, 0);

    return {
      revenueInCents,
      paidOrders,
      averageTicketInCents: paidOrders > 0 ? Math.round(revenueInCents / paidOrders) : 0,
      dailyRevenue,
      ordersToHandle: ordersToHandle.map((order) => ({
        ...order,
        createdAt: order.createdAt.toISOString(),
      })),
      topProducts,
      lowStock,
    };
  }
}
