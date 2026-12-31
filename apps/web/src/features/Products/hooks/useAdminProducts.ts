import { keepPreviousData, useQuery } from '@tanstack/react-query';
import productManager from '../services';
import type { TGetProductsParams } from '../types/IProductRepository';
import { ProductQueryEnum } from '../types/ProductQueryEnum';

export function useAdminProducts(params: TGetProductsParams) {
  const query = useQuery({
    queryKey: [ProductQueryEnum.getProducts, 'admin', params],
    queryFn: () => productManager.getAdminProducts(params),
    placeholderData: keepPreviousData,
  });

  return {
    products: query.data?.data ?? [],
    total: query.data?.total ?? 0,
    limit: query.data?.limit ?? 1,
    isLoading: query.isLoading,
    error: query.error,
    refetch: query.refetch,
  };
}
