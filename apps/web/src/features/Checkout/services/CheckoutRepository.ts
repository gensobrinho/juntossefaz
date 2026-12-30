import { mockCreateOrder, mockGetShipping } from '../mocks/checkout-responses.mock';
import type { ICheckoutRepository, TCreateOrderPayload } from '../types/ICheckoutRepository';

export class CheckoutRepository implements ICheckoutRepository {
  getShippingInCents() {
    return mockGetShipping();
  }

  createOrder(payload: TCreateOrderPayload) {
    return mockCreateOrder(payload);
  }
}
