import { jest } from '@jest/globals';
import type { IProductRepository } from '../types/IProductRepository';

export function createProductManagerMocks() {
  const repository = {
    getProducts: jest.fn<IProductRepository['getProducts']>(),
  } satisfies jest.Mocked<IProductRepository>;
  return { repository };
}
