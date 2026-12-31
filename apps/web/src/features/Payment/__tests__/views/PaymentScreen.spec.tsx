import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import TEXTS from '@shared/i18n';
import { renderWithProviders } from '@shared/utils/testSetup';
import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import { Route, Routes } from 'react-router-dom';
import '../../mocks/payment-services.mock';
import { mockCreateOrder } from '../../../Checkout/mocks/checkout-responses.mock';
import { orderMockStore } from '../../../Orders/mocks/order-responses.mock';
import { productMockStore } from '../../../Products/mocks/product-responses.mock';
import type { TPaymentMethod } from '../../../Orders/types/TOrder';
import { mockCancelPayment, mockRetryPayment, mockSimulateOutcome } from '../../mocks/payment-responses.mock';
import paymentManager from '../../services';
import PaymentScreen from '../../views/PaymentScreen';

const { payment: texts } = TEXTS;
const PRODUCT_ID = 'prod-1';
const getStock = () => productMockStore.read().find((product) => product.id === PRODUCT_ID)?.stock;

const createOrder = (paymentMethod: TPaymentMethod = 'pix') => mockCreateOrder({
  idempotencyKey: 'key-1',
  customer: { name: 'Ana Exemplo', email: 'ana@exemplo.com', phone: '11900000000', document: '11144477735' },
  address: { zipCode: '01001000', street: 'Rua', number: '1', complement: '', district: 'Centro', city: 'São Paulo', state: 'SP' },
  items: [{ productId: PRODUCT_ID, quantity: 2 }],
  paymentMethod,
});

function renderPayment(token: string) {
  renderWithProviders(
    <Routes><Route path="/pagamento/:token" element={<PaymentScreen />} /></Routes>,
    { initialEntries: [`/pagamento/${token}`] },
  );
}

const findStatus = (title: string) => screen.findByRole('heading', { name: title }, { timeout: 3000 });

describe('PaymentScreen', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('should confirm the order only after the payment is approved', async () => {
    const confirmPayment = jest.spyOn(paymentManager, 'confirmPayment');
    const { trackingToken } = await createOrder();
    renderPayment(trackingToken);

    expect(await findStatus(texts.pending.pixTitle)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: texts.pending.confirmPix }));

    expect(await findStatus(texts.approved.title)).toBeTruthy();
    const order = orderMockStore.read().find((item) => item.trackingToken === trackingToken);
    expect(order?.status).toBe('paid');
    expect(confirmPayment).toHaveBeenCalledWith(trackingToken);
    expect(screen.getByRole('link', { name: texts.trackOrder }).getAttribute('href')).toBe(`/pedido/${trackingToken}`);
  });

  it('should let the customer try again after a declined payment', async () => {
    const { trackingToken } = await createOrder();
    renderPayment(trackingToken);

    fireEvent.click(await screen.findByRole('button', { name: texts.simulator.declined }));
    expect(await findStatus(texts.declined.title)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: texts.declined.action }));
    expect(await findStatus(texts.pending.pixTitle)).toBeTruthy();
  });

  it('should refuse a card that is not a test card without calling the server', async () => {
    const simulateOutcome = jest.spyOn(paymentManager, 'simulateOutcome');
    const { trackingToken } = await createOrder('credit_card');
    renderPayment(trackingToken);

    fireEvent.click(await screen.findByRole('button', { name: /4242/ }));
    fireEvent.change(screen.getByLabelText(/Número do cartão/), { target: { value: '5555555555554444' } });
    fireEvent.click(screen.getByRole('button', { name: texts.card.submit }));

    expect(screen.getByText(texts.card.errors.number)).toBeTruthy();
    expect(simulateOutcome).not.toHaveBeenCalled();
  });

  it.each([
    ['4242', 'approved'],
    ['0002', 'declined'],
  ] as const)('should send only the outcome of the test card %s', async (number, outcome) => {
    const simulateOutcome = jest.spyOn(paymentManager, 'simulateOutcome');
    const { trackingToken } = await createOrder('credit_card');
    renderPayment(trackingToken);

    fireEvent.click(await screen.findByRole('button', { name: new RegExp(number) }));
    fireEvent.click(screen.getByRole('button', { name: texts.card.submit }));

    expect(await findStatus(texts[outcome].title)).toBeTruthy();
    expect(simulateOutcome).toHaveBeenCalledWith(trackingToken, outcome);
  });

  it('should return the stock when the customer cancels', async () => {
    const initialStock = productMockStore.read()[0].stock;
    const { trackingToken } = await createOrder();
    expect(getStock()).toBe(initialStock - 2);
    renderPayment(trackingToken);

    fireEvent.click(await screen.findByRole('button', { name: texts.pending.cancel }));
    fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: texts.cancelDialog.confirm }));
    expect(await findStatus(texts.cancelled.title)).toBeTruthy();
    await waitFor(() => expect(getStock()).toBe(initialStock));
  });

  it('should keep the original deadline on a new attempt', async () => {
    const { trackingToken } = await createOrder();
    const getPayment = () => orderMockStore.read().find((order) => order.trackingToken === trackingToken)?.payment;
    const deadline = getPayment()?.expiresAt;

    await mockSimulateOutcome(trackingToken, 'declined');
    await mockRetryPayment(trackingToken);
    expect(getPayment()).toMatchObject({ status: 'pending', expiresAt: deadline });
  });

  it('should not approve a cancelled payment', async () => {
    const { trackingToken } = await createOrder();
    await mockCancelPayment(trackingToken);
    await expect(mockSimulateOutcome(trackingToken, 'approved')).rejects.toMatchObject({ response: { status: 409 } });
  });

  it.each([
    ['pix', texts.pending.pixTitle],
    ['credit_card', texts.pending.cardTitle],
  ] as const)('should hide the simulator and the test card when they are off (%s)', async (method, title) => {
    const { trackingToken } = await createOrder(method);
    const order = await paymentManager.getPaymentOrder(trackingToken);
    jest.spyOn(paymentManager, 'getPaymentOrder').mockResolvedValue({ ...order, isSimulated: false });
    renderPayment(trackingToken);

    expect(await findStatus(title)).toBeTruthy();
    expect(screen.queryByText(texts.simulator.title)).toBeNull();
    expect(screen.queryByRole('form')).toBeNull();
    expect(Boolean(screen.queryByRole('button', { name: texts.pending.confirmPix }))).toBe(method === 'pix');
  });

  it('should let the customer charge again when the gateway did not answer', async () => {
    const { trackingToken } = await createOrder();
    const order = await paymentManager.getPaymentOrder(trackingToken);
    jest.spyOn(paymentManager, 'getPaymentOrder')
      .mockResolvedValueOnce({ ...order, payment: { ...order.payment, isReady: false, pixCode: null } });
    const retryPayment = jest.spyOn(paymentManager, 'retryPayment').mockResolvedValue(order);
    renderPayment(trackingToken);

    expect(await findStatus(texts.unavailable.title)).toBeTruthy();
    expect(screen.queryByText(texts.simulator.title)).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: texts.unavailable.action }));
    expect(await findStatus(texts.pending.pixTitle)).toBeTruthy();
    expect(retryPayment).toHaveBeenCalledWith(trackingToken);
  });

  it('should offer a new attempt when the request fails', async () => {
    const { trackingToken } = await createOrder();
    jest.spyOn(paymentManager, 'getPaymentOrder').mockRejectedValueOnce(new Error('offline'));
    renderPayment(trackingToken);

    fireEvent.click(await screen.findByRole('button', { name: TEXTS.errorState.retry }));
    expect(await findStatus(texts.pending.pixTitle)).toBeTruthy();
  });

  it('should explain when the link does not exist', async () => {
    renderPayment('inexistente');
    expect(await findStatus(texts.notFound)).toBeTruthy();
  });
});
