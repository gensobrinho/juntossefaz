import type { TProduct } from '../../Products/types/TProduct';
import type { ICartRepository } from '../types/ICartRepository';
import type { TCartItem } from '../types/TCartItem';

const clamp = (value: number, max: number) => Math.min(Math.max(1, value), max);

export class CartManager {
  constructor(private readonly repository: ICartRepository) {}

  load(): TCartItem[] {
    return this.repository.load();
  }

  addProduct(items: TCartItem[], product: TProduct, quantity: number): TCartItem[] {
    if (product.stock <= 0) {
      return items;
    }

    const current = items.find((item) => item.productId === product.id);
    const nextItem: TCartItem = {
      productId: product.id,
      slug: product.slug,
      name: product.name,
      imageUrl: product.images[0]?.url ?? '',
      unitPriceInCents: product.priceInCents,
      maxQuantity: product.stock,
      quantity: clamp((current?.quantity ?? 0) + quantity, product.stock),
    };

    return this.persist(
      current
        ? items.map((item) => (item.productId === product.id ? nextItem : item))
        : [...items, nextItem],
    );
  }

  changeQuantity(items: TCartItem[], productId: string, quantity: number): TCartItem[] {
    return this.persist(items.map((item) => (
      item.productId === productId
        ? { ...item, quantity: clamp(quantity, item.maxQuantity) }
        : item
    )));
  }

  removeItem(items: TCartItem[], productId: string): TCartItem[] {
    return this.persist(items.filter((item) => item.productId !== productId));
  }

  clear(): TCartItem[] {
    return this.persist([]);
  }

  private persist(items: TCartItem[]): TCartItem[] {
    this.repository.save(items);
    return items;
  }
}
