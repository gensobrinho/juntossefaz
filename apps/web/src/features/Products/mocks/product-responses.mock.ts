import { createMockStore, MockApiError, mockResponse } from '../../../shared/mocks/mockApi';
import { normalizeText } from '../../../shared/utils/format';
import { paginate } from '../../../shared/utils/paginate';
import type { TGetProductsParams, TProductPayload, TProductUpdatePayload } from '../types/IProductRepository';
import type { TProduct, TProductSort, TProductStatus } from '../types/TProduct';
import { createProductSeed } from './products.mock';

export const productMockStore = createMockStore<TProduct[]>('products', createProductSeed);

const COMPARATORS: Record<TProductSort, (a: TProduct, b: TProduct) => number> = {
  recent: (a, b) => b.createdAt.localeCompare(a.createdAt),
  'price-asc': (a, b) => a.priceInCents - b.priceInCents,
  'price-desc': (a, b) => b.priceInCents - a.priceInCents,
  name: (a, b) => a.name.localeCompare(b.name, 'pt-BR'),
};

function requireProduct(product: TProduct | undefined): TProduct {
  if (!product) {
    throw new MockApiError(404, 'product_not_found', 'Produto não encontrado.');
  }
  return product;
}

function createUniqueSlug(name: string, products: TProduct[]): string {
  const base = normalizeText(name).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'produto';
  let slug = base;
  for (let suffix = 2; products.some((product) => product.slug === slug); suffix += 1) {
    slug = `${base}-${suffix}`;
  }
  return slug;
}

export async function mockGetProducts(params: TGetProductsParams & { status?: TProductStatus }) {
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
  return mockResponse(requireProduct(product));
}

export async function mockGetProductById(id: string) {
  return mockResponse(requireProduct(productMockStore.read().find((item) => item.id === id)));
}

export async function mockGetCategories() {
  const active = productMockStore.read().filter((product) => product.status === 'active');
  const categories = [...new Set(active.map((product) => product.category))];
  return mockResponse(categories.sort((a, b) => a.localeCompare(b, 'pt-BR')));
}

export async function mockCreateProduct(payload: TProductPayload) {
  const products = productMockStore.read();
  const now = new Date().toISOString();
  const product: TProduct = {
    ...payload,
    id: `prod-${Date.now()}`,
    slug: createUniqueSlug(payload.name, products),
    createdAt: now,
    updatedAt: now,
  };
  productMockStore.write([product, ...products]);
  return mockResponse(product);
}

export async function mockUpdateProduct(id: string, { previousStock, ...payload }: TProductUpdatePayload) {
  const products = productMockStore.read();
  const current = requireProduct(products.find((item) => item.id === id));
  if (previousStock !== undefined && previousStock !== current.stock) {
    throw new MockApiError(409, 'stock_changed', `O estoque mudou para ${current.stock}.`);
  }
  const updated: TProduct = { ...current, ...payload, updatedAt: new Date().toISOString() };
  productMockStore.write(products.map((item) => (item.id === id ? updated : item)));
  return mockResponse(updated);
}

export async function mockDeleteProduct(id: string) {
  const products = productMockStore.read();
  requireProduct(products.find((item) => item.id === id));
  productMockStore.write(products.filter((item) => item.id !== id));
  return mockResponse(undefined);
}
