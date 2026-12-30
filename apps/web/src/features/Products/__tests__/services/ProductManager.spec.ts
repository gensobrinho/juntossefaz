import { describe, expect, it } from '@jest/globals';
import { createProductManagerMocks } from '../../mocks/product-manager.mock';
import { ProductManager } from '../../services/ProductManager';

describe('ProductManager', () => {
  it('should list only active products in the store catalog', async () => {
    const { repository } = createProductManagerMocks();
    await new ProductManager(repository).getCatalog({ limit: 4 });
    expect(repository.getProducts).toHaveBeenCalledWith({ status: 'active', page: 1, limit: 4 });
  });
});
