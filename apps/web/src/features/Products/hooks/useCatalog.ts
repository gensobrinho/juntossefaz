import { useQuery } from '@tanstack/react-query';
import productManager from '../services';
import type { TGetProductsParams } from '../types/IProductRepository';
import { ProductQueryEnum } from '../types/ProductQueryEnum';

export function useCatalog(params: TGetProductsParams = {}) {
  const query = useQuery({
    queryKey: [ProductQueryEnum.getProducts, 'catalog', params],
    queryFn: () => productManager.getCatalog(params),
  });

  return {
    products: query.data?.data ?? [],
    isLoading: query.isLoading,
    error: query.error,
    refetch: query.refetch,
  };
}
