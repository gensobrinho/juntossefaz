import type { TPaginated } from '../../../shared/types/TPaginated';
import type { TProduct, TProductSort } from './TProduct';

export type TGetProductsParams = {
  search?: string;
  category?: string;
  sort?: TProductSort;
  page?: number;
  limit?: number;
};

export type TProductPayload = Omit<TProduct, 'id' | 'slug' | 'createdAt' | 'updatedAt'>;

export type TProductUpdatePayload = Omit<TProductPayload, 'stock'> & {
  stock?: number;
  previousStock?: number;
};

export interface IProductRepository {
  getCatalog(params: TGetProductsParams): Promise<TPaginated<TProduct>>;
  getAdminProducts(params: TGetProductsParams): Promise<TPaginated<TProduct>>;
  getProductBySlug(slug: string): Promise<TProduct>;
  getProductById(id: string): Promise<TProduct>;
  getCategories(): Promise<string[]>;
  createProduct(payload: TProductPayload): Promise<TProduct>;
  updateProduct(id: string, payload: TProductUpdatePayload): Promise<TProduct>;
  deleteProduct(id: string): Promise<void>;
}
