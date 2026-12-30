export type TOrderStatus =
  | 'awaiting_payment'
  | 'paid'
  | 'preparing'
  | 'shipped'
  | 'completed'
  | 'cancelled';

export type TPaymentStatus =
  | 'pending'
  | 'approved'
  | 'declined'
  | 'expired'
  | 'cancelled'
  | 'refunded';

export type TPaymentMethod = 'pix' | 'credit_card';

export type TCustomer = {
  name: string;
  email: string;
  phone: string;
  document: string;
};

export type TAddress = {
  zipCode: string;
  street: string;
  number: string;
  complement: string;
  district: string;
  city: string;
  state: string;
};

export type TOrderItem = {
  productId: string;
  name: string;
  imageUrl: string;
  unitPriceInCents: number;
  quantity: number;
};

export type TPayment = {
  id: string;
  method: TPaymentMethod;
  status: TPaymentStatus;
  amountInCents: number;
  pixCode: string | null;
  checkoutUrl: string | null;
  expiresAt: string;
  paidAt: string | null;
};

export type TOrderEvent = {
  id: string;
  status: TOrderStatus;
  message: string;
  author: 'system' | 'admin';
  createdAt: string;
};

export type TOrder = {
  id: string;
  number: number;
  trackingToken: string;
  customer: TCustomer;
  address: TAddress;
  items: TOrderItem[];
  subtotalInCents: number;
  shippingInCents: number;
  totalInCents: number;
  status: TOrderStatus;
  payment: TPayment;
  carrier: string;
  trackingCode: string;
  history: TOrderEvent[];
  createdAt: string;
};
