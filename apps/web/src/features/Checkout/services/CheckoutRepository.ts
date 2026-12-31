import { ORDER_API, type DemoApi } from '@shared/api';
import type { ICheckoutRepository, TCreatedOrder, TCreateOrderPayload } from '../types/ICheckoutRepository';

const { ENTRY_POINTS } = ORDER_API;
const CREATE_TIMEOUT_MS = 20_000;

export class CheckoutRepository implements ICheckoutRepository {
  constructor(private readonly api: DemoApi) {}

  async getShippingInCents() {
    const response = await this.api.get<{ shippingInCents: number }>(ENTRY_POINTS.SHIPPING);
    return response.data.shippingInCents;
  }

  async createOrder({ idempotencyKey, ...order }: TCreateOrderPayload) {
    const response = await this.api.post<TCreatedOrder>(ENTRY_POINTS.ORDERS, order, {
      headers: { 'Idempotency-Key': idempotencyKey },
      timeout: CREATE_TIMEOUT_MS,
    });
    return response.data;
  }
}
