import { afterEach, describe, expect, it, jest } from '@jest/globals';
import { fireEvent, screen } from '@testing-library/react';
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

  it('should load the products again after an error', async () => {
    jest.spyOn(productManager, 'getCatalog').mockRejectedValueOnce(new Error('offline'));

    renderWithProviders(<HomeScreen />);

    fireEvent.click(await screen.findByRole('button', { name: 'Tentar de novo' }));
    
    expect(await screen.findAllByRole('article')).toHaveLength(8);
  });
});
