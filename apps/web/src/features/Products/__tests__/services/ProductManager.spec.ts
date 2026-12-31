import { beforeEach, describe, expect, it } from '@jest/globals';
import { createProductManagerMocks, PRODUCT_TEST_PAYLOAD } from '../../mocks/product-manager.mock';
import { createProductSeed } from '../../mocks/products.mock';
import { ProductManager } from '../../services/ProductManager';

const [product] = createProductSeed();

describe('ProductManager', () => {
  let manager: ProductManager;
  let mocks: ReturnType<typeof createProductManagerMocks>;

  beforeEach(() => {
    mocks = createProductManagerMocks();
    manager = new ProductManager(mocks.repository);
  });

  it('should list the store catalog with the default page size', async () => {
    await manager.getCatalog({ category: 'Casa' });
    expect(mocks.repository.getCatalog).toHaveBeenCalledWith({
      category: 'Casa', page: 1, limit: 8,
    });
  });

  it('should list the products of the admin panel', async () => {
    await manager.getAdminProducts({ page: 2 });
    expect(mocks.repository.getAdminProducts).toHaveBeenCalledWith({ page: 2, limit: 10 });
  });

  it('should create a product with trimmed texts when there is no id', async () => {
    await manager.saveProduct(null, { ...PRODUCT_TEST_PAYLOAD, name: '  Mesa  ', category: ' Móveis ' });
    expect(mocks.repository.createProduct).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'Mesa', category: 'Móveis' }),
    );
    expect(mocks.repository.updateProduct).not.toHaveBeenCalled();
  });

  it('should send the previous stock when the stock was edited', async () => {
    await manager.saveProduct(product, PRODUCT_TEST_PAYLOAD);
    expect(mocks.repository.updateProduct).toHaveBeenCalledWith(
      product.id, { ...PRODUCT_TEST_PAYLOAD, previousStock: product.stock },
    );
  });

  it('should not send the stock when it was not edited', async () => {
    await manager.saveProduct(product, { ...PRODUCT_TEST_PAYLOAD, stock: product.stock });
    const [, payload] = mocks.repository.updateProduct.mock.calls[0];
    expect(payload).not.toHaveProperty('stock');
    expect(payload).not.toHaveProperty('previousStock');
  });
});
