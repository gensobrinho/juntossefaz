import { keepPreviousData, useQuery } from '@tanstack/react-query';
import productManager from '../services';
import type { TGetProductsParams } from '../types/IProductRepository';
import { ProductQueryEnum } from '../types/ProductQueryEnum';

export function useCatalog(params: TGetProductsParams = {}) {
  const query = useQuery({
    queryKey: [ProductQueryEnum.getProducts, 'catalog', params],
    queryFn: () => productManager.getCatalog(params),
    placeholderData: keepPreviousData,
  });

  return {
    products: query.data?.data ?? [],
    total: query.data?.total ?? 0,
    limit: query.data?.limit ?? 1,
    isLoading: query.isLoading,
    isUpdating: query.isPlaceholderData,
    error: query.error,
    refetch: query.refetch,
  };
}
