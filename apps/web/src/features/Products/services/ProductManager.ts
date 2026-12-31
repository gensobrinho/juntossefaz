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
    return this.repository.getCatalog({
      ...params,
      page: params.page ?? 1,
      limit: params.limit ?? CATALOG_PAGE_SIZE,
    });
  }

  getAdminProducts(params: TGetProductsParams): Promise<TPaginated<TProduct>> {
    return this.repository.getAdminProducts({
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

  saveProduct(current: TProduct | null, payload: TProductPayload): Promise<TProduct> {
    const normalized = normalizePayload(payload);
    if (!current) {
      return this.repository.createProduct(normalized);
    }

    const { stock, ...fields } = normalized;
    return this.repository.updateProduct(
      current.id,
      stock === current.stock ? fields : { ...fields, stock, previousStock: current.stock },
    );
  }

  deleteProduct(id: string): Promise<void> {
    return this.repository.deleteProduct(id);
  }
}
