import { useSliceSetter, useSliceState } from '@shared/hooks';
import type { TProduct } from '../../Products/types/TProduct';
import cartManager from '../services';
import type { ICartActions, ICartInitialState } from '../sliceStore/cartSliceStore';
import { getCartCount, getCartSubtotal } from '../utils/cartTotals';

export function useCart() {
  const items = useSliceState<ICartInitialState, 'cartItems'>('cartItems');
  const isOpen = useSliceState<ICartInitialState, 'isCartOpen'>('isCartOpen');
  const setItems = useSliceSetter<ICartActions, 'setCartItems'>('setCartItems');
  const setOpen = useSliceSetter<ICartActions, 'setCartOpen'>('setCartOpen');

  return {
    items,
    isOpen,
    count: getCartCount(items),
    subtotalInCents: getCartSubtotal(items),
    openCart: () => setOpen(true),
    closeCart: () => setOpen(false),
    addProduct: (product: TProduct, quantity = 1) =>
      setItems(cartManager.addProduct(items, product, quantity)),
    changeQuantity: (productId: string, quantity: number) =>
      setItems(cartManager.changeQuantity(items, productId, quantity)),
    removeItem: (productId: string) => setItems(cartManager.removeItem(items, productId)),
    clearCart: () => setItems(cartManager.clear()),
  };
}
