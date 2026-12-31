import { randomUUID } from 'node:crypto';
import type { PaymentMethod } from '@prisma/client';

export const createPaymentAttempt = (params: {
  attempt: number;
  method: PaymentMethod;
  amountInCents: number;
  isSimulated: boolean;
}) => {
  const { attempt, method, amountInCents, isSimulated } = params;
  const id = randomUUID();
  return {
    id,
    attempt,
    method,
    amountInCents,
    pixCode: isSimulated && method === 'pix' ? `SIMULACAO-PIX-NAO-PAGAVEL-${id}` : null,
  };
};
