import { mockGetProducts } from '../mocks/product-responses.mock';
import type { IProductRepository, TGetProductsParams } from '../types/IProductRepository';

export class ProductRepository implements IProductRepository {
  getProducts(params: TGetProductsParams) {
    return mockGetProducts(params);
  }
}
