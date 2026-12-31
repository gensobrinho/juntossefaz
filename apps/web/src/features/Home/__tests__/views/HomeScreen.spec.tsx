import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { fireEvent, screen } from '@testing-library/react';
import '@features/Checkout/mocks/checkout-services.mock';
import '@features/Products/mocks/product-services.mock';
import productManager from '@features/Products/services';
import { renderWithProviders } from '../../../../shared/utils/testSetup';
import HomeScreen from '../../views/HomeScreen';

describe('HomeScreen', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('should show product cards with name and price', async () => {
    renderWithProviders(<HomeScreen />);

    expect(screen.getByRole('status')).toBeTruthy();
    expect(await screen.findByRole('heading', { name: 'Luminária articulada' })).toBeTruthy();
    expect(screen.getByText(/189,90/)).toBeTruthy();
    expect(screen.getAllByRole('article')).toHaveLength(8);
  });

  it('should link each category to the filtered catalog', async () => {
    renderWithProviders(<HomeScreen />);

    const link = await screen.findByRole('link', { name: 'Eletrônicos' });
    expect(link.getAttribute('href')).toBe('/produtos?categoria=Eletr%C3%B4nicos');
  });

  it('should highlight an available product outside the grids', async () => {
    renderWithProviders(<HomeScreen />);

    const link = await screen.findByRole('link', { name: 'Ver detalhes' });
    expect(link.getAttribute('href')).toBe('/produtos/caneca-esmaltada');
    expect(screen.getAllByRole('heading', { name: 'Caneca de 350 ml' })).toHaveLength(1);
  });

  it('should load the products again after an error', async () => {
    jest.spyOn(productManager, 'getCatalog').mockRejectedValueOnce(new Error('offline'));

    renderWithProviders(<HomeScreen />);

    fireEvent.click(await screen.findByRole('button', { name: 'Tentar de novo' }));
    
    expect(await screen.findAllByRole('article')).toHaveLength(8);
  });
});
