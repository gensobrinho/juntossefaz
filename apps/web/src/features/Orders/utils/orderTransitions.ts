import type { TOrder, TOrderStatus } from '../types/TOrder';

const NEXT_STATUS: Partial<Record<TOrderStatus, TOrderStatus>> = {
  paid: 'preparing',
  preparing: 'shipped',
  shipped: 'completed',
};

const CANCELLABLE: TOrderStatus[] = ['awaiting_payment', 'paid', 'preparing'];

export function getNextStatus(order: Pick<TOrder, 'status' | 'payment'>): TOrderStatus | null {
  if (order.payment.status !== 'approved') {
    return null;
  }
  return NEXT_STATUS[order.status] ?? null;
}

export const canCancelOrder = (order: Pick<TOrder, 'status'>) => CANCELLABLE.includes(order.status);

export const canChangeStatus = (
  order: Pick<TOrder, 'status' | 'payment'>,
  status: TOrderStatus,
) => (status === 'cancelled' ? canCancelOrder(order) : getNextStatus(order) === status);
