import { onlyDigits } from '../../../shared/utils/masks';
import type { TCartItem } from '../../Cart/types/TCartItem';
import type { ICheckoutRepository, TCreatedOrder } from '../types/ICheckoutRepository';
import type { TCheckoutForm } from '../types/TCheckoutForm';

export class CheckoutManager {
  constructor(private readonly repository: ICheckoutRepository) {}

  getShippingInCents(): Promise<number> {
    return this.repository.getShippingInCents();
  }

  placeOrder(form: TCheckoutForm, items: TCartItem[], idempotencyKey: string): Promise<TCreatedOrder> {
    return this.repository.createOrder({
      idempotencyKey,
      paymentMethod: form.paymentMethod,
      customer: {
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        phone: onlyDigits(form.phone),
        document: onlyDigits(form.document),
      },
      address: {
        zipCode: onlyDigits(form.zipCode),
        street: form.street.trim(),
        number: form.number.trim(),
        complement: form.complement.trim(),
        district: form.district.trim(),
        city: form.city.trim(),
        state: form.state,
      },
      items: items.map(({ productId, quantity }) => ({ productId, quantity })),
    });
  }
}
