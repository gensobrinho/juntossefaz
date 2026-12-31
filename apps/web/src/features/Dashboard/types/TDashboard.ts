import type { TOrder } from '../../Orders/types/TOrder';

export type TDashboardPeriod = 7 | 30;

export type TDailyRevenue = { date: string; revenueInCents: number; orders: number };

export type TDashboard = {
  revenueInCents: number;
  paidOrders: number;
  averageTicketInCents: number;
  dailyRevenue: TDailyRevenue[];
  ordersToHandle: Array<Pick<TOrder, 'id' | 'number' | 'status' | 'createdAt' | 'totalInCents'> & { customerName: string }>;
  topProducts: Array<{ productId: string; name: string; quantity: number }>;
  lowStock: Array<{ id: string; name: string; stock: number }>;
};
