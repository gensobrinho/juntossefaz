import { beforeEach, describe, expect, it } from '@jest/globals';
import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import { Route, Routes } from 'react-router-dom';
import TEXTS from '@shared/i18n';
import { renderWithProviders } from '../../../../shared/utils/testSetup';
import '../../mocks/product-services.mock';
import '../../mocks/resize-image.mock';
import { mockGetProducts, productMockStore } from '../../mocks/product-responses.mock';
import ProductFormScreen from '../../views/admin/ProductFormScreen';
import ProductListScreen from '../../views/admin/ProductListScreen';

const { adminProducts: texts } = TEXTS;

const renderAdmin = (path: string) => renderWithProviders(
  <Routes>
    <Route path="/admin/produtos" element={<ProductListScreen />} />
    <Route path="/admin/produtos/novo" element={<ProductFormScreen />} />
    <Route path="/admin/produtos/:id" element={<ProductFormScreen />} />
  </Routes>,
  { initialEntries: [path] },
);

const getField = (label: string) => screen.getByLabelText<HTMLInputElement>(new RegExp(`^${label}`));
const fill = (label: string, value: string) => fireEvent.change(getField(label), { target: { value } });
const save = () => fireEvent.click(screen.getByRole('button', { name: texts.save }));
const findProduct = (id: string) => productMockStore.read().find((product) => product.id === id);

describe('Product admin', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('should create a hidden product that the store does not list', async () => {
    const { container } = renderAdmin('/admin/produtos/novo');
    fill(texts.fields.name, 'Caneca de 350 ml');
    fill(texts.fields.category, 'Presentes');
    fill(texts.fields.summary, 'Resumo');
    fill(texts.fields.description, 'Texto');
    fill(texts.fields.price, '2590');
    fill(texts.fields.stock, '7');
    fireEvent.click(getField(texts.fields.isActive));
    fireEvent.change(container.querySelector('input[type="file"]')!, {
      target: { files: [new File(['a'], 'a'), new File(['b'], 'b')] },
    });
    fireEvent.click(await screen.findByRole('button', { name: texts.images.makeMain }));
    save();

    const table = await screen.findByRole('table');
    expect(within(table).getAllByRole('row')[1].textContent).toMatch(/Presentes.*25,90.*7.*Oculto/);
    expect(productMockStore.read()[0]).toMatchObject({
      slug: 'caneca-de-350-ml',
      priceInCents: 2590,
      images: [
        { url: 'data:image/webp;base64,b', alt: 'Caneca de 350 ml' },
        { url: 'data:image/webp;base64,a', alt: 'Caneca de 350 ml' },
      ],
    });
    const store = await mockGetProducts({ status: 'active', search: 'Presentes' });
    expect(store.total).toBe(0);
  });

  it('should point to the first invalid field without saving', async () => {
    renderAdmin('/admin/produtos/novo');
    save();
    expect(await screen.findByText(texts.errors.price)).toBeInTheDocument();
    expect(screen.getByText(texts.errors.images)).toBeInTheDocument();
    expect(getField(texts.fields.name)).toHaveFocus();
    expect(productMockStore.read()).toHaveLength(12);
  });

  it('should edit a product keeping its store address', async () => {
    const [product] = productMockStore.read();
    renderAdmin(`/admin/produtos/${product.id}`);
    await screen.findByRole('button', { name: texts.save });
    expect(getField(texts.fields.name)).toHaveValue(product.name);
    fill(texts.fields.name, 'Nome novo');
    fill(texts.fields.stock, '0');
    save();
    await screen.findByRole('table');
    expect(findProduct(product.id)).toMatchObject({ name: 'Nome novo', stock: 0, slug: product.slug });
  });

  it('should delete a product only after the confirmation', async () => {
    const [product] = productMockStore.read();
    renderAdmin(`/admin/produtos/${product.id}`);
    fireEvent.click(await screen.findByRole('button', { name: texts.delete }));
    const dialog = screen.getByRole('dialog');
    expect(findProduct(product.id)).toBeDefined();
    fireEvent.click(within(dialog).getByRole('button', { name: texts.delete }));
    await waitFor(() => expect(findProduct(product.id)).toBeUndefined());
    await screen.findByRole('table');
  });

  it('should tell when the product does not exist', async () => {
    renderAdmin('/admin/produtos/nao-existe');
    expect(await screen.findByText(texts.errors.notFound)).toBeInTheDocument();
  });

  it('should search products in the list', async () => {
    renderAdmin('/admin/produtos');
    await screen.findByRole('table');
    fill(texts.search, 'camera');
    await waitFor(() => expect(screen.getAllByRole('row')).toHaveLength(2));
    expect(screen.getByRole('link', { name: 'Câmera instantânea' })).toBeInTheDocument();
  });
});
