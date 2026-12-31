import type { OrderDetails } from '../../order.repository.js';
import type { CreateOrderInput } from '../../order.model.js';

export const IDEMPOTENCY_KEY = 'chave-de-teste-0001';

export const ORDER_INPUT: CreateOrderInput = {
  customer: {
    name: 'Ana Exemplo',
    email: 'ana@exemplo.com',
    phone: '11900000000',
    document: '11144477735',
  },
  address: {
    zipCode: '01001000',
    street: 'Rua Central',
    number: '10',
    complement: '',
    district: 'Centro',
    city: 'São Paulo',
    state: 'SP',
  },
  items: [{ productId: 'prod-1', quantity: 2 }],
  paymentMethod: 'pix',
};

const CREATED_AT = new Date('2026-01-01T00:00:00.000Z');

export function createOrderEntity(
  status: OrderDetails['status'] = 'awaiting_payment',
  paymentStatus: OrderDetails['payments'][number]['status'] = 'pending',
  expiresAt = new Date(Date.now() + 60_000),
): OrderDetails {
  return {
    id: 'order-1',
    number: 1001,
    trackingToken: 'token-1',
    idempotencyKey: IDEMPOTENCY_KEY,
    requestHash: 'hash',
    customerName: ORDER_INPUT.customer.name,
    customerEmail: ORDER_INPUT.customer.email,
    customerPhone: ORDER_INPUT.customer.phone,
    customerDocument: ORDER_INPUT.customer.document,
    searchText: 'ana exemplo ana@exemplo.com',
    address: ORDER_INPUT.address,
    subtotalInCents: 2000,
    shippingInCents: 1990,
    totalInCents: 3990,
    status,
    expiresAt,
    carrier: '',
    trackingCode: '',
    createdAt: CREATED_AT,
    updatedAt: CREATED_AT,
    items: [
      {
        id: 'item-1',
        orderId: 'order-1',
        productId: 'prod-1',
        name: 'Câmera',
        imageUrl: '/products/camera.svg',
        unitPriceInCents: 1000,
        quantity: 2,
      },
    ],
    payments: [
      {
        id: 'payment-1',
        orderId: 'order-1',
        attempt: 1,
        method: 'pix',
        status: paymentStatus,
        amountInCents: 3990,
        gatewayId: 'gateway-1',
        pixCode: null,
        paidAt: null,
        createdAt: CREATED_AT,
        updatedAt: CREATED_AT,
      },
    ],
    events: [],
  };
}
