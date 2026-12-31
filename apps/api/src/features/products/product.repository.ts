import type { Prisma, PrismaClient, Product, ProductStatus } from '@prisma/client';
import type { ProductSort } from './product.model.js';

const ORDER_BY: Record<ProductSort, Prisma.ProductOrderByWithRelationInput> = {
  recent: { createdAt: 'desc' },
  'price-asc': { priceInCents: 'asc' },
  'price-desc': { priceInCents: 'desc' },
  name: { searchText: 'asc' },
};

export class ProductRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async findMany(params: {
    search?: string;
    category?: string;
    status?: ProductStatus;
    sort: ProductSort;
    skip: number;
    take: number;
  }): Promise<{ items: Product[]; total: number }> {
    const where: Prisma.ProductWhereInput = {
      status: params.status,
      category: params.category || undefined,
      searchText: params.search ? { contains: params.search } : undefined,
    };

    const [items, total] = await this.prisma.$transaction([
      this.prisma.product.findMany({
        where,
        orderBy: [ORDER_BY[params.sort], { id: 'asc' }],
        skip: params.skip,
        take: params.take,
      }),
      this.prisma.product.count({ where }),
    ]);

    return { items, total };
  }

  findById(id: string): Promise<Product | null> {
    return this.prisma.product.findUnique({ where: { id } });
  }

  findActiveBySlug(slug: string): Promise<Product | null> {
    return this.prisma.product.findFirst({ where: { slug, status: 'active' } });
  }

  async findActiveCategories(): Promise<string[]> {
    const products = await this.prisma.product.findMany({
      where: { status: 'active' },
      distinct: ['category'],
      select: { category: true },
    });
    return products.map((product) => product.category);
  }

  async findSlugsStartingWith(base: string): Promise<string[]> {
    const products = await this.prisma.product.findMany({
      where: { slug: { startsWith: base } },
      select: { slug: true },
    });
    return products.map((product) => product.slug);
  }

  create(data: Prisma.ProductCreateInput): Promise<Product> {
    return this.prisma.product.create({ data });
  }

  async update(
    id: string,
    data: Prisma.ProductUpdateManyMutationInput,
    previousStock?: number,
  ): Promise<boolean> {
    const { count } = await this.prisma.product.updateMany({
      where: { id, stock: previousStock },
      data,
    });
    return count > 0;
  }

  async delete(id: string): Promise<boolean> {
    const { count } = await this.prisma.product.deleteMany({ where: { id } });
    return count > 0;
  }
}
