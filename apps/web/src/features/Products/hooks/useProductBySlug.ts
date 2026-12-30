import { useQuery } from '@tanstack/react-query';
import { getApiErrorStatus } from '../../../shared/api/apiError';
import productManager from '../services';
import { ProductQueryEnum } from '../types/ProductQueryEnum';

export function useProductBySlug(slug: string) {
  const query = useQuery({
    queryKey: [ProductQueryEnum.getProductBySlug, slug],
    queryFn: () => productManager.getProductBySlug(slug),
    retry: false,
  });

  return {
    product: query.data ?? null,
    isLoading: query.isLoading,
    isNotFound: getApiErrorStatus(query.error) === 404,
    refetch: query.refetch,
  };
}
