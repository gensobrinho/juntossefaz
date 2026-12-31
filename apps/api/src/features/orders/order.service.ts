import { createHash } from 'node:crypto';
import type { Prisma, Product } from '@prisma/client';
import TEXTS from '../../i18n/index.js';
import { ErrorIdEnum } from '../../types/ErrorIdEnum.js';
import { AppError } from '../../utils/AppError.js';
import { buildPaginatedResult, paginationSkip, type PaginatedResult } from '../../utils/pagination.js';
import { normalizeText } from '../../utils/text.js';
import type { ImageService } from '../images/image.service.js';
import { createPaymentAttempt } from '../payments/payment.rules.js';
import type { ProductImage } from '../products/product.model.js';
import type {
  CreatedOrderDto,
  CreateOrderInput,
  GetOrdersInput,
  OrderDto,
  UpdateOrderStatusInput,
} from './order.model.js';
import type { OrderDetails, OrderRepository } from './order.repository.js';
import {
  canAdvance,
  canCancel,
  closeOrder,
  getCurrentPayment,
  isOverdue,
  PAYMENT_DEADLINE_IN_MS,
  SHIPPING_IN_CENTS,
} from './order.rules.js';

const EXPIRATION_BATCH = 50;

export class OrderService {
  constructor(
    private readonly orderRepository: OrderRepository,
    private readonly imageService: ImageService,
    private readonly isPaymentSimulated: boolean,
  ) {}

  getShippingInCents(): number {
    return SHIPPING_IN_CENTS;
  }

  async createOrder(input: CreateOrderInput, idempotencyKey: string): Promise<CreatedOrderDto> {
    await this.expireOverdueOrders();

    const requestHash = createHash('sha256').update(JSON.stringify(input)).digest('hex');
    const order = await this.orderRepository.create(
      idempotencyKey,
      input.items.map((item) => item.productId),
      (products) => this.buildOrder(input, products, { idempotencyKey, requestHash }),
    );

    if (order.requestHash !== requestHash) {
      throw new AppError(
        409,
        ErrorIdEnum.idempotencyConflict,
        TEXTS.orders.idempotencyConflict,
      );
    }
    return { number: order.number, trackingToken: order.trackingToken };
  }

  async getOrders({
    page,
    limit,
    search,
    status,
  }: GetOrdersInput): Promise<PaginatedResult<OrderDto>> {
    await this.expireOverdueOrders();
    const { items, total } = await this.orderRepository.findMany({
      search: normalizeText(search ?? '').replace(/^#/, '') || undefined,
      status,
      skip: paginationSkip(page, limit),
      take: limit,
    });
    return buildPaginatedResult(items.map((item) => this.toDto(item)), total, page, limit);
  }

  async getOrderById(id: string): Promise<OrderDto> {
    await this.expireOverdueOrders();
    return this.toDto(this.requireOrder(await this.orderRepository.findById(id)));
  }

  async getOrderByToken(token: string): Promise<OrderDto> {
    await this.expireOverdueOrders();
    return this.toDto(this.requireOrder(await this.orderRepository.findByToken(token)));
  }

  async updateStatus(id: string, input: UpdateOrderStatusInput): Promise<OrderDto> {
    await this.getOrderById(id);

    const { status, message, carrier, trackingCode } = input;
    const updated = await this.orderRepository.change(id, (order) => {
      const isAllowed = status === 'cancelled' ? canCancel(order) : canAdvance(order, status);
      if (!isAllowed) {
        throw new AppError(409, ErrorIdEnum.invalidTransition, TEXTS.orders.invalidTransition);
      }
      if (status === 'cancelled') {
        const wasPaid = getCurrentPayment(order).status === 'approved';
        return closeOrder(wasPaid ? 'refunded' : 'cancelled', message, 'admin');
      }
      return {
        order: status === 'shipped' ? { status, carrier, trackingCode } : { status },
        event: { status, message, author: 'admin' },
      };
    });
    return this.toDto(updated);
  }

  async expireOverdueOrders(): Promise<number> {
    const ids = await this.orderRepository.findOverdueIds(new Date(), EXPIRATION_BATCH);
    for (const id of ids) {
      await this.orderRepository.change(id, (order) =>
        isOverdue(order) ? closeOrder('expired', TEXTS.orders.events.expired) : null,
      );
    }
    return ids.length;
  }

  toDto(order: OrderDetails): OrderDto {
    const payment = getCurrentPayment(order);
    return {
      id: order.id,
      number: order.number,
      trackingToken: order.trackingToken,
      customer: {
        name: order.customerName,
        email: order.customerEmail,
        phone: order.customerPhone,
        document: order.customerDocument,
      },
      address: order.address as OrderDto['address'],
      items: order.items.map(({ productId, name, imageUrl, unitPriceInCents, quantity }) => ({
        productId,
        name,
        imageUrl: this.imageService.toPublicUrl(imageUrl),
        unitPriceInCents,
        quantity,
      })),
      subtotalInCents: order.subtotalInCents,
      shippingInCents: order.shippingInCents,
      totalInCents: order.totalInCents,
      status: order.status,
      payment: {
        id: payment.id,
        method: payment.method,
        status: payment.status,
        amountInCents: payment.amountInCents,
        pixCode: payment.pixCode,
        checkoutUrl: null,
        expiresAt: order.expiresAt.toISOString(),
        paidAt: payment.paidAt?.toISOString() ?? null,
      },
      carrier: order.carrier,
      trackingCode: order.trackingCode,
      history: order.events.map(({ id, status, message, author, createdAt }) => ({
        id,
        status,
        message,
        author,
        createdAt: createdAt.toISOString(),
      })),
      createdAt: order.createdAt.toISOString(),
    };
  }

  private requireOrder(order: OrderDetails | null): OrderDetails {
    if (!order) {
      throw new AppError(404, ErrorIdEnum.orderNotFound, TEXTS.orders.notFound);
    }
    return order;
  }

  private buildOrder(
    { customer, address, items, paymentMethod }: CreateOrderInput,
    products: Product[],
    request: { idempotencyKey: string; requestHash: string },
  ): Prisma.OrderCreateInput {
    const orderItems = items.map(({ productId, quantity }) => {
      const product = products.find(({ id, status }) => id === productId && status === 'active');
      if (!product) {
        throw new AppError(
          409,
          ErrorIdEnum.productUnavailable,
          TEXTS.orders.productUnavailable,
        );
      }
      if (product.stock < quantity) {
        throw new AppError(
          409,
          ErrorIdEnum.outOfStock,
          TEXTS.orders.outOfStock(product.name, product.stock),
        );
      }
      return {
        productId,
        quantity,
        name: product.name,
        imageUrl: (product.images as ProductImage[])[0]?.url ?? '',
        unitPriceInCents: product.priceInCents,
      };
    });

    const subtotalInCents = orderItems.reduce(
      (total, item) => total + item.unitPriceInCents * item.quantity,
      0,
    );
    const totalInCents = subtotalInCents + SHIPPING_IN_CENTS;

    return {
      ...request,
      customerName: customer.name,
      customerEmail: customer.email,
      customerPhone: customer.phone,
      customerDocument: customer.document,
      searchText: normalizeText(`${customer.name} ${customer.email}`),
      address,
      subtotalInCents,
      shippingInCents: SHIPPING_IN_CENTS,
      totalInCents,
      expiresAt: new Date(Date.now() + PAYMENT_DEADLINE_IN_MS),
      items: { create: orderItems },
      payments: {
        create: createPaymentAttempt({
          attempt: 1,
          method: paymentMethod,
          amountInCents: totalInCents,
          isSimulated: this.isPaymentSimulated,
        }),
      },
      events: {
        create: {
          status: 'awaiting_payment',
          message: TEXTS.orders.events.created,
          author: 'system',
        },
      },
    };
  }
}
