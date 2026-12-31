import { createMockStore, MockApiError, mockResponse } from '../../../shared/mocks/mockApi';
import { createOrderEvent, moveStock, orderMockStore, readOrders } from '../../Orders/mocks/order-responses.mock';
import { createMockPayment, MOCK_SHIPPING_IN_CENTS } from '../../Orders/mocks/orders.mock';
import type { TOrder, TOrderItem } from '../../Orders/types/TOrder';
import { productMockStore } from '../../Products/mocks/product-responses.mock';
import type { TCreatedOrder, TCreateOrderPayload } from '../types/ICheckoutRepository';

const idempotencyMockStore = createMockStore<Record<string, TCreatedOrder>>('idempotency', () => ({}));

export async function mockGetShipping() {
  return mockResponse(MOCK_SHIPPING_IN_CENTS);
}

function buildItems(payload: TCreateOrderPayload): TOrderItem[] {
  const products = productMockStore.read();
  return payload.items.map(({ productId, quantity }) => {
    const product = products.find((item) => item.id === productId && item.status === 'active');
    if (!product) {
      throw new MockApiError(409, 'product_unavailable', 'Um produto do carrinho não está mais à venda. Remova-o para continuar.');
    }
    if (product.stock < quantity) {
      throw new MockApiError(409, 'out_of_stock', `Restam ${product.stock} unidades de "${product.name}". Ajuste a quantidade no carrinho.`);
    }
    return {
      productId,
      quantity,
      name: product.name,
      imageUrl: product.images[0]?.url ?? '',
      unitPriceInCents: product.priceInCents,
    };
  });
}

export async function mockCreateOrder(payload: TCreateOrderPayload) {
  const processed = idempotencyMockStore.read();
  const previous = processed[payload.idempotencyKey];
  if (previous) {
    return mockResponse(previous);
  }

  const orders = readOrders();
  const items = buildItems(payload);
  const subtotalInCents = items.reduce((total, item) => total + item.unitPriceInCents * item.quantity, 0);
  const totalInCents = subtotalInCents + MOCK_SHIPPING_IN_CENTS;
  const order: TOrder = {
    id: `order-${Date.now()}`,
    number: Math.max(1000, ...orders.map((item) => item.number)) + 1,
    trackingToken: crypto.randomUUID(),
    customer: payload.customer,
    address: payload.address,
    items,
    subtotalInCents,
    shippingInCents: MOCK_SHIPPING_IN_CENTS,
    totalInCents,
    status: 'awaiting_payment',
    payment: createMockPayment(payload.paymentMethod, totalInCents),
    carrier: '',
    trackingCode: '',
    history: [createOrderEvent('awaiting_payment', 'Pedido criado.')],
    createdAt: new Date().toISOString(),
  };
  const created: TCreatedOrder = { number: order.number, trackingToken: order.trackingToken };

  moveStock(order, -1);
  orderMockStore.write([order, ...orders]);
  idempotencyMockStore.write({ ...processed, [payload.idempotencyKey]: created });
  return mockResponse(created, 900);
}
