import { jest } from '@jest/globals';
import type { IProductRepository, TProductPayload } from '../types/IProductRepository';

export const PRODUCT_TEST_PAYLOAD: TProductPayload = {
  name: 'Produto de teste',
  category: 'Casa',
  summary: 'Resumo',
  description: 'Descrição',
  priceInCents: 1000,
  stock: 2,
  images: [],
  status: 'active',
  isFeatured: false,
};

export function createProductManagerMocks() {
  const repository = {
    getCatalog: jest.fn<IProductRepository['getCatalog']>(),
    getAdminProducts: jest.fn<IProductRepository['getAdminProducts']>(),
    getProductBySlug: jest.fn<IProductRepository['getProductBySlug']>(),
    getProductById: jest.fn<IProductRepository['getProductById']>(),
    getCategories: jest.fn<IProductRepository['getCategories']>(),
    createProduct: jest.fn<IProductRepository['createProduct']>(),
    updateProduct: jest.fn<IProductRepository['updateProduct']>(),
    deleteProduct: jest.fn<IProductRepository['deleteProduct']>(),
  } satisfies jest.Mocked<IProductRepository>;
  return { repository };
}
