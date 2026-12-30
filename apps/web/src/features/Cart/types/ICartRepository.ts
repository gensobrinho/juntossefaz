import type { TCartItem } from './TCartItem';

export interface ICartRepository {
  load(): TCartItem[];
  save(items: TCartItem[]): void;
}
