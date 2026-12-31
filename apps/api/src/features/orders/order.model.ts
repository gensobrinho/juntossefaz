import type {
  OrderEventAuthor,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
} from '@prisma/client';
import { z } from 'zod';
import TEXTS from '../../i18n/index.js';
import { isValidCpf } from '../../utils/isValidCpf.js';

const { validation: texts } = TEXTS.orders;

const MAX_ITEMS = 50;
const MAX_QUANTITY = 999;

const BRAZILIAN_STATES = [
  'AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA', 'MT', 'MS', 'MG', 'PA',
  'PB', 'PR', 'PE', 'PI', 'RJ', 'RN', 'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO',
] as const;

const text = (max: number) => z.string().trim().min(1, texts.required).max(max);

export const idempotencyKeySchema = z
  .string(texts.idempotencyKey)
  .regex(/^[\w-]{16,100}$/, texts.idempotencyKey);

export const createOrderSchema = z.object({
  customer: z.object({
    name: z.string().trim().max(120).regex(/\S\s+\S/, texts.name),
    email: z.string().trim().toLowerCase().max(200).pipe(z.email(texts.email)),
    phone: z.string().regex(/^\d{10,11}$/, texts.phone),
    document: z.string().refine(isValidCpf, texts.document),
  }),
  address: z.object({
    zipCode: z.string().regex(/^\d{8}$/, texts.zipCode),
    street: text(200),
    number: text(20),
    complement: z.string().trim().max(100).default(''),
    district: text(100),
    city: text(100),
    state: z.enum(BRAZILIAN_STATES, texts.state),
  }),
  items: z
    .array(
      z.object({
        productId: z.string().min(1).max(100),
        quantity: z.number().int().min(1, texts.quantity).max(MAX_QUANTITY),
      }),
    )
    .min(1, texts.itemsMin)
    .max(MAX_ITEMS)
    .refine(
      (items) => new Set(items.map((item) => item.productId)).size === items.length,
      texts.itemsRepeated,
    ),
  paymentMethod: z.enum(['pix', 'credit_card']),
});

export const getOrdersSchema = z.object({
  search: z.string().trim().max(120).optional(),
  status: z
    .enum(['awaiting_payment', 'paid', 'preparing', 'shipped', 'completed', 'cancelled'])
    .optional(),
  page: z.coerce.number().int().min(1).max(10_000).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
});

export const updateOrderStatusSchema = z.object({
  status: z.enum(['preparing', 'shipped', 'completed', 'cancelled']),
  message: z.string().trim().min(1, texts.message).max(240),
  carrier: z.string().trim().max(100).default(''),
  trackingCode: z.string().trim().max(100).default(''),
});

export type CreateOrderInput = z.infer<typeof createOrderSchema>;
export type GetOrdersInput = z.infer<typeof getOrdersSchema>;
export type UpdateOrderStatusInput = z.infer<typeof updateOrderStatusSchema>;

export type CreatedOrderDto = {
  number: number;
  trackingToken: string;
};

export type OrderItemDto = {
  productId: string;
  name: string;
  imageUrl: string;
  unitPriceInCents: number;
  quantity: number;
};

export type PaymentDto = {
  id: string;
  method: PaymentMethod;
  status: PaymentStatus;
  amountInCents: number;
  pixCode: string | null;
  checkoutUrl: string | null;
  expiresAt: string;
  paidAt: string | null;
};

export type OrderEventDto = {
  id: string;
  status: OrderStatus;
  message: string;
  author: OrderEventAuthor;
  createdAt: string;
};

export type OrderDto = {
  id: string;
  number: number;
  trackingToken: string;
  customer: CreateOrderInput['customer'];
  address: CreateOrderInput['address'];
  items: OrderItemDto[];
  subtotalInCents: number;
  shippingInCents: number;
  totalInCents: number;
  status: OrderStatus;
  payment: PaymentDto;
  carrier: string;
  trackingCode: string;
  history: OrderEventDto[];
  createdAt: string;
};
