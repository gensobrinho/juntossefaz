import TEXTS from '@shared/i18n';
import { onlyDigits } from '../../../shared/utils/masks';
import type { TProductPayload } from '../types/IProductRepository';
import type { TProduct } from '../types/TProduct';

export type TProductForm = Omit<TProductPayload, 'stock' | 'status'> & {
  stock: string;
  isActive: boolean;
};

export type TProductFormErrors = Partial<Record<keyof TProductForm, string>>;

export const EMPTY_PRODUCT_FORM: TProductForm = {
  name: '',
  category: '',
  summary: '',
  description: '',
  priceInCents: 0,
  stock: '',
  images: [],
  isActive: true,
  isFeatured: false,
};

export const toProductForm = (product: TProduct): TProductForm => ({
  name: product.name,
  category: product.category,
  summary: product.summary,
  description: product.description,
  priceInCents: product.priceInCents,
  stock: String(product.stock),
  images: product.images,
  isActive: product.status === 'active',
  isFeatured: product.isFeatured,
});

export function toProductPayload({ isActive, stock, images, ...form }: TProductForm): TProductPayload {
  return {
    ...form,
    stock: Number(stock),
    status: isActive ? 'active' : 'hidden',
    images: images.map((image) => ({ ...image, alt: image.alt.trim() || form.name.trim() })),
  };
}

export function validateProductForm(form: TProductForm): TProductFormErrors {
  const { errors: messages } = TEXTS.adminProducts;
  const errors: TProductFormErrors = {};

  (['name', 'category', 'summary', 'description'] as const).forEach((field) => {
    if (!form[field].trim()) {
      errors[field] = messages[field];
    }
  });
  if (form.priceInCents <= 0) {
    errors.priceInCents = messages.price;
  }
  if (!/^\d+$/.test(form.stock)) {
    errors.stock = messages.stock;
  }
  if (form.images.length === 0) {
    errors.images = messages.images;
  }
  return errors;
}

export const parseStockInput = (value: string) => onlyDigits(value).slice(0, 6);
