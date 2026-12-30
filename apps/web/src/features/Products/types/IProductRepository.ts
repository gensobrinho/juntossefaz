import type { TPaginated } from '../../../shared/types/TPaginated';
import type { TProduct, TProductStatus } from './TProduct';

export type TGetProductsParams = {
  status?: TProductStatus;
  page?: number;
  limit?: number;
};

export interface IProductRepository {
  getProducts(params: TGetProductsParams): Promise<TPaginated<TProduct>>;
}
