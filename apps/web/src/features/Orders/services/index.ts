import { DemoApi } from '@shared/api';
import { OrderManager } from './OrderManager';
import { OrderRepository } from './OrderRepository';

export default new OrderManager(new OrderRepository(new DemoApi()));
