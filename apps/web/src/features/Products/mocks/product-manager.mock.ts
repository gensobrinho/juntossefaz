import { jest } from '@jest/globals';
import type { IProductRepository } from '../types/IProductRepository';

export function createProductManagerMocks() {
  const repository = {
    getProducts: jest.fn<IProductRepository['getProducts']>(),
    getProductBySlug: jest.fn<IProductRepository['getProductBySlug']>(),
    getCategories: jest.fn<IProductRepository['getCategories']>(),
  } satisfies jest.Mocked<IProductRepository>;
  return { repository };
}
