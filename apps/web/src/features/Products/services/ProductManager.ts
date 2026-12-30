import type { TPaginated } from '../../../shared/types/TPaginated';
import type { IProductRepository, TGetProductsParams } from '../types/IProductRepository';
import type { TProduct } from '../types/TProduct';

export const CATALOG_PAGE_SIZE = 8;

export class ProductManager {
  constructor(private readonly repository: IProductRepository) {}

  getCatalog(params: TGetProductsParams): Promise<TPaginated<TProduct>> {
    return this.repository.getProducts({
      ...params,
      status: 'active',
      page: params.page ?? 1,
      limit: params.limit ?? CATALOG_PAGE_SIZE,
    });
  }

  getProductBySlug(slug: string): Promise<TProduct> {
    return this.repository.getProductBySlug(slug);
  }

  getCategories(): Promise<string[]> {
    return this.repository.getCategories();
  }
}
