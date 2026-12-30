import type { SetCallback } from '../../../shared/store';
import type { TCartItem } from '../types/TCartItem';

export interface ICartInitialState {
  cartItems: TCartItem[];
  isCartOpen: boolean;
}

export const initialState: ICartInitialState = {
  cartItems: [],
  isCartOpen: false,
};

const actions = (set: SetCallback<ICartInitialState>) => ({
  setCartItems: (cartItems: TCartItem[]) => set((state) => {
    state.cartItems = cartItems;
  }),
  setCartOpen: (isCartOpen: boolean) => set((state) => {
    state.isCartOpen = isCartOpen;
  }),
});

export const slice = (set: SetCallback<ICartInitialState>) => ({
  ...initialState,
  ...actions(set),
});

export type ICartActions = ReturnType<typeof actions>;

export default { slice, initialState };
