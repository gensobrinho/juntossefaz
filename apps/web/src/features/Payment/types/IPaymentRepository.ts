import type { TAddress, TOrder, TOrderEvent } from '../../Orders/types/TOrder';

export type TPaymentOrder = Pick<
  TOrder,
  | 'number'
  | 'items'
  | 'subtotalInCents'
  | 'shippingInCents'
  | 'totalInCents'
  | 'status'
  | 'payment'
  | 'createdAt'
> & {
  delivery: Pick<TAddress, 'district' | 'city' | 'state'> & Pick<TOrder, 'carrier' | 'trackingCode'>;
  history: Array<Omit<TOrderEvent, 'author'>>;
  isSimulated: boolean;
};

export type TSimulatedOutcome = 'approved' | 'declined' | 'expired';

export interface IPaymentRepository {
  getPaymentOrder(token: string): Promise<TPaymentOrder>;
  retryPayment(token: string): Promise<TPaymentOrder>;
  cancelPayment(token: string): Promise<TPaymentOrder>;
  confirmPayment(token: string): Promise<TPaymentOrder>;
  simulateOutcome(token: string, outcome: TSimulatedOutcome): Promise<TPaymentOrder>;
}
