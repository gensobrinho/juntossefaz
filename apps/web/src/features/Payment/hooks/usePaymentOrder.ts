import { useQuery } from '@tanstack/react-query';
import { getApiErrorStatus } from '../../../shared/api/apiError';
import paymentManager from '../services';
import { PaymentQueryEnum } from '../types/PaymentQueryEnum';

const POLLING_INTERVAL_MS = 4000;

export function usePaymentOrder(token: string) {
  const query = useQuery({
    queryKey: [PaymentQueryEnum.getPaymentOrder, token],
    queryFn: () => paymentManager.getPaymentOrder(token),
    retry: false,
    refetchInterval: ({ state }) =>
      (state.data?.status === 'awaiting_payment' ? POLLING_INTERVAL_MS : false),
  });

  return {
    order: query.data ?? null,
    isLoading: query.isLoading,
    isNotFound: getApiErrorStatus(query.error) === 404,
    refetch: query.refetch,
  };
}
