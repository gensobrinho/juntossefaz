import { keepPreviousData, useQuery } from '@tanstack/react-query';
import orderManager from '../services';
import type { TGetOrdersParams } from '../types/IOrderRepository';
import { OrderQueryEnum } from '../types/OrderQueryEnum';

export function useOrders(params: TGetOrdersParams) {
  const query = useQuery({
    queryKey: [OrderQueryEnum.getOrders, params],
    queryFn: () => orderManager.getOrders(params),
    placeholderData: keepPreviousData,
  });

  return {
    orders: query.data?.data ?? [],
    total: query.data?.total ?? 0,
    limit: query.data?.limit ?? 1,
    isLoading: query.isLoading,
    error: query.error,
    refetch: query.refetch,
  };
}
