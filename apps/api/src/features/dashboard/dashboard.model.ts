import type { OrderStatus } from '@prisma/client';
import { z } from 'zod';
import TEXTS from '../../i18n/index.js';

const PERIODS = ['7', '30'] as const;

export const getDashboardSchema = z.object({
  period: z.enum(PERIODS, TEXTS.dashboard.validation.period).default('30').transform(Number),
});

export type DailyRevenue = {
  date: string;
  revenueInCents: number;
  orders: number;
};

export type TopProduct = {
  productId: string;
  name: string;
  quantity: number;
};

export type LowStockProduct = {
  id: string;
  name: string;
  stock: number;
};

export type OrderToHandle = {
  id: string;
  number: number;
  status: OrderStatus;
  createdAt: Date;
  totalInCents: number;
  customerName: string;
};

export type DashboardDto = {
  revenueInCents: number;
  paidOrders: number;
  averageTicketInCents: number;
  dailyRevenue: DailyRevenue[];
  ordersToHandle: Array<Omit<OrderToHandle, 'createdAt'> & { createdAt: string }>;
  topProducts: TopProduct[];
  lowStock: LowStockProduct[];
};
