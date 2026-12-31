import { describe, expect, it } from '@jest/globals';
import { fireEvent, screen, waitFor } from '@testing-library/react';
import { renderWithProviders } from '../../../../shared/utils/testSetup';
import '../../mocks/product-services.mock';
import CatalogScreen from '../../views/CatalogScreen';

const getNames = () => screen.getAllByRole('article').map((card) => card.querySelector('a')?.textContent);

describe('CatalogScreen', () => {
  it('should search ignoring accents and clear the filters when nothing is found', async () => {
    renderWithProviders(<CatalogScreen />);
    await screen.findByText('12 produtos');

    const input = screen.getByRole('textbox', { name: 'Buscar' });
    fireEvent.change(input, { target: { value: 'camera' } });
    await screen.findByText('1 produto');
    expect(getNames()).toEqual(['Câmera instantânea']);

    fireEvent.change(input, { target: { value: 'xyz' } });
    fireEvent.click(await screen.findByRole('button', { name: 'Limpar filtros' }));
    await screen.findByText('12 produtos');
    expect((input as HTMLInputElement).value).toBe('');
  });

  it('should read the filters from the url', async () => {
    renderWithProviders(<CatalogScreen />, { initialEntries: ['/produtos?categoria=Casa&ordem=price-asc'] });
    await screen.findByText('3 produtos');
    expect(getNames()).toEqual(['Despertador clássico', 'Vaso de cerâmica com planta', 'Luminária articulada']);
  });

  it('should change pages and go back to the first one when a filter changes', async () => {
    window.scrollTo = () => undefined;
    renderWithProviders(<CatalogScreen />);
    fireEvent.click(await screen.findByRole('button', { name: 'Próxima' }));
    await screen.findByText('Página 2 de 2');
    await waitFor(() => expect(screen.getAllByRole('article')).toHaveLength(4));

    fireEvent.change(screen.getByLabelText('Ordenar por'), { target: { value: 'name' } });
    await screen.findByText('Página 1 de 2');
  });
});
