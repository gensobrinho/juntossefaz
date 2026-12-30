import { createProductSeed } from '../../Products/mocks/products.mock';
import type { TCustomer, TAddress, TOrder, TOrderEvent, TOrderStatus, TPayment, TPaymentStatus } from '../types/TOrder';

const HOUR_IN_MS = 60 * 60 * 1000;
const DAY_IN_MS = 24 * HOUR_IN_MS;
export const MOCK_SHIPPING_IN_CENTS = 1990;

const CUSTOMERS: Array<[TCustomer, TAddress]> = [
  ['Ana Exemplo', 'Rua das Acácias', 'Belo Horizonte', 'MG', '30110000'],
  ['Bruno Exemplo', 'Avenida Central', 'São Paulo', 'SP', '01001000'],
  ['Carla Exemplo', 'Rua do Porto', 'Recife', 'PE', '50030000'],
  ['Diego Exemplo', 'Rua da Praia', 'Porto Alegre', 'RS', '90010000'],
  ['Elisa Exemplo', 'Travessa do Sol', 'Curitiba', 'PR', '80010000'],
].map(([name, street, city, state, zipCode], index) => [
  {
    name,
    email: `${name.split(' ')[0].toLowerCase()}@exemplo.com`,
    phone: `1190000000${index}`,
    document: '11144477735',
  },
  { zipCode, street, number: `${(index + 1) * 12}`, complement: '', district: 'Centro', city, state },
]);

type TOrderSeed = [number, TOrderStatus, TPaymentStatus, ...Array<[number, number]>];

const SEEDS: TOrderSeed[] = [
  [0.1, 'paid', 'approved', [0, 1], [4, 2]],
  [0.3, 'awaiting_payment', 'pending', [8, 1]],
  [0.8, 'paid', 'approved', [2, 1]],
  [1.2, 'preparing', 'approved', [1, 1], [5, 1]],
  [1.9, 'cancelled', 'declined', [7, 1]],
  [2.4, 'preparing', 'approved', [3, 2]],
  [3.1, 'shipped', 'approved', [9, 1]],
  [3.6, 'shipped', 'approved', [2, 1], [11, 1]],
  [4.7, 'cancelled', 'expired', [6, 1]],
  [5.2, 'shipped', 'approved', [4, 4]],
  [6.3, 'completed', 'approved', [1, 1]],
  [8.1, 'completed', 'approved', [0, 2]],
  [9.5, 'completed', 'approved', [7, 2]],
  [11.2, 'completed', 'approved', [10, 1], [9, 1]],
  [12.6, 'cancelled', 'refunded', [8, 1]],
  [14.4, 'completed', 'approved', [3, 1], [4, 2]],
  [16.8, 'completed', 'approved', [11, 1]],
  [19.3, 'completed', 'approved', [2, 1]],
  [21.7, 'completed', 'approved', [5, 2], [6, 1]],
  [24.2, 'completed', 'approved', [1, 2]],
  [27.5, 'completed', 'approved', [0, 1], [3, 1]],
];

const STEPS: Array<[TOrderStatus, string, number]> = [
  ['paid', 'Pagamento confirmado.', 0.2],
  ['preparing', 'Pedido em preparação.', 5],
  ['shipped', 'Pedido entregue à transportadora.', 12],
  ['completed', 'Pedido entregue.', 60],
];

function createHistory(id: string, status: TOrderStatus, payment: TPaymentStatus, createdAt: number): TOrderEvent[] {
  const events: Array<[TOrderStatus, string, number]> = [['awaiting_payment', 'Pedido criado.', 0]];
  if (status === 'cancelled') {
    if (payment === 'refunded') {
      events.push(STEPS[0]);
    }
    events.push(['cancelled', payment === 'refunded' ? 'Pedido cancelado e pagamento estornado.' : 'Pedido cancelado: pagamento não concluído.', 3]);
  } else {
    const lastStep = STEPS.findIndex(([step]) => step === status);
    events.push(...STEPS.slice(0, lastStep + 1));
  }
  return events.map(([step, message, hours], index) => ({
    id: `${id}-event-${index}`,
    status: step,
    message,
    author: ['preparing', 'shipped', 'completed'].includes(step) ? 'admin' : 'system',
    createdAt: new Date(createdAt + hours * HOUR_IN_MS).toISOString(),
  }));
}

export function createMockPayment(
  method: TPayment['method'],
  amountInCents: number,
  createdAt = Date.now(),
  minutesToExpire = 30,
): TPayment {
  const id = `pay-${createdAt}-${Math.random().toString(36).slice(2, 8)}`;
  return {
    id,
    method,
    status: 'pending',
    amountInCents,
    pixCode: method === 'pix' ? `SIMULACAO-PIX-NAO-PAGAVEL-${id}` : null,
    checkoutUrl: null,
    expiresAt: new Date(createdAt + minutesToExpire * 60_000).toISOString(),
    paidAt: null,
  };
}

export function createOrderSeed(now = Date.now()): TOrder[] {
  const products = createProductSeed(now);

  return SEEDS.map(([daysAgo, status, paymentStatus, ...lines], index) => {
    const id = `order-${index + 1}`;
    const createdAt = now - daysAgo * DAY_IN_MS;
    const [customer, address] = CUSTOMERS[index % CUSTOMERS.length];
    const items = lines.map(([productIndex, quantity]) => {
      const product = products[productIndex];
      return {
        productId: product.id,
        name: product.name,
        imageUrl: product.images[0].url,
        unitPriceInCents: product.priceInCents,
        quantity,
      };
    });
    const subtotalInCents = items.reduce((total, item) => total + item.unitPriceInCents * item.quantity, 0);
    const totalInCents = subtotalInCents + MOCK_SHIPPING_IN_CENTS;
    const wasPaid = paymentStatus === 'approved' || paymentStatus === 'refunded';
    const wasShipped = status === 'shipped' || status === 'completed';

    return {
      id,
      number: 1000 + SEEDS.length - index,
      trackingToken: `token-exemplo-${index + 1}`,
      customer,
      address,
      items,
      subtotalInCents,
      shippingInCents: MOCK_SHIPPING_IN_CENTS,
      totalInCents,
      status,
      payment: {
        ...createMockPayment(index % 3 === 1 ? 'credit_card' : 'pix', totalInCents, createdAt, paymentStatus === 'pending' ? 24 * 60 : 30),
        status: paymentStatus,
        paidAt: wasPaid ? new Date(createdAt + 0.2 * HOUR_IN_MS).toISOString() : null,
      },
      carrier: wasShipped ? 'Transportadora Exemplo' : '',
      trackingCode: wasShipped ? `EX${100000 + index}BR` : '',
      history: createHistory(id, status, paymentStatus, createdAt),
      createdAt: new Date(createdAt).toISOString(),
    };
  });
}
