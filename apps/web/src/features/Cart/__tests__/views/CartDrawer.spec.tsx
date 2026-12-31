import { beforeEach, describe, expect, it } from '@jest/globals';
import { fireEvent, screen, within } from '@testing-library/react';
import { Route, Routes } from 'react-router-dom';
import { StoreLayout } from '../../../../_app/layout/StoreLayout';
import { vanillaStore } from '../../../../shared/store';
import { renderWithProviders } from '../../../../shared/utils/testSetup';
import '../../../Products/mocks/product-services.mock';
import ProductScreen from '../../../Products/views/ProductScreen';

const renderProduct = (slug: string) => renderWithProviders(
  <Routes>
    <Route element={<StoreLayout />}>
      <Route path="/produtos" element={<p>Catálogo</p>} />
      <Route path="/produtos/:slug" element={<ProductScreen />} />
    </Route>
  </Routes>,
  { initialEntries: [`/produtos/${slug}`] },
);

describe('CartDrawer', () => {
  beforeEach(() => {
    localStorage.clear();
    vanillaStore.setState({ cartItems: [], isCartOpen: false });
  });

  it('should add the chosen quantity, change it and remove the item', async () => {
    renderProduct('garrafa-termica');
    fireEvent.click(await screen.findByRole('button', { name: 'Aumentar quantidade de Garrafa térmica 500 ml' }));
    fireEvent.click(screen.getByRole('button', { name: 'Adicionar ao carrinho' }));

    const cart = within(screen.getByRole('dialog', { name: 'Seu carrinho' }));
    expect(cart.getAllByText(/239,80/)).toHaveLength(2);
    expect(screen.getByLabelText('Abrir carrinho, 2 itens')).toBeTruthy();

    const increase = cart.getByRole('button', { name: /^Aumentar/ });
    fireEvent.click(increase);
    expect(cart.getAllByText(/359,70/)).toHaveLength(2);
    expect(increase.hasAttribute('disabled')).toBe(true);

    fireEvent.click(cart.getByRole('button', { name: 'Remover Garrafa térmica 500 ml' }));
    expect(cart.getByText('Seu carrinho está vazio')).toBeTruthy();
    fireEvent.click(cart.getByRole('button', { name: 'Ver produtos' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.getByText('Catálogo')).toBeTruthy();
  });

  it('should not sell a sold out product', async () => {
    renderProduct('bola-de-basquete');
    expect(await screen.findByText('Produto esgotado')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Adicionar ao carrinho' })).toBeNull();
  });
});
