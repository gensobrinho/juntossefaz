import { authSlice } from '@/src/features/Auth';
import type { IAuthActions, IAuthInitialState } from '@/src/features/Auth';
import { cartSlice } from '@/src/features/Cart';
import type { ICartActions, ICartInitialState } from '@/src/features/Cart';
import { demoSlice } from '@/src/features/Demo';
import type { IDemoActions, IDemoInitialState } from '@/src/features/Demo';
import { createStore } from 'zustand/vanilla';
import { immer } from 'zustand/middleware/immer';

export type SetCallback<T> = (
  nextStateOrUpdater: ((state: T) => void) | T,
  shouldReplace?: false,
) => void;

export type TGlobalInitialState = IAuthInitialState & ICartInitialState & IDemoInitialState;
export type TGlobalActions = IAuthActions & ICartActions & IDemoActions;
export type Store = TGlobalInitialState & TGlobalActions;

export const slices = {
  authSlice: authSlice.slice,
  cartSlice: cartSlice.slice,
  demoSlice: demoSlice.slice,
};

export const vanillaStore = createStore(
  immer<Store>((set) => ({
    ...authSlice.slice(set as SetCallback<IAuthInitialState>),
    ...cartSlice.slice(set as SetCallback<ICartInitialState>),
    ...demoSlice.slice(set as SetCallback<IDemoInitialState>),
  })),
);
