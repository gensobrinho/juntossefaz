import { DemoApi } from '@shared/api';
import { ProductManager } from './ProductManager';
import { ProductRepository } from './ProductRepository';

export default new ProductManager(new ProductRepository(new DemoApi()));
