import { ProductManager } from './ProductManager';
import { ProductRepository } from './ProductRepository';

export default new ProductManager(new ProductRepository());
