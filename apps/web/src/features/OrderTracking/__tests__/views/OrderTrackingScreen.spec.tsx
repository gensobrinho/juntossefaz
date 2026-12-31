import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import TEXTS from '@shared/i18n';
import { renderWithProviders } from '@shared/utils/testSetup';
import { screen, within } from '@testing-library/react';
import { Route, Routes } from 'react-router-dom';
import '@features/Payment/mocks/payment-services.mock';
import { createOrderSeed } from '@features/Orders/mocks/orders.mock';
import { orderMockStore } from '@features/Orders/mocks/order-responses.mock';
import type { TOrder } from '@features/Orders/types/TOrder';
import OrderTrackingScreen from '../../views/OrderTrackingScreen';

const { orderTracking: texts, payment: paymentTexts } = TEXTS;

function renderOrder(isExpected: (order: TOrder) => boolean): TOrder {
  const orders = createOrderSeed();
  orderMockStore.write(orders);
  const order = orders.find(isExpected)!;
  renderToken(order.trackingToken);
  return order;
}

function renderToken(token: string) {
  renderWithProviders(
    <Routes><Route path="/pedido/:token" element={<OrderTrackingScreen />} /></Routes>,
    { initialEntries: [`/pedido/${token}`] },
  );
}

describe('OrderTrackingScreen', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('should show the current step and the tracking code of a shipped order', async () => {
    const order = renderOrder(({ status }) => status === 'shipped');

    expect(await screen.findByRole('heading', { name: texts.titles.shipped })).toBeTruthy();
    const steps = within(screen.getByRole('list', { name: texts.steps.label }));
    expect(steps.getByText(texts.steps.shipped).getAttribute('aria-current')).toBe('step');
    expect(screen.getByText(order.trackingCode)).toBeTruthy();
    expect(screen.queryByRole('link', { name: texts.pay })).toBeNull();
  });

  it('should not show personal data', async () => {
    const { customer, address } = renderOrder(({ status }) => status === 'shipped');

    await screen.findByRole('heading', { name: texts.titles.shipped });
    [customer.name, customer.email, customer.document, address.street].forEach((value) => {
      expect(document.body.textContent).not.toContain(value);
    });
  });

  it('should lead to the payment while it is pending', async () => {
    const order = renderOrder(({ status }) => status === 'awaiting_payment');

    const link = await screen.findByRole('link', { name: texts.pay });
    expect(link.getAttribute('href')).toBe(`/pagamento/${order.trackingToken}`);
  });

  it('should explain a cancelled and refunded order', async () => {
    renderOrder(({ payment }) => payment.status === 'refunded');

    expect(await screen.findByRole('heading', { name: texts.titles.cancelled })).toBeTruthy();
    expect(screen.getByText(paymentTexts.refunded.description)).toBeTruthy();
    expect(screen.queryByRole('list', { name: texts.steps.label })).toBeNull();
  });

  it('should explain when the link does not exist', async () => {
    renderToken('inexistente');
    expect(await screen.findByRole('heading', { name: paymentTexts.notFound })).toBeTruthy();
  });
});
