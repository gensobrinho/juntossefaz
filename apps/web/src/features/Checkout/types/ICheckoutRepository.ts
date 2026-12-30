import type { TAddress, TCustomer, TPaymentMethod } from '../../Orders/types/TOrder';

export type TCreateOrderPayload = {
  idempotencyKey: string;
  customer: TCustomer;
  address: TAddress;
  items: Array<{ productId: string; quantity: number }>;
  paymentMethod: TPaymentMethod;
};

export type TCreatedOrder = {
  number: number;
  trackingToken: string;
};

export interface ICheckoutRepository {
  getShippingInCents(): Promise<number>;
  createOrder(payload: TCreateOrderPayload): Promise<TCreatedOrder>;
}
