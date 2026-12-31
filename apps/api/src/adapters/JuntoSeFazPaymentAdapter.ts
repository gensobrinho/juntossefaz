import { createHmac, randomUUID, timingSafeEqual } from 'node:crypto';
import type { IncomingHttpHeaders } from 'node:http';
import { z } from 'zod';
import TEXTS from '../i18n/index.js';
import { ErrorIdEnum } from '../types/ErrorIdEnum.js';
import { AppError } from '../utils/AppError.js';
import type {
  GatewayConfirmationInput,
  GatewayPayment,
  GatewayPaymentAction,
  GatewayPaymentInput,
  GatewayPaymentStatus,
  GatewayWebhookEvent,
  PaymentAdapter,
} from './types.js';

export const WEBHOOK_SIGNATURE_HEADER = 'JuntoSeFaz-Signature';

const REQUEST_TIMEOUT_IN_MS = 5_000;
const SIGNATURE_TOLERANCE_IN_SECONDS = 5 * 60;
const SIGNATURE_PATTERN = /^t=(\d{1,12}),v1=([a-f0-9]{64})$/;

const statusSchema = z
  .enum(['pending', 'approved', 'declined', 'failed', 'expired', 'cancelled', 'refunded'])
  .transform((status): GatewayPaymentStatus => (status === 'failed' ? 'declined' : status));

const paymentSchema = z.object({
  id: z.string().min(1),
  status: statusSchema,
  pix_code: z.string().min(1).optional(),
});

export const webhookSchema = z.object({
  id: z.string().min(1).max(100),
  data: z.object({
    id: z.string().min(1).max(200),
    status: statusSchema,
    amount: z.number().positive(),
    currency: z.literal('BRL'),
  }),
});

type JuntoSeFazConfig = {
  apiUrl: string;
  token: string;
  webhookSecret: string;
  webhookUrl: string;
};

export class JuntoSeFazPaymentAdapter implements PaymentAdapter {
  constructor(private readonly config: JuntoSeFazConfig) {}

  async createPayment(input: GatewayPaymentInput): Promise<GatewayPayment> {
    const payment = await this.post('/payments', {
      amount: input.amountInCents / 100,
      currency: 'BRL',
      reference: input.reference,
      method: input.method,
    });
    return { id: payment.id, status: payment.status, pixCode: payment.pix_code ?? null };
  }

  async runAction(paymentId: string, action: GatewayPaymentAction): Promise<GatewayPaymentStatus> {
    const payment = await this.post(`/payments/${encodeURIComponent(paymentId)}/${action}`, {});
    if (payment.id !== paymentId) {
      throw this.createError(TEXTS.payments.log.unexpectedPayment);
    }
    return payment.status;
  }

  async requestConfirmation({ paymentId, amountInCents }: GatewayConfirmationInput): Promise<void> {
    const status = await this.runAction(paymentId, 'approve');
    const response = await this.sendWebhook({ paymentId, amountInCents, status });
    if (!response.ok) {
      throw this.createError(TEXTS.payments.log.webhookRefused(response.status));
    }
  }

  /** JuntoSeFaz does not notify anyone, so the notice it should send leaves from here. */
  async sendWebhook(event: Omit<GatewayWebhookEvent, 'id'>): Promise<Response> {
    const body = JSON.stringify({
      id: `evt_${randomUUID()}`,
      data: {
        id: event.paymentId,
        status: event.status,
        amount: event.amountInCents / 100,
        currency: 'BRL',
      },
    });
    try {
      return await fetch(this.config.webhookUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          [WEBHOOK_SIGNATURE_HEADER]: this.signWebhook(body),
        },
        body,
        redirect: 'error',
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_IN_MS),
      });
    } catch (error) {
      throw this.createError(String(error));
    }
  }

  readWebhook(rawBody: Buffer, headers: IncomingHttpHeaders): GatewayWebhookEvent {
    const signature = headers[WEBHOOK_SIGNATURE_HEADER.toLowerCase()];
    if (!this.isValidSignature(rawBody, signature)) {
      throw new AppError(401, ErrorIdEnum.invalidSignature, TEXTS.payments.invalidSignature);
    }

    let body: unknown;
    try {
      body = JSON.parse(rawBody.toString('utf8'));
    } catch {
      throw new AppError(400, ErrorIdEnum.invalidJson, TEXTS.http.invalidJson);
    }

    const { id, data } = webhookSchema.parse(body);
    return {
      id,
      paymentId: data.id,
      status: data.status,
      amountInCents: Math.round(data.amount * 100),
    };
  }

  signWebhook(rawBody: Buffer | string, timestamp = Math.floor(Date.now() / 1000)): string {
    const hash = createHmac('sha256', this.config.webhookSecret)
      .update(`${timestamp}.`)
      .update(rawBody)
      .digest('hex');
    return `t=${timestamp},v1=${hash}`;
  }

  private isValidSignature(rawBody: Buffer, signature: string | string[] | undefined): boolean {
    const match = SIGNATURE_PATTERN.exec(String(signature));
    if (!this.config.webhookSecret || !match) {
      return false;
    }

    const timestamp = Number(match[1]);
    if (Math.abs(Date.now() / 1000 - timestamp) > SIGNATURE_TOLERANCE_IN_SECONDS) {
      return false;
    }
    const expected = this.signWebhook(rawBody, timestamp);
    return timingSafeEqual(Buffer.from(expected), Buffer.from(`t=${timestamp},v1=${match[2]}`));
  }

  private async post(path: string, body: object): Promise<z.infer<typeof paymentSchema>> {
    if (!this.config.token) {
      throw this.createError(TEXTS.payments.log.tokenMissing);
    }

    try {
      const response = await fetch(`${this.config.apiUrl}${path}`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${this.config.token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
        redirect: 'error',
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_IN_MS),
      });
      if (!response.ok) {
        throw this.createError(TEXTS.payments.log.httpStatus(response.status));
      }
      return paymentSchema.parse(await response.json());
    } catch (error) {
      throw error instanceof AppError ? error : this.createError(String(error));
    }
  }

  private createError(reason: string): AppError {
    console.error(TEXTS.payments.log.gatewayFailed, reason);
    return new AppError(502, ErrorIdEnum.gatewayUnavailable, TEXTS.payments.gatewayUnavailable);
  }
}
