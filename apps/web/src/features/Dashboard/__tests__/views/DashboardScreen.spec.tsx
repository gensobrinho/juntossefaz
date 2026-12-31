import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { fireEvent, screen, waitFor } from '@testing-library/react';
import TEXTS from '@shared/i18n';
import { orderMockStore } from '@features/Orders/mocks/order-responses.mock';
import type { TOrder } from '@features/Orders/types/TOrder';
import { productMockStore } from '@features/Products/mocks/product-responses.mock';
import { renderWithProviders } from '../../../../shared/utils/testSetup';
import '../../mocks/dashboard-services.mock';
import dashboardManager from '../../services';
import DashboardScreen from '../../views/DashboardScreen';

const { dashboard: texts } = TEXTS;
const DAY_IN_MS = 24 * 60 * 60 * 1000;

const createOrder = (
  number: number,
  daysAgo: number,
  totalInCents: number,
  paymentStatus: TOrder['payment']['status'],
  status: TOrder['status'] = 'completed',
): TOrder => {
  const [base] = orderMockStore.read();
  return {
    ...base,
    id: `order-${number}`,
    number,
    totalInCents,
    status,
    items: [{ ...base.items[0], name: 'Mesa de teste', quantity: 2 }],
    payment: {
      ...base.payment,
      status: paymentStatus,
      paidAt: new Date(Date.now() - daysAgo * DAY_IN_MS).toISOString(),
    },
  };
};

const getMetric = (label: string) =>
  screen.getAllByText(label).find((element) => element.tagName === 'DT')?.nextElementSibling?.textContent;

describe('DashboardScreen', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('should sum only approved payments of the chosen period', async () => {
    orderMockStore.write([
      createOrder(1, 0, 10000, 'approved'),
      createOrder(2, 3, 20000, 'approved'),
      createOrder(3, 20, 60000, 'approved'),
      createOrder(4, 1, 99900, 'refunded', 'cancelled'),
      createOrder(5, 45, 99900, 'approved'),
    ]);
    renderWithProviders(<DashboardScreen />);

    await screen.findByText(texts.chartTitle, { selector: 'h2' });
    expect(getMetric(texts.revenue)).toMatch(/900,00/);
    expect(getMetric(texts.averageTicket)).toMatch(/300,00/);
    expect(screen.getByText(texts.units(6))).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(texts.period), { target: { value: '7' } });
    await waitFor(() => expect(getMetric(texts.revenue)).toMatch(/300,00/));
    expect(getMetric(texts.paidOrders)).toBe('2');
  });

  it('should list paid orders to handle and products with low stock', async () => {
    orderMockStore.write([
      createOrder(1, 0, 10000, 'approved', 'paid'),
      createOrder(2, 0, 10000, 'approved', 'shipped'),
      createOrder(3, 0, 10000, 'pending', 'awaiting_payment'),
    ]);
    productMockStore.write(productMockStore.read().slice(0, 3).map((product, index) => ({
      ...product, stock: [0, 5, 6][index],
    })));
    const [soldOut, low, enough] = productMockStore.read();
    renderWithProviders(<DashboardScreen />);

    expect(await screen.findByRole('link', { name: /^#1,/ })).toHaveAttribute('href', '/admin/pedidos/order-1');
    expect(screen.queryByRole('link', { name: /^#[23],/ })).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: soldOut.name })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: low.name })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: enough.name })).not.toBeInTheDocument();
  });

  it('should explain when there is no approved payment', async () => {
    orderMockStore.write([]);
    renderWithProviders(<DashboardScreen />);
    expect(await screen.findAllByText(texts.noRevenue)).toHaveLength(2);
    expect(screen.getByText(texts.nothingToHandle)).toBeInTheDocument();
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });

  it('should load again after an error', async () => {
    jest.spyOn(dashboardManager, 'getDashboard').mockRejectedValueOnce(new Error('offline'));
    renderWithProviders(<DashboardScreen />);
    fireEvent.click(await screen.findByRole('button', { name: TEXTS.errorState.retry }));
    expect(await screen.findByText(texts.chartTitle, { selector: 'h2' })).toBeInTheDocument();
  });
});
