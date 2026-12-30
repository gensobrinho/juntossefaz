import {
  mockCancelPayment,
  mockGetPaymentOrder,
  mockRetryPayment,
  mockSimulateOutcome,
} from '../mocks/payment-responses.mock';
import type { IPaymentRepository, TSimulatedOutcome } from '../types/IPaymentRepository';

export class PaymentRepository implements IPaymentRepository {
  getPaymentOrder(token: string) {
    return mockGetPaymentOrder(token);
  }

  retryPayment(token: string) {
    return mockRetryPayment(token);
  }

  cancelPayment(token: string) {
    return mockCancelPayment(token);
  }

  simulateOutcome(token: string, outcome: TSimulatedOutcome) {
    return mockSimulateOutcome(token, outcome);
  }
}
