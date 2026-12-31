import type { Request } from 'express';
import { HttpResponse, type ControllerResponse } from '../../utils/HttpResponse.js';
import type { PaginatedResult } from '../../utils/pagination.js';
import {
  createOrderSchema,
  getOrdersSchema,
  idempotencyKeySchema,
  updateOrderStatusSchema,
  type CreatedOrderDto,
  type OrderDto,
} from './order.model.js';
import type { OrderService } from './order.service.js';

export class OrderController {
  constructor(private readonly orderService: OrderService) {}

  async getShipping(): Promise<ControllerResponse<{ shippingInCents: number }>> {
    return HttpResponse.ok({ shippingInCents: this.orderService.getShippingInCents() });
  }

  async createOrder(req: Request): Promise<ControllerResponse<CreatedOrderDto>> {
    const idempotencyKey = idempotencyKeySchema.parse(req.get('Idempotency-Key'));
    const input = createOrderSchema.parse(req.body);
    return HttpResponse.created(await this.orderService.createOrder(input, idempotencyKey));
  }

  async getOrders(req: Request): Promise<ControllerResponse<PaginatedResult<OrderDto>>> {
    return HttpResponse.ok(await this.orderService.getOrders(getOrdersSchema.parse(req.query)));
  }

  async getOrderById(req: Request): Promise<ControllerResponse<OrderDto>> {
    return HttpResponse.ok(await this.orderService.getOrderById(req.params.id as string));
  }

  async updateStatus(req: Request): Promise<ControllerResponse<OrderDto>> {
    const input = updateOrderStatusSchema.parse(req.body);
    return HttpResponse.ok(await this.orderService.updateStatus(req.params.id as string, input));
  }
}
