import { createHash } from 'node:crypto';
import type { Image, Prisma } from '@prisma/client';
import { AppError } from '../../utils/AppError.js';
import type { ImageRepository } from './image.repository.js';
import TEXTS from '../../i18n/index.js';
import { ErrorIdEnum } from '../../types/ErrorIdEnum.js';

const IMAGE_PATH = '/images/';
const UPLOAD_PATTERN = /^data:(image\/(?:webp|png|jpeg));base64,([A-Za-z0-9+/]+={0,2})$/;
const STORED_PATTERN = /^\/images\/[a-f0-9]{64}$/;
const STATIC_PATTERN = /^\/products\/[\w-]+\.svg$/;
const MAX_IMAGE_MB = 2;
const MAX_IMAGE_BYTES = MAX_IMAGE_MB * 1024 * 1024;

export class ImageService {
  constructor(
    private readonly imageRepository: ImageRepository,
    private readonly publicUrl: string,
  ) {}

  async getImage(id: string): Promise<Image> {
    const image = await this.imageRepository.findById(id);
    if (!image) {
      throw new AppError(404, ErrorIdEnum.imageNotFound, TEXTS.images.notFound);
    }
    return image;
  }

  async storeAll<T extends { url: string }>(images: T[]): Promise<T[]> {
    const uploads: Prisma.ImageCreateManyInput[] = [];
    const stored = images.map((image) => {
      const upload = UPLOAD_PATTERN.exec(image.url);
      if (!upload) {
        return { ...image, url: this.toStoredPath(image.url) };
      }

      const data = Buffer.from(upload[2], 'base64');
      if (data.length > MAX_IMAGE_BYTES) {
        throw new AppError(400, ErrorIdEnum.imageTooLarge, TEXTS.images.tooLarge(MAX_IMAGE_MB));
      }
      const id = createHash('sha256').update(data).digest('hex');
      uploads.push({ id, contentType: upload[1], data });
      return { ...image, url: `${IMAGE_PATH}${id}` };
    });

    if (uploads.length > 0) {
      await this.imageRepository.saveMany(uploads);
    }
    return stored;
  }

  toPublicUrl(path: string): string {
    return path.startsWith(IMAGE_PATH) ? `${this.publicUrl}${path}` : path;
  }

  private toStoredPath(url: string): string {
    const path = url.startsWith(`${this.publicUrl}${IMAGE_PATH}`) ? url.slice(this.publicUrl.length) : url;
    if (!STORED_PATTERN.test(path) && !STATIC_PATTERN.test(path)) {
      throw new AppError(400, ErrorIdEnum.invalidImage, TEXTS.images.invalid);
    }
    return path;
  }
}
