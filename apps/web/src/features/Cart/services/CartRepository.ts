import type { ICartRepository } from '../types/ICartRepository';
import type { TCartItem } from '../types/TCartItem';

const CART_KEY = 'juntossefaz:cart';

export class CartRepository implements ICartRepository {
  load(): TCartItem[] {
    try {
      const saved: unknown = JSON.parse(localStorage.getItem(CART_KEY) ?? '[]');
      return Array.isArray(saved) ? (saved as TCartItem[]) : [];
    } catch {
      return [];
    }
  }

  save(items: TCartItem[]) {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(items));
    } catch {
      return;
    }
  }
}
