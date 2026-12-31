import type { TOrder } from '../../Orders/types/TOrder';

export type TPaymentOrder = Pick<
  TOrder,
  'number' | 'items' | 'subtotalInCents' | 'shippingInCents' | 'totalInCents' | 'status' | 'payment'
> & { isSimulated: boolean };

export type TSimulatedOutcome = 'approved' | 'declined' | 'expired';

export interface IPaymentRepository {
  getPaymentOrder(token: string): Promise<TPaymentOrder>;
  retryPayment(token: string): Promise<TPaymentOrder>;
  cancelPayment(token: string): Promise<TPaymentOrder>;
  simulateOutcome(token: string, outcome: TSimulatedOutcome): Promise<TPaymentOrder>;
}
