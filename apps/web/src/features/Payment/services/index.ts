import { DemoApi } from '@shared/api';
import { PaymentManager } from './PaymentManager';
import { PaymentRepository } from './PaymentRepository';

export default new PaymentManager(new PaymentRepository(new DemoApi()));
