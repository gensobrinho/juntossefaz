import { mockGetCategories, mockGetProductBySlug, mockGetProducts } from '../mocks/product-responses.mock';
import type { IProductRepository, TGetProductsParams } from '../types/IProductRepository';

export class ProductRepository implements IProductRepository {
  getProducts(params: TGetProductsParams) {
    return mockGetProducts(params);
  }

  getProductBySlug(slug: string) {
    return mockGetProductBySlug(slug);
  }

  getCategories() {
    return mockGetCategories();
  }
}
