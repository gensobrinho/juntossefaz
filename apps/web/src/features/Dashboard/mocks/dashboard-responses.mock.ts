import { mockResponse } from '../../../shared/mocks/mockApi';
import { readOrders } from '../../Orders/mocks/order-responses.mock';
import type { TOrder } from '../../Orders/types/TOrder';
import { productMockStore } from '../../Products/mocks/product-responses.mock';
import type { TDashboard, TDashboardPeriod } from '../types/TDashboard';

const LOW_STOCK_LIMIT = 5;
const LIST_LIMIT = 5;

const toDayKey = (date: Date) =>
  [date.getFullYear(), date.getMonth() + 1, date.getDate()].map((part) => String(part).padStart(2, '0')).join('-');

function getTopProducts(orders: TOrder[]): TDashboard['topProducts'] {
  const totals = new Map<string, TDashboard['topProducts'][number]>();
  orders.flatMap((order) => order.items).forEach(({ productId, name, quantity }) => {
    const current = totals.get(productId);
    totals.set(productId, { productId, name, quantity: (current?.quantity ?? 0) + quantity });
  });
  return [...totals.values()].sort((a, b) => b.quantity - a.quantity).slice(0, LIST_LIMIT);
}

export async function mockGetDashboard(period: TDashboardPeriod) {
  const orders = readOrders();
  const days = Array.from({ length: period }, (_, index) => {
    const date = new Date();
    date.setHours(12, 0, 0, 0);
    date.setDate(date.getDate() - (period - 1 - index));
    return toDayKey(date);
  });

  const paidOrders = orders.filter((order) => order.payment.status === 'approved'
    && order.payment.paidAt
    && days.includes(toDayKey(new Date(order.payment.paidAt))));
  const revenueInCents = paidOrders.reduce((total, order) => total + order.totalInCents, 0);

  const dashboard: TDashboard = {
    revenueInCents,
    paidOrders: paidOrders.length,
    averageTicketInCents: paidOrders.length ? Math.round(revenueInCents / paidOrders.length) : 0,
    dailyRevenue: days.map((date) => {
      const ofDay = paidOrders.filter((order) => toDayKey(new Date(order.payment.paidAt!)) === date);
      return {
        date,
        orders: ofDay.length,
        revenueInCents: ofDay.reduce((total, order) => total + order.totalInCents, 0),
      };
    }),
    ordersToHandle: orders
      .filter((order) => order.status === 'paid' || order.status === 'preparing')
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
      .slice(0, LIST_LIMIT)
      .map(({ id, number, status, createdAt, totalInCents, customer }) => ({
        id, number, status, createdAt, totalInCents, customerName: customer.name,
      })),
    topProducts: getTopProducts(paidOrders),
    lowStock: productMockStore.read()
      .filter((product) => product.status === 'active' && product.stock <= LOW_STOCK_LIMIT)
      .sort((a, b) => a.stock - b.stock)
      .slice(0, LIST_LIMIT)
      .map(({ id, name, stock }) => ({ id, name, stock })),
  };
  return mockResponse(dashboard);
}
