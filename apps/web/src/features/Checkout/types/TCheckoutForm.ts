import type { TPaymentMethod } from '../../Orders/types/TOrder';

export type TCheckoutForm = {
  name: string;
  email: string;
  phone: string;
  document: string;
  zipCode: string;
  street: string;
  number: string;
  complement: string;
  district: string;
  city: string;
  state: string;
  paymentMethod: TPaymentMethod;
};

export type TCheckoutErrors = Partial<Record<keyof TCheckoutForm, string>>;

export const EMPTY_CHECKOUT_FORM: TCheckoutForm = {
  name: '',
  email: '',
  phone: '',
  document: '',
  zipCode: '',
  street: '',
  number: '',
  complement: '',
  district: '',
  city: '',
  state: '',
  paymentMethod: 'pix',
};
