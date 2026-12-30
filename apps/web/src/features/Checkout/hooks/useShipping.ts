import { useQuery } from '@tanstack/react-query';
import checkoutManager from '../services';

export function useShipping() {
  const query = useQuery({
    queryKey: ['shipping'],
    queryFn: () => checkoutManager.getShippingInCents(),
  });

  return {
    shippingInCents: query.data ?? null,
    error: query.error,
    refetch: query.refetch,
  };
}
