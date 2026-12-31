import { useQuery } from '@tanstack/react-query';
import { getApiErrorStatus } from '../../../shared/api/apiError';
import orderManager from '../services';
import { OrderQueryEnum } from '../types/OrderQueryEnum';

const POLLING_INTERVAL_MS = 10_000;

export function useOrderDetails(id: string) {
  const query = useQuery({
    queryKey: [OrderQueryEnum.getOrderById, id],
    queryFn: () => orderManager.getOrderById(id),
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
