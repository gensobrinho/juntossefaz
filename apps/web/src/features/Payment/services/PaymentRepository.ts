import { ORDER_API, type DemoApi } from '@shared/api';
import type { IPaymentRepository, TPaymentOrder, TSimulatedOutcome } from '../types/IPaymentRepository';

const getOrderUrl = (token: string) => `${ORDER_API.ENTRY_POINTS.ORDERS}/${encodeURIComponent(token)}`;

export class PaymentRepository implements IPaymentRepository {
  constructor(private readonly api: DemoApi) {}

  async getPaymentOrder(token: string) {
    const response = await this.api.get<TPaymentOrder>(getOrderUrl(token));
    return response.data;
  }

  async retryPayment(token: string) {
    const response = await this.api.post<TPaymentOrder>(`${getOrderUrl(token)}/payments`);
    return response.data;
  }

  async cancelPayment(token: string) {
    const response = await this.api.post<TPaymentOrder>(`${getOrderUrl(token)}/cancel`);
    return response.data;
  }

  async confirmPayment(token: string) {
    const response = await this.api.post<TPaymentOrder>(`${getOrderUrl(token)}/confirm`);
    return response.data;
  }

  async simulateOutcome(token: string, outcome: TSimulatedOutcome) {
    const response = await this.api.post<TPaymentOrder>(`${getOrderUrl(token)}/simulate`, { outcome });
    return response.data;
  }
}
