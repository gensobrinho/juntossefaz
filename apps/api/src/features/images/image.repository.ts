import type { Image, Prisma, PrismaClient } from '@prisma/client';

export class ImageRepository {
  constructor(private readonly prisma: PrismaClient) {}

  findById(id: string): Promise<Image | null> {
    return this.prisma.image.findUnique({ where: { id } });
  }

  async saveMany(images: Prisma.ImageCreateManyInput[]): Promise<void> {
    await this.prisma.image.createMany({ data: images, skipDuplicates: true });
  }
}
