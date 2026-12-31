import { jest } from '@jest/globals';
import { ProductManager } from '../services/ProductManager';
import {
  mockCreateProduct,
  mockDeleteProduct,
  mockGetCategories,
  mockGetProductById,
  mockGetProductBySlug,
  mockGetProducts,
  mockUpdateProduct,
} from './product-responses.mock';

jest.mock('../services', () => ({
  __esModule: true,
  default: new ProductManager({
    getCatalog: (params) => mockGetProducts({ ...params, status: 'active' }),
    getAdminProducts: mockGetProducts,
    getProductBySlug: mockGetProductBySlug,
    getProductById: mockGetProductById,
    getCategories: mockGetCategories,
    createProduct: mockCreateProduct,
    updateProduct: mockUpdateProduct,
    deleteProduct: mockDeleteProduct,
  }),
}));
