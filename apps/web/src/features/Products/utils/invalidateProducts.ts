import type { QueryClient } from '@tanstack/react-query';
import { ProductQueryEnum } from '../types/ProductQueryEnum';

export function invalidateProducts(queryClient: QueryClient) {
  Object.values(ProductQueryEnum).forEach((key) => {
    void queryClient.invalidateQueries({ queryKey: [key] });
  });
}
