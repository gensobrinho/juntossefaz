import { jest } from '@jest/globals';
import type { GatewayPaymentAction, GatewayPaymentStatus, PaymentAdapter } from '../../../../adapters/types.js';
import { ErrorIdEnum } from '../../../../types/ErrorIdEnum.js';
import { AppError } from '../../../../utils/AppError.js';

export const GATEWAY_ERROR = new AppError(502, ErrorIdEnum.gatewayUnavailable, 'indisponível');

const RESULTS: Record<GatewayPaymentAction, GatewayPaymentStatus> = {
  approve: 'approved',
  decline: 'declined',
  expire: 'expired',
  cancel: 'cancelled',
  refund: 'refunded',
};

export function createPaymentAdapterMock() {
  return {
    createPayment: jest.fn<PaymentAdapter['createPayment']>(async () => ({
      id: 'gateway-2',
      status: 'pending',
      pixCode: 'PIX',
    })),
    runAction: jest.fn<PaymentAdapter['runAction']>(async (_id, action) => RESULTS[action]),
    requestConfirmation: jest.fn<PaymentAdapter['requestConfirmation']>(async () => undefined),
    readWebhook: jest.fn<PaymentAdapter['readWebhook']>(),
  };
}
