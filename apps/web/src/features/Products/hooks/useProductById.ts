import { useQuery } from '@tanstack/react-query';
import { getApiErrorStatus } from '../../../shared/api/apiError';
import productManager from '../services';
import { ProductQueryEnum } from '../types/ProductQueryEnum';

export function useProductById(id: string) {
  const query = useQuery({
    queryKey: [ProductQueryEnum.getProductById, id],
    queryFn: () => productManager.getProductById(id),
    retry: false,
    gcTime: 0,
  });

  return {
    product: query.data ?? null,
    isLoading: query.isLoading,
    isNotFound: getApiErrorStatus(query.error) === 404,
    refetch: query.refetch,
  };
}
