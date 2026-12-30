import { useQuery } from '@tanstack/react-query';
import productManager from '../services';
import { ProductQueryEnum } from '../types/ProductQueryEnum';

export function useCategories() {
  const query = useQuery({
    queryKey: [ProductQueryEnum.getCategories],
    queryFn: () => productManager.getCategories(),
  });

  return { categories: query.data ?? [], isLoading: query.isLoading };
}
