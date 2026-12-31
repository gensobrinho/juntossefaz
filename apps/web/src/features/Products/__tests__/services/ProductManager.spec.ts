import { beforeEach, describe, expect, it } from '@jest/globals';
import { createProductManagerMocks, PRODUCT_TEST_PAYLOAD } from '../../mocks/product-manager.mock';
import { ProductManager } from '../../services/ProductManager';

describe('ProductManager', () => {
  let manager: ProductManager;
  let mocks: ReturnType<typeof createProductManagerMocks>;

  beforeEach(() => {
    mocks = createProductManagerMocks();
    manager = new ProductManager(mocks.repository);
  });

  it('should list only active products in the store catalog', async () => {
    await manager.getCatalog({ category: 'Casa' });
    expect(mocks.repository.getProducts).toHaveBeenCalledWith({
      category: 'Casa', status: 'active', page: 1, limit: 8,
    });
  });

  it('should include hidden products in the admin list', async () => {
    await manager.getAdminProducts({ page: 2 });
    expect(mocks.repository.getProducts).toHaveBeenCalledWith({ page: 2, limit: 10 });
  });

  it('should create a product with trimmed texts when there is no id', async () => {
    await manager.saveProduct(null, { ...PRODUCT_TEST_PAYLOAD, name: '  Mesa  ', category: ' Móveis ' });
    expect(mocks.repository.createProduct).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'Mesa', category: 'Móveis' }),
    );
    expect(mocks.repository.updateProduct).not.toHaveBeenCalled();
  });

  it('should update the product when there is an id', async () => {
    await manager.saveProduct('prod-1', PRODUCT_TEST_PAYLOAD);
    expect(mocks.repository.updateProduct).toHaveBeenCalledWith('prod-1', PRODUCT_TEST_PAYLOAD);
  });
});
