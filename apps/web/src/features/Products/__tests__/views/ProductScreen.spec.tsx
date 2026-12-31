import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { fireEvent, screen } from '@testing-library/react';
import { Route, Routes } from 'react-router-dom';
import { renderWithProviders } from '../../../../shared/utils/testSetup';
import '../../mocks/product-services.mock';
import productManager from '../../services';
import ProductGallery from '../../views/ProductGallery';
import ProductScreen from '../../views/ProductScreen';

const renderProduct = (slug: string) => renderWithProviders(
  <Routes><Route path="/produtos/:slug" element={<ProductScreen />} /></Routes>,
  { initialEntries: [`/produtos/${slug}`] },
);

describe('ProductScreen', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('should show the product and others from the same category', async () => {
    renderProduct('garrafa-termica');
    expect(await screen.findByRole('heading', { level: 1, name: 'Garrafa térmica 500 ml' })).toBeTruthy();
    expect(screen.getByText('Restam 3 unidades')).toBeTruthy();
    expect(await screen.findByRole('link', { name: 'Caneca de 350 ml' })).toBeTruthy();
    expect(screen.getAllByRole('article')).toHaveLength(1);
  });

  it('should tell when the product does not exist', async () => {
    renderProduct('nao-existe');
    expect(await screen.findByText('Produto não encontrado')).toBeTruthy();
  });

  it('should offer a new attempt when the request fails', async () => {
    jest.spyOn(productManager, 'getProductBySlug').mockRejectedValueOnce(new Error('offline'));
    renderProduct('bola-de-basquete');
    fireEvent.click(await screen.findByRole('button', { name: 'Tentar de novo' }));
    expect(await screen.findByText('Produto esgotado')).toBeTruthy();
  });

  it('should change the main image in the gallery', () => {
    renderWithProviders(<ProductGallery images={[{ url: '/a.svg', alt: 'Frente' }, { url: '/b.svg', alt: 'Verso' }]} />);
    fireEvent.click(screen.getByRole('button', { name: 'Mostrar imagem 2' }));
    expect(screen.getByRole('img', { name: 'Verso' })).toBeTruthy();
  });
});
