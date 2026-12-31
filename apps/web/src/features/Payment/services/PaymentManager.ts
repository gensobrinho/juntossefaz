import type { IPaymentRepository, TPaymentOrder, TSimulatedOutcome } from '../types/IPaymentRepository';

export class PaymentManager {
  constructor(private readonly repository: IPaymentRepository) {}

  getPaymentOrder(token: string): Promise<TPaymentOrder> {
    return this.repository.getPaymentOrder(token);
  }

  retryPayment(token: string): Promise<TPaymentOrder> {
    return this.repository.retryPayment(token);
  }

  cancelPayment(token: string): Promise<TPaymentOrder> {
    return this.repository.cancelPayment(token);
  }

  confirmPayment(token: string): Promise<TPaymentOrder> {
    return this.repository.confirmPayment(token);
  }

  simulateOutcome(token: string, outcome: TSimulatedOutcome): Promise<TPaymentOrder> {
    return this.repository.simulateOutcome(token, outcome);
  }
}
