import { beforeEach, describe, expect, it, jest } from '@jest/globals';
import { createProductSeed } from '../../../Products/mocks/products.mock';
import { CartManager } from '../../services/CartManager';
import type { ICartRepository } from '../../types/ICartRepository';
import { getCartCount, getCartSubtotal } from '../../utils/cartTotals';

const [product] = createProductSeed();

describe('CartManager', () => {
  let repository: jest.Mocked<ICartRepository>;
  let manager: CartManager;

  beforeEach(() => {
    repository = { load: jest.fn<ICartRepository['load']>(), save: jest.fn<ICartRepository['save']>() };
    manager = new CartManager(repository);
  });

  it('should add and accumulate the same product in one line', () => {
    const once = manager.addProduct([], product, 1);
    const twice = manager.addProduct(once, product, 2);
    expect(twice).toHaveLength(1);
    expect(getCartCount(twice)).toBe(3);
    expect(getCartSubtotal(twice)).toBe(product.priceInCents * 3);
    expect(repository.save).toHaveBeenLastCalledWith(twice);
  });

  it('should never exceed the available stock', () => {
    const items = manager.addProduct([], { ...product, stock: 2 }, 9);
    expect(items[0].quantity).toBe(2);
    expect(manager.changeQuantity(items, product.id, 50)[0].quantity).toBe(2);
  });

  it('should ignore a sold out product', () => {
    expect(manager.addProduct([], { ...product, stock: 0 }, 1)).toEqual([]);
  });

  it('should remove an item and clear the cart', () => {
    const items = manager.addProduct([], product, 1);
    expect(manager.removeItem(items, product.id)).toEqual([]);
    expect(manager.clear()).toEqual([]);
  });
});
