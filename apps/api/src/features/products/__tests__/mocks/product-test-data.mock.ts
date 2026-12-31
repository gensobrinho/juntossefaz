import type { Product } from '@prisma/client';
import type { CreateProductInput } from '../../product.model.js';

export const API_URL = 'http://api.test';
export const UPLOAD_URL = `data:image/webp;base64,${Buffer.from('imagem').toString('base64')}`;

export const PRODUCT_ENTITY: Product = {
  id: 'prod-1',
  slug: 'camera',
  name: 'Câmera',
  summary: 'Resumo',
  description: 'Descrição',
  category: 'Eletrônicos',
  searchText: 'camera eletronicos',
  priceInCents: 1000,
  stock: 4,
  images: [{ url: '/products/camera.svg', alt: 'Câmera' }],
  status: 'active',
  isFeatured: false,
  createdAt: new Date('2026-01-01T00:00:00.000Z'),
  updatedAt: new Date('2026-01-01T00:00:00.000Z'),
};

export const PRODUCT_INPUT: CreateProductInput = {
  name: 'Câmera',
  summary: 'Resumo',
  description: 'Descrição',
  category: 'Eletrônicos',
  priceInCents: 1000,
  stock: 4,
  images: [{ url: '/products/camera.svg', alt: 'Câmera' }],
  status: 'active',
  isFeatured: false,
};
