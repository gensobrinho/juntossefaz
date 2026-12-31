import type { ProductStatus } from '@prisma/client';
import { z } from 'zod';

const MAX_IMAGES = 10;
const MAX_PRICE_IN_CENTS = 999_999_999;
const MAX_STOCK = 999_999;

const text = (max: number, message: string) => z.string().trim().min(1, message).max(max);

const productFields = {
  name: text(120, 'Nome é obrigatório'),
  category: text(60, 'Categoria é obrigatória'),
  summary: text(160, 'Resumo é obrigatório'),
  description: text(5000, 'Descrição é obrigatória'),
  priceInCents: z.number().int().min(1, 'Preço deve ser maior que zero').max(MAX_PRICE_IN_CENTS),
  images: z
    .array(z.object({ url: z.string().min(1), alt: text(200, 'Descrição da imagem é obrigatória') }))
    .min(1, 'Inclua ao menos uma imagem')
    .max(MAX_IMAGES, `Use no máximo ${MAX_IMAGES} imagens`),
  status: z.enum(['active', 'hidden']),
  isFeatured: z.boolean(),
};

const stock = z.number().int().min(0, 'Estoque não pode ser negativo').max(MAX_STOCK);

export const createProductSchema = z.object({ ...productFields, stock });

export const updateProductSchema = z
  .object({ ...productFields, stock: stock.optional(), previousStock: stock.optional() })
  .refine((input) => (input.stock === undefined) === (input.previousStock === undefined), {
    path: ['previousStock'],
    message: 'Informe o estoque anterior para alterar o estoque',
  });

export const getProductsSchema = z.object({
  search: z.string().trim().max(120).optional(),
  category: z.string().trim().max(60).optional(),
  sort: z.enum(['recent', 'price-asc', 'price-desc', 'name']).default('recent'),
  page: z.coerce.number().int().min(1).max(10_000).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(12),
});

export type CreateProductInput = z.infer<typeof createProductSchema>;
export type UpdateProductInput = z.infer<typeof updateProductSchema>;
export type GetProductsInput = z.infer<typeof getProductsSchema>;
export type ProductSort = GetProductsInput['sort'];

export type ProductImage = {
  url: string;
  alt: string;
};

export type ProductDto = {
  id: string;
  slug: string;
  name: string;
  summary: string;
  description: string;
  category: string;
  priceInCents: number;
  stock: number;
  images: ProductImage[];
  status: ProductStatus;
  isFeatured: boolean;
  createdAt: string;
  updatedAt: string;
};
