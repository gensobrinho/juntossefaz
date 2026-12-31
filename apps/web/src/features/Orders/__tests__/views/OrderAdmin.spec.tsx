import { beforeEach, describe, expect, it } from '@jest/globals';
import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import { Route, Routes } from 'react-router-dom';
import TEXTS from '@shared/i18n';
import { renderWithProviders } from '../../../../shared/utils/testSetup';
import { productMockStore } from '../../../Products/mocks/product-responses.mock';
import '../../mocks/order-services.mock';
import { orderMockStore } from '../../mocks/order-responses.mock';
import type { TOrder, TOrderStatus } from '../../types/TOrder';
import OrderDetailsScreen from '../../views/OrderDetailsScreen';
import OrderListScreen from '../../views/OrderListScreen';

const { adminOrders: texts } = TEXTS;

const renderAdmin = (path: string) => renderWithProviders(
  <Routes>
    <Route path="/admin/pedidos" element={<OrderListScreen />} />
    <Route path="/admin/pedidos/:id" element={<OrderDetailsScreen />} />
  </Routes>,
  { initialEntries: [path] },
);

const findByStatus = (status: TOrderStatus) =>
  orderMockStore.read().find((order) => order.status === status) as TOrder;
const findById = (id: string) => orderMockStore.read().find((order) => order.id === id) as TOrder;
const getStock = (id: string) => productMockStore.read().find((product) => product.id === id)?.stock ?? 0;
const clickButton = async (name: string) => fireEvent.click(await screen.findByRole('button', { name }));
const confirmCancel = async () => {
  await clickButton(texts.cancel);
  fireEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: texts.cancel }));
};

describe('Order admin', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('should filter by status and search by order number', async () => {
    renderAdmin('/admin/pedidos?situacao=preparing');
    await screen.findByRole('table');
    expect(screen.getAllByRole('row')).toHaveLength(3);

    fireEvent.change(screen.getByLabelText(texts.filterStatus), { target: { value: '' } });
    fireEvent.change(screen.getByLabelText(texts.search), { target: { value: '#1021' } });
    await waitFor(() => expect(screen.getAllByRole('row')).toHaveLength(2));
    expect(screen.getByRole('link', { name: '#1021' })).toBeInTheDocument();
  });

  it('should ship an order with the tracking data', async () => {
    const { id } = findByStatus('preparing');
    renderAdmin(`/admin/pedidos/${id}`);
    fireEvent.change(await screen.findByLabelText(texts.carrier), { target: { value: 'Correios' } });
    fireEvent.change(screen.getByLabelText(texts.trackingCode), { target: { value: 'AB123' } });
    await clickButton(texts.actions.shipped);

    expect(await screen.findByRole('button', { name: texts.actions.completed })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: texts.cancel })).not.toBeInTheDocument();
    expect(findById(id)).toMatchObject({ status: 'shipped', carrier: 'Correios', trackingCode: 'AB123' });
    expect(findById(id).history.slice(-1)[0]).toMatchObject({ author: 'admin', message: texts.defaultMessages.shipped });
  });

  it('should refund and return the stock when cancelling a paid order', async () => {
    const { id, items: [item] } = findByStatus('paid');
    const stock = getStock(item.productId);
    renderAdmin(`/admin/pedidos/${id}`);
    fireEvent.change(await screen.findByLabelText(texts.message), { target: { value: 'Já vamos preparar' } });
    await confirmCancel();

    expect(await screen.findByText(texts.paymentStatus.refunded)).toBeInTheDocument();
    expect(getStock(item.productId)).toBe(stock + item.quantity);
    expect(findById(id).history.slice(-1)[0]?.message).toBe(texts.defaultMessages.cancelled);
  });

  it('should not let the admin advance an order waiting for payment', async () => {
    const { id } = findByStatus('awaiting_payment');
    renderAdmin(`/admin/pedidos/${id}`);
    expect(await screen.findByText(texts.waitingPayment)).toBeInTheDocument();
    Object.values(texts.actions).forEach((name) => {
      expect(screen.queryByRole('button', { name })).not.toBeInTheDocument();
    });
  });

  it('should show the current state when the order changed elsewhere', async () => {
    const { id } = findByStatus('paid');
    renderAdmin(`/admin/pedidos/${id}`);
    await screen.findByRole('button', { name: texts.actions.preparing });
    orderMockStore.write(orderMockStore.read().map((order) => (
      order.id === id ? { ...order, status: 'shipped' as const } : order
    )));
    await clickButton(texts.actions.preparing);

    expect(await screen.findByRole('button', { name: texts.actions.completed })).toBeInTheDocument();
    expect(findById(id).status).toBe('shipped');
  });

  it('should tell when the order does not exist', async () => {
    renderAdmin('/admin/pedidos/nao-existe');
    expect(await screen.findByText(texts.notFound)).toBeInTheDocument();
  });
});
