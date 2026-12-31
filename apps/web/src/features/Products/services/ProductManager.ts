import type { TPaginated } from '../../../shared/types/TPaginated';
import type { IProductRepository, TGetProductsParams, TProductPayload } from '../types/IProductRepository';
import type { TProduct } from '../types/TProduct';

export const CATALOG_PAGE_SIZE = 8;
export const ADMIN_PAGE_SIZE = 10;

function normalizePayload(payload: TProductPayload): TProductPayload {
  return {
    ...payload,
    name: payload.name.trim(),
    category: payload.category.trim(),
    summary: payload.summary.trim(),
    description: payload.description.trim(),
  };
}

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

  getAdminProducts(params: TGetProductsParams): Promise<TPaginated<TProduct>> {
    return this.repository.getProducts({
      ...params,
      page: params.page ?? 1,
      limit: params.limit ?? ADMIN_PAGE_SIZE,
    });
  }

  getProductBySlug(slug: string): Promise<TProduct> {
    return this.repository.getProductBySlug(slug);
  }

  getProductById(id: string): Promise<TProduct> {
    return this.repository.getProductById(id);
  }

  getCategories(): Promise<string[]> {
    return this.repository.getCategories();
  }

  saveProduct(id: string | null, payload: TProductPayload): Promise<TProduct> {
    const normalized = normalizePayload(payload);
    return id
      ? this.repository.updateProduct(id, normalized)
      : this.repository.createProduct(normalized);
  }

  deleteProduct(id: string): Promise<void> {
    return this.repository.deleteProduct(id);
  }
}
