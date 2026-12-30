import { PaymentManager } from './PaymentManager';
import { PaymentRepository } from './PaymentRepository';

export default new PaymentManager(new PaymentRepository());
