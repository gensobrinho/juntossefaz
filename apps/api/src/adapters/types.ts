import type { IncomingHttpHeaders } from 'node:http';

export interface IHashAdapter {
  hash(plain: string): Promise<string>;
  compare(plain: string, hashed: string): Promise<boolean>;
}

export type JwtPayload = {
  sub: string;
};

export type GatewayPaymentStatus =
  | 'pending'
  | 'approved'
  | 'declined'
  | 'expired'
  | 'cancelled'
  | 'refunded';

export type GatewayPaymentAction = 'approve' | 'decline' | 'expire' | 'cancel' | 'refund';

export type GatewayPayment = {
  id: string;
  status: GatewayPaymentStatus;
  pixCode: string | null;
};

export type GatewayPaymentInput = {
  reference: string;
  amountInCents: number;
  method: 'pix' | 'credit_card';
};

export type GatewayConfirmationInput = {
  paymentId: string;
  amountInCents: number;
};

export type GatewayWebhookEvent = {
  id: string;
  paymentId: string;
  status: GatewayPaymentStatus;
  amountInCents: number;
};

export interface PaymentAdapter {
  createPayment(input: GatewayPaymentInput): Promise<GatewayPayment>;
  runAction(paymentId: string, action: GatewayPaymentAction): Promise<GatewayPaymentStatus>;
  /** The result arrives through the webhook, never in the return. */
  requestConfirmation(input: GatewayConfirmationInput): Promise<void>;
  readWebhook(rawBody: Buffer, headers: IncomingHttpHeaders): GatewayWebhookEvent;
}

export type EmailMessage = {
  to: string;
  subject: string;
  html: string;
  text: string;
};

export interface EmailAdapter {
  send(message: EmailMessage): Promise<void>;
}

export interface IJwtAdapter {
  sign(payload: JwtPayload): string;
  verify(token: string): JwtPayload;
}
