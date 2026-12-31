import { AppApi } from '@shared/api';
import { CheckoutManager } from './CheckoutManager';
import { CheckoutRepository } from './CheckoutRepository';

export default new CheckoutManager(new CheckoutRepository(new AppApi()));
