import {
  mockCreateProduct,
  mockDeleteProduct,
  mockGetCategories,
  mockGetProductById,
  mockGetProductBySlug,
  mockGetProducts,
  mockUpdateProduct,
} from '../mocks/product-responses.mock';
import type { IProductRepository, TGetProductsParams, TProductPayload } from '../types/IProductRepository';

export class ProductRepository implements IProductRepository {
  getProducts(params: TGetProductsParams) {
    return mockGetProducts(params);
  }

  getProductBySlug(slug: string) {
    return mockGetProductBySlug(slug);
  }

  getProductById(id: string) {
    return mockGetProductById(id);
  }

  getCategories() {
    return mockGetCategories();
  }

  createProduct(payload: TProductPayload) {
    return mockCreateProduct(payload);
  }

  updateProduct(id: string, payload: TProductPayload) {
    return mockUpdateProduct(id, payload);
  }

  deleteProduct(id: string) {
    return mockDeleteProduct(id);
  }
}
