import { useQuery } from '@tanstack/react-query';
import type { TOrderStatus } from '@features/Orders/types/TOrder';
import { getApiErrorStatus } from '../../../shared/api/apiError';
import paymentManager from '../services';
import { PaymentQueryEnum } from '../types/PaymentQueryEnum';

const PAYMENT_POLLING_INTERVAL_MS = 4_000;
const DELIVERY_POLLING_INTERVAL_MS = 30_000;

function getPollingInterval(status?: TOrderStatus): number | false {
  if (!status || status === 'completed' || status === 'cancelled') {
    return false;
  }
  return status === 'awaiting_payment' ? PAYMENT_POLLING_INTERVAL_MS : DELIVERY_POLLING_INTERVAL_MS;
}

export function usePaymentOrder(token: string) {
  const query = useQuery({
    queryKey: [PaymentQueryEnum.getPaymentOrder, token],
    queryFn: () => paymentManager.getPaymentOrder(token),
    retry: false,
    refetchInterval: ({ state }) => getPollingInterval(state.data?.status),
  });

  return {
    order: query.data ?? null,
    isLoading: query.isLoading,
    isNotFound: getApiErrorStatus(query.error) === 404,
    refetch: query.refetch,
  };
}
