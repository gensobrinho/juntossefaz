import { PRODUCT_API, type DemoApi } from '@shared/api';
import type { TPaginated } from '../../../shared/types/TPaginated';
import type {
  IProductRepository, TGetProductsParams, TProductPayload, TProductUpdatePayload,
} from '../types/IProductRepository';
import type { TProduct } from '../types/TProduct';

const { ENTRY_POINTS } = PRODUCT_API;
const SAVE_CONFIG = { timeout: 30_000 };

export class ProductRepository implements IProductRepository {
  constructor(private readonly api: DemoApi) {}

  async getCatalog(params: TGetProductsParams) {
    const response = await this.api.get<TPaginated<TProduct>>(ENTRY_POINTS.PRODUCTS, { params });
    return response.data;
  }

  async getAdminProducts(params: TGetProductsParams) {
    const response = await this.api.get<TPaginated<TProduct>>(ENTRY_POINTS.ADMIN_PRODUCTS, { params });
    return response.data;
  }

  async getProductBySlug(slug: string) {
    const response = await this.api.get<TProduct>(`${ENTRY_POINTS.PRODUCTS}/${encodeURIComponent(slug)}`);
    return response.data;
  }

  async getProductById(id: string) {
    const response = await this.api.get<TProduct>(`${ENTRY_POINTS.ADMIN_PRODUCTS}/${encodeURIComponent(id)}`);
    return response.data;
  }

  async getCategories() {
    const response = await this.api.get<string[]>(ENTRY_POINTS.CATEGORIES);
    return response.data;
  }

  async createProduct(payload: TProductPayload) {
    const response = await this.api.post<TProduct>(ENTRY_POINTS.ADMIN_PRODUCTS, payload, SAVE_CONFIG);
    return response.data;
  }

  async updateProduct(id: string, payload: TProductUpdatePayload) {
    const response = await this.api.put<TProduct>(
      `${ENTRY_POINTS.ADMIN_PRODUCTS}/${encodeURIComponent(id)}`, payload, SAVE_CONFIG,
    );
    return response.data;
  }

  async deleteProduct(id: string) {
    await this.api.delete(`${ENTRY_POINTS.ADMIN_PRODUCTS}/${encodeURIComponent(id)}`);
  }
}
