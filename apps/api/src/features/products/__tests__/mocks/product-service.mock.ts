import { jest } from '@jest/globals';
import type { ImageRepository } from '../../../images/image.repository.js';
import type { ProductRepository } from '../../product.repository.js';

export function createProductServiceMocks() {
  const productRepository = {
    findMany: jest.fn<ProductRepository['findMany']>(),
    findById: jest.fn<ProductRepository['findById']>(),
    findActiveBySlug: jest.fn<ProductRepository['findActiveBySlug']>(),
    findActiveCategories: jest.fn<ProductRepository['findActiveCategories']>(),
    findSlugsStartingWith: jest.fn<ProductRepository['findSlugsStartingWith']>(),
    create: jest.fn<ProductRepository['create']>(),
    update: jest.fn<ProductRepository['update']>(),
    delete: jest.fn<ProductRepository['delete']>(),
  } as unknown as jest.Mocked<ProductRepository>;

  const imageRepository = {
    findById: jest.fn<ImageRepository['findById']>(),
    saveMany: jest.fn<ImageRepository['saveMany']>(),
  } as unknown as jest.Mocked<ImageRepository>;

  return { productRepository, imageRepository };
}
