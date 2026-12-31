import {
  OrderEventAuthor,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
  ProductStatus,
} from '@prisma/client';
import { z } from 'zod';
import type { TError } from '../../utils/AppError.js';
import type { PaginatedResult } from '../../utils/pagination.js';
import type { LoginResponse, PublicUser } from '../auth/auth.model.js';
import type { DashboardDto } from '../dashboard/dashboard.model.js';
import { createOrderSchema, type CreatedOrderDto, type OrderDto } from '../orders/order.model.js';
import type { PaymentOrderDto } from '../payments/payment.model.js';
import type { ProductDto } from '../products/product.model.js';

const cents = z.int().min(0);
const count = z.int().min(0);
const dateTime = z.iso.datetime();

const paginated = <T extends z.ZodType>(item: T) =>
  z.object({ data: z.array(item), page: count, limit: count, total: count, hasMore: z.boolean() });

const Product = z.object({
  id: z.string(),
  slug: z.string(),
  name: z.string(),
  summary: z.string(),
  description: z.string(),
  category: z.string(),
  priceInCents: cents,
  stock: count,
  images: z.array(z.object({ url: z.string(), alt: z.string() })),
  status: z.enum(ProductStatus),
  isFeatured: z.boolean(),
  createdAt: dateTime,
  updatedAt: dateTime,
}) satisfies z.ZodType<ProductDto>;

const Payment = z.object({
  id: z.string(),
  method: z.enum(PaymentMethod),
  status: z.enum(PaymentStatus),
  amountInCents: cents,
  pixCode: z.string().nullable(),
  isReady: z.boolean(),
  expiresAt: dateTime,
  paidAt: dateTime.nullable(),
}) satisfies z.ZodType<OrderDto['payment']>;

const OrderEvent = z.object({
  id: z.string(),
  status: z.enum(OrderStatus),
  message: z.string(),
  author: z.enum(OrderEventAuthor),
  createdAt: dateTime,
});

const Order = z.object({
  id: z.string(),
  number: count,
  trackingToken: z.string(),
  customer: z.object({
    name: z.string(),
    email: z.string(),
    phone: z.string(),
    document: z.string(),
  }),
  address: z.object({
    zipCode: z.string(),
    street: z.string(),
    number: z.string(),
    complement: z.string(),
    district: z.string(),
    city: z.string(),
    state: createOrderSchema.shape.address.shape.state,
  }),
  items: z.array(
    z.object({
      productId: z.string(),
      name: z.string(),
      imageUrl: z.string(),
      unitPriceInCents: cents,
      quantity: count,
    }),
  ),
  subtotalInCents: cents,
  shippingInCents: cents,
  totalInCents: cents,
  status: z.enum(OrderStatus),
  payment: Payment,
  carrier: z.string(),
  trackingCode: z.string(),
  history: z.array(OrderEvent),
  createdAt: dateTime,
}) satisfies z.ZodType<OrderDto>;

const PaymentOrder = Order.pick({
  number: true,
  items: true,
  subtotalInCents: true,
  shippingInCents: true,
  totalInCents: true,
  status: true,
  payment: true,
  createdAt: true,
}).extend({
  delivery: z.object({
    district: z.string(),
    city: z.string(),
    state: createOrderSchema.shape.address.shape.state,
    carrier: z.string(),
    trackingCode: z.string(),
  }),
  history: z.array(OrderEvent.omit({ author: true })),
  isSimulated: z.boolean(),
}) satisfies z.ZodType<PaymentOrderDto>;

const Dashboard = z.object({
  revenueInCents: cents,
  paidOrders: count,
  averageTicketInCents: cents,
  dailyRevenue: z.array(z.object({ date: z.iso.date(), revenueInCents: cents, orders: count })),
  ordersToHandle: z.array(
    z.object({
      id: z.string(),
      number: count,
      status: z.enum(OrderStatus),
      createdAt: dateTime,
      totalInCents: cents,
      customerName: z.string(),
    }),
  ),
  topProducts: z.array(z.object({ productId: z.string(), name: z.string(), quantity: count })),
  lowStock: z.array(z.object({ id: z.string(), name: z.string(), stock: count })),
}) satisfies z.ZodType<DashboardDto>;

const User = z.object({ id: z.string(), name: z.string() }) satisfies z.ZodType<PublicUser>;

export const responseSchemas = {
  Health: z.object({ status: z.literal('ok') }),
  Session: z.object({ accessToken: z.string() }) satisfies z.ZodType<LoginResponse>,
  User,
  UserList: z.array(User),
  Product,
  ProductPage: paginated(Product) satisfies z.ZodType<PaginatedResult<ProductDto>>,
  CategoryList: z.array(z.string()),
  Shipping: z.object({ shippingInCents: cents }),
  CreatedOrder: z.object({
    number: count,
    trackingToken: z.string(),
  }) satisfies z.ZodType<CreatedOrderDto>,
  Payment,
  PaymentOrder,
  Order,
  OrderPage: paginated(Order) satisfies z.ZodType<PaginatedResult<OrderDto>>,
  Dashboard,
  Error: z.object({
    code: z.string(),
    message: z.string(),
    details: z.record(z.string(), z.unknown()).optional(),
    timestamp: dateTime,
    id: z.string(),
  }) satisfies z.ZodType<TError>,
};

export type ResponseName = keyof typeof responseSchemas;
