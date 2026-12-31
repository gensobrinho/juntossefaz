import { z } from 'zod';
import type { OrderDto, OrderEventDto } from '../orders/order.model.js';

export const simulateOutcomeSchema = z.object({
  outcome: z.enum(['approved', 'declined', 'expired']),
});

export type SimulatedOutcome = z.infer<typeof simulateOutcomeSchema>['outcome'];

export type PaymentOrderDto = Pick<
  OrderDto,
  | 'number'
  | 'items'
  | 'subtotalInCents'
  | 'shippingInCents'
  | 'totalInCents'
  | 'status'
  | 'payment'
  | 'createdAt'
> & {
  delivery: Pick<OrderDto['address'], 'district' | 'city' | 'state'> &
    Pick<OrderDto, 'carrier' | 'trackingCode'>;
  history: Array<Omit<OrderEventDto, 'author'>>;
  isSimulated: boolean;
};
