import { CartManager } from './CartManager';
import { CartRepository } from './CartRepository';

export default new CartManager(new CartRepository());
