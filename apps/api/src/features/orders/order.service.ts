import { createHash } from 'node:crypto';
import type { Prisma, Product } from '@prisma/client';
import TEXTS from '../../i18n/index.js';
import { ErrorIdEnum } from '../../types/ErrorIdEnum.js';
import { AppError } from '../../utils/AppError.js';
import { buildPaginatedResult, paginationSkip, type PaginatedResult } from '../../utils/pagination.js';
import { normalizeText } from '../../utils/text.js';
import type { ImageService } from '../images/image.service.js';
import type { NotificationService } from '../notifications/notification.service.js';
import type { PaymentService } from '../payments/payment.service.js';
import type { ProductImage } from '../products/product.model.js';
import type {
  CreatedOrderDto,
  CreateOrderInput,
  GetOrdersInput,
  OrderDto,
  UpdateOrderStatusInput,
} from './order.model.js';
import { toOrderDto } from './order.mapper.js';
import type { OrderDetails, OrderRepository } from './order.repository.js';
import {
  canAdvance,
  canCancel,
  PAYMENT_DEADLINE_IN_MS,
  requireOrder,
  SHIPPING_IN_CENTS,
} from './order.rules.js';

export class OrderService {
  constructor(
    private readonly orderRepository: OrderRepository,
    private readonly imageService: ImageService,
    private readonly paymentService: PaymentService,
    private readonly notificationService: NotificationService,
  ) {}

  getShippingInCents(): number {
    return SHIPPING_IN_CENTS;
  }

  async createOrder(input: CreateOrderInput, idempotencyKey: string): Promise<CreatedOrderDto> {
    await this.paymentService.expireOverdueOrders();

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
    await this.paymentService.chargeNewOrder(order.id);
    return { number: order.number, trackingToken: order.trackingToken };
  }

  async getOrders({
    page,
    limit,
    search,
    status,
  }: GetOrdersInput): Promise<PaginatedResult<OrderDto>> {
    await this.paymentService.expireOverdueOrders();
    const { items, total } = await this.orderRepository.findMany({
      search: normalizeText(search ?? '').replace(/^#/, '') || undefined,
      status,
      skip: paginationSkip(page, limit),
      take: limit,
    });
    return buildPaginatedResult(items.map((item) => this.toDto(item)), total, page, limit);
  }

  async getOrderById(id: string): Promise<OrderDto> {
    await this.paymentService.expireOverdueOrders();
    return this.toDto(requireOrder(await this.orderRepository.findById(id)));
  }

  async updateStatus(id: string, input: UpdateOrderStatusInput): Promise<OrderDto> {
    await this.getOrderById(id);

    const { status, message, carrier, trackingCode } = input;
    const updated = await this.orderRepository.change(id, async (order) => {
      const isAllowed = status === 'cancelled' ? canCancel(order) : canAdvance(order, status);
      if (!isAllowed) {
        throw new AppError(409, ErrorIdEnum.invalidTransition, TEXTS.orders.invalidTransition);
      }
      if (status === 'cancelled') {
        return this.paymentService.releasePayment(order, message, 'admin');
      }
      return {
        order: status === 'shipped' ? { status, carrier, trackingCode } : { status },
        event: { status, message, author: 'admin' },
      };
    });
    if (status === 'shipped') {
      void this.notificationService.sendOrderShipped(updated);
    }
    return this.toDto(updated);
  }

  private toDto(order: OrderDetails): OrderDto {
    return toOrderDto(order, this.imageService);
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
        create: { attempt: 1, method: paymentMethod, amountInCents: totalInCents },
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
