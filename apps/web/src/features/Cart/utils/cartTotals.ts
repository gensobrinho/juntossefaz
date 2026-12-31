import type { TCartItem } from '../types/TCartItem';

export const getCartCount = (items: TCartItem[]) =>
  items.reduce((total, item) => total + item.quantity, 0);

export const getCartSubtotal = (items: TCartItem[]) =>
  items.reduce((total, item) => total + item.unitPriceInCents * item.quantity, 0);
