import type { TPaginated } from '../../../shared/types/TPaginated';
import type { TProduct, TProductSort, TProductStatus } from './TProduct';

export type TGetProductsParams = {
  search?: string;
  category?: string;
  status?: TProductStatus;
  sort?: TProductSort;
  page?: number;
  limit?: number;
};

export interface IProductRepository {
  getProducts(params: TGetProductsParams): Promise<TPaginated<TProduct>>;
  getProductBySlug(slug: string): Promise<TProduct>;
  getCategories(): Promise<string[]>;
}
