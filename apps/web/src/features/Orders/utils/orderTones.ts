import type { BadgeTone } from '@shared/components';
import type { TOrderStatus, TPaymentStatus } from '../types/TOrder';

export const ORDER_STATUS_TONES: Record<TOrderStatus, BadgeTone> = {
  awaiting_payment: 'warning',
  paid: 'success',
  preparing: 'info',
  shipped: 'info',
  completed: 'success',
  cancelled: 'neutral',
};

export const PAYMENT_STATUS_TONES: Record<TPaymentStatus, BadgeTone> = {
  pending: 'warning',
  approved: 'success',
  declined: 'danger',
  expired: 'neutral',
  cancelled: 'neutral',
  refunded: 'neutral',
};
