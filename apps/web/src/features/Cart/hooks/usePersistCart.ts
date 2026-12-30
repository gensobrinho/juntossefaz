import { useEffect } from 'react';
import { useSliceSetter } from '@shared/hooks';
import cartManager from '../services';
import type { ICartActions } from '../sliceStore/cartSliceStore';

export function usePersistCart() {
  const setItems = useSliceSetter<ICartActions, 'setCartItems'>('setCartItems');

  useEffect(() => {
    const syncCart = () => setItems(cartManager.load());
    syncCart();
    window.addEventListener('storage', syncCart);
    return () => window.removeEventListener('storage', syncCart);
  }, [setItems]);
}
