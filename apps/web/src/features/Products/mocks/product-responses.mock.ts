import { mockResponse } from '../../../shared/mocks/mockApi';
import { paginate } from '../../../shared/utils/paginate';
import type { TGetProductsParams } from '../types/IProductRepository';
import { createProductSeed } from './products.mock';

export async function mockGetProducts(params: TGetProductsParams) {
  const products = createProductSeed()
    .filter((product) => !params.status || product.status === params.status);
  return mockResponse(paginate(products, params.page ?? 1, params.limit ?? 12));
}
