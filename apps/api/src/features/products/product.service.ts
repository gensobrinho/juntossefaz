import type { Product, ProductStatus } from '@prisma/client';
import { AppError } from '../../utils/AppError.js';
import { buildPaginatedResult, paginationSkip, type PaginatedResult } from '../../utils/pagination.js';
import type { ImageService } from '../images/image.service.js';
import type {
  CreateProductInput,
  GetProductsInput,
  ProductDto,
  ProductImage,
  UpdateProductInput,
} from './product.model.js';
import type { ProductRepository } from './product.repository.js';
import { buildSearchText, buildSlug } from './product.text.js';
import { normalizeText } from '../../utils/text.js';
import TEXTS from '../../i18n/index.js';
import { ErrorIdEnum } from '../../types/ErrorIdEnum.js';

export class ProductService {
  constructor(
    private readonly productRepository: ProductRepository,
    private readonly imageService: ImageService,
  ) {}

  async getProducts(
    { page, limit, search, category, sort }: GetProductsInput,
    status?: ProductStatus,
  ): Promise<PaginatedResult<ProductDto>> {
    const { items, total } = await this.productRepository.findMany({
      search: search ? normalizeText(search) : undefined,
      category,
      status,
      sort,
      skip: paginationSkip(page, limit),
      take: limit,
    });

    return buildPaginatedResult(items.map((item) => this.toDto(item)), total, page, limit);
  }

  async getActiveProductBySlug(slug: string): Promise<ProductDto> {
    return this.toDto(this.requireProduct(await this.productRepository.findActiveBySlug(slug)));
  }

  async getProductById(id: string): Promise<ProductDto> {
    return this.toDto(this.requireProduct(await this.productRepository.findById(id)));
  }

  async getCategories(): Promise<string[]> {
    const categories = await this.productRepository.findActiveCategories();
    return categories.sort((a, b) => a.localeCompare(b, 'pt-BR'));
  }

  async createProduct(input: CreateProductInput): Promise<ProductDto> {
    const images = await this.imageService.storeAll(input.images);
    const product = await this.productRepository.create({
      ...input,
      images,
      slug: await this.createUniqueSlug(input.name),
      searchText: buildSearchText(input.name, input.category),
    });

    return this.toDto(product);
  }

  async updateProduct(
    id: string,
    { previousStock, ...input }: UpdateProductInput,
  ): Promise<ProductDto> {
    this.requireProduct(await this.productRepository.findById(id));

    const images = await this.imageService.storeAll(input.images);
    const wasUpdated = await this.productRepository.update(
      id,
      { ...input, images, searchText: buildSearchText(input.name, input.category) },
      previousStock,
    );
    const product = this.requireProduct(await this.productRepository.findById(id));

    if (!wasUpdated) {
      throw new AppError(
        409,
        ErrorIdEnum.stockChanged,
        TEXTS.products.stockChanged(product.stock),
      );
    }

    return this.toDto(product);
  }

  async deleteProduct(id: string): Promise<void> {
    if (!(await this.productRepository.delete(id))) {
      this.requireProduct(null);
    }
  }

  private requireProduct(product: Product | null): Product {
    if (!product) {
      throw new AppError(404, ErrorIdEnum.productNotFound, TEXTS.products.notFound);
    }
    return product;
  }

  private async createUniqueSlug(name: string): Promise<string> {
    const base = buildSlug(name);
    const used = new Set(await this.productRepository.findSlugsStartingWith(base));
    let slug = base;
    for (let suffix = 2; used.has(slug); suffix += 1) {
      slug = `${base}-${suffix}`;
    }
    return slug;
  }

  private toDto(product: Product): ProductDto {
    return {
      id: product.id,
      slug: product.slug,
      name: product.name,
      summary: product.summary,
      description: product.description,
      category: product.category,
      priceInCents: product.priceInCents,
      stock: product.stock,
      images: (product.images as ProductImage[]).map((image) => ({
        ...image,
        url: this.imageService.toPublicUrl(image.url),
      })),
      status: product.status,
      isFeatured: product.isFeatured,
      createdAt: product.createdAt.toISOString(),
      updatedAt: product.updatedAt.toISOString(),
    };
  }
}
