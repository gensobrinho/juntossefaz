import { createMockStore, MockApiError, mockResponse } from '../../../shared/mocks/mockApi';
import { normalizeText } from '../../../shared/utils/format';
import { paginate } from '../../../shared/utils/paginate';
import type { TGetProductsParams } from '../types/IProductRepository';
import type { TProduct, TProductSort } from '../types/TProduct';
import { createProductSeed } from './products.mock';

export const productMockStore = createMockStore<TProduct[]>('products', createProductSeed);

const COMPARATORS: Record<TProductSort, (a: TProduct, b: TProduct) => number> = {
  recent: (a, b) => b.createdAt.localeCompare(a.createdAt),
  'price-asc': (a, b) => a.priceInCents - b.priceInCents,
  'price-desc': (a, b) => b.priceInCents - a.priceInCents,
  name: (a, b) => a.name.localeCompare(b.name, 'pt-BR'),
};

export async function mockGetProducts(params: TGetProductsParams) {
  const search = normalizeText(params.search ?? '');
  const products = productMockStore.read()
    .filter((product) => !search || normalizeText(`${product.name} ${product.category}`).includes(search))
    .filter((product) => !params.category || product.category === params.category)
    .filter((product) => !params.status || product.status === params.status)
    .sort(COMPARATORS[params.sort ?? 'recent']);
  return mockResponse(paginate(products, params.page ?? 1, params.limit ?? 12));
}

export async function mockGetProductBySlug(slug: string) {
  const product = productMockStore.read().find((item) => item.slug === slug && item.status === 'active');
  if (!product) {
    throw new MockApiError(404, 'product_not_found', 'Produto não encontrado.');
  }
  return mockResponse(product);
}

export async function mockGetCategories() {
  const active = productMockStore.read().filter((product) => product.status === 'active');
  const categories = [...new Set(active.map((product) => product.category))];
  return mockResponse(categories.sort((a, b) => a.localeCompare(b, 'pt-BR')));
}
