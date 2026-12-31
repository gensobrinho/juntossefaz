import type { Request } from 'express';
import { HttpResponse, type ControllerResponse } from '../../utils/HttpResponse.js';
import type { PaginatedResult } from '../../utils/pagination.js';
import {
  createProductSchema,
  getProductsSchema,
  updateProductSchema,
  type ProductDto,
} from './product.model.js';
import type { ProductService } from './product.service.js';

export class ProductController {
  constructor(private readonly productService: ProductService) {}

  async getCatalog(req: Request): Promise<ControllerResponse<PaginatedResult<ProductDto>>> {
    const params = getProductsSchema.parse(req.query);
    return HttpResponse.ok(await this.productService.getProducts(params, 'active'));
  }

  async getProductBySlug(req: Request): Promise<ControllerResponse<ProductDto>> {
    return HttpResponse.ok(await this.productService.getActiveProductBySlug(req.params.slug as string));
  }

  async getCategories(): Promise<ControllerResponse<string[]>> {
    return HttpResponse.ok(await this.productService.getCategories());
  }

  async getAdminProducts(req: Request): Promise<ControllerResponse<PaginatedResult<ProductDto>>> {
    const params = getProductsSchema.parse(req.query);
    return HttpResponse.ok(await this.productService.getProducts(params));
  }

  async getProductById(req: Request): Promise<ControllerResponse<ProductDto>> {
    return HttpResponse.ok(await this.productService.getProductById(req.params.id as string));
  }

  async createProduct(req: Request): Promise<ControllerResponse<ProductDto>> {
    const input = createProductSchema.parse(req.body);
    return HttpResponse.created(await this.productService.createProduct(input));
  }

  async updateProduct(req: Request): Promise<ControllerResponse<ProductDto>> {
    const input = updateProductSchema.parse(req.body);
    return HttpResponse.ok(await this.productService.updateProduct(req.params.id as string, input));
  }

  async deleteProduct(req: Request): Promise<ControllerResponse> {
    await this.productService.deleteProduct(req.params.id as string);
    return HttpResponse.noContent();
  }
}
