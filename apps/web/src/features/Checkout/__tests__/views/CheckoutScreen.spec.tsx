import { afterEach, beforeEach, describe, expect, it, jest } from '@jest/globals';
import { fireEvent, screen } from '@testing-library/react';
import { Route, Routes } from 'react-router-dom';
import { vanillaStore } from '../../../../shared/store';
import { renderWithProviders } from '../../../../shared/utils/testSetup';
import '../../mocks/checkout-services.mock';
import '../../../Payment/mocks/payment-services.mock';
import cartManager from '../../../Cart/services';
import { orderMockStore } from '../../../Orders/mocks/order-responses.mock';
import { productMockStore } from '../../../Products/mocks/product-responses.mock';
import PaymentScreen from '../../../Payment/views/PaymentScreen';
import checkoutManager from '../../services';
import CheckoutScreen from '../../views/CheckoutScreen';

const renderCheckout = () => renderWithProviders(
  <Routes>
    <Route path="/checkout" element={<CheckoutScreen />} />
    <Route path="/pagamento/:token" element={<PaymentScreen />} />
  </Routes>,
  { initialEntries: ['/checkout'] },
);

const FIELDS: Array<[RegExp, string]> = [
  [/^Nome completo/, 'Ana Exemplo'],
  [/^E-mail/, 'ana@exemplo.com'],
  [/^CPF/, '11144477735'],
  [/^Telefone/, '11900000000'],
  [/^CEP/, '01001000'],
  [/^Rua/, 'Rua Central'],
  [/^Número/, '10'],
  [/^Bairro/, 'Centro'],
  [/^Cidade/, 'São Paulo'],
  [/^Estado/, 'SP'],
];

const fillForm = () => FIELDS.forEach(([label, value]) => {
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
});

const getStock = (id: string) => productMockStore.read().find((product) => product.id === id)?.stock;

const submit = () => fireEvent.click(screen.getByRole('button', { name: 'Finalizar pedido' }));

describe('CheckoutScreen', () => {
  beforeEach(() => {
    localStorage.clear();
    const [product] = productMockStore.read();
    vanillaStore.setState({ cartItems: cartManager.addProduct([], product, 2) });
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('should show the shipping in the total', async () => {
    renderCheckout();
    expect(await screen.findByText(/399,70/)).toBeTruthy();
  });

  it('should focus the first invalid field without creating an order', async () => {
    const placeOrder = jest.spyOn(checkoutManager, 'placeOrder');
    renderCheckout();
    await screen.findByText(/399,70/);
    submit();

    expect(screen.getByText('Confira os campos destacados.')).toBeTruthy();
    expect(document.activeElement).toBe(screen.getByLabelText(/^Nome completo/));
    expect(placeOrder).not.toHaveBeenCalled();
  });

  it('should create an unpaid order, reserve the stock and open the payment', async () => {
    const stock = getStock('prod-1') ?? 0;
    renderCheckout();
    await screen.findByText(/399,70/);
    fillForm();
    submit();

    expect(await screen.findByRole('heading', { name: 'Pague com Pix para confirmar' }, { timeout: 3000 })).toBeTruthy();
    const [order] = orderMockStore.read();
    expect(order).toMatchObject({
      status: 'awaiting_payment',
      totalInCents: 39970,
      payment: { status: 'pending', method: 'pix' },
      customer: { document: '11144477735' },
    });
    expect(getStock('prod-1')).toBe(stock - 2);
    expect(vanillaStore.getState().cartItems).toEqual([]);
  });

  it('should keep the cart when the product ran out of stock', async () => {
    productMockStore.write(productMockStore.read().map((product) => ({ ...product, stock: 1 })));
    renderCheckout();
    await screen.findByText(/399,70/);
    fillForm();
    submit();

    expect(await screen.findByText(/Ajuste a quantidade no carrinho/)).toBeTruthy();
    expect(vanillaStore.getState().cartItems).toHaveLength(1);
  });

  it('should reuse the idempotency key when the same order is sent again', async () => {
    const placeOrder = jest.spyOn(checkoutManager, 'placeOrder').mockRejectedValue(new Error('offline'));
    renderCheckout();
    await screen.findByText(/399,70/);
    fillForm();
    submit();
    await screen.findByText('Não foi possível criar o pedido. Tente de novo.');
    submit();
    await screen.findByText('Não foi possível criar o pedido. Tente de novo.');

    expect(placeOrder).toHaveBeenCalledTimes(2);
    expect(placeOrder.mock.calls[1][2]).toBe(placeOrder.mock.calls[0][2]);
  });
});
