import { jest } from '@jest/globals';
import { PaymentManager } from '../services/PaymentManager';
import {
  mockCancelPayment,
  mockGetPaymentOrder,
  mockRetryPayment,
  mockSimulateOutcome,
} from './payment-responses.mock';

jest.mock('../services', () => ({
  __esModule: true,
  default: new PaymentManager({
    getPaymentOrder: mockGetPaymentOrder,
    retryPayment: mockRetryPayment,
    cancelPayment: mockCancelPayment,
    confirmPayment: (token) => mockSimulateOutcome(token, 'approved'),
    simulateOutcome: mockSimulateOutcome,
  }),
}));
