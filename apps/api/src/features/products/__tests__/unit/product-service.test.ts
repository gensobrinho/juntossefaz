import { beforeEach, describe, expect, it } from '@jest/globals';
import { ImageService } from '../../../images/image.service.js';
import { createProductSchema, getProductsSchema, updateProductSchema } from '../../product.model.js';
import { ProductService } from '../../product.service.js';
import { createProductServiceMocks } from '../mocks/product-service.mock.js';
import { API_URL, PRODUCT_ENTITY, PRODUCT_INPUT, UPLOAD_URL } from '../mocks/product-test-data.mock.js';

describe('ProductService', () => {
  let service: ProductService;
  let mocks: ReturnType<typeof createProductServiceMocks>;

  beforeEach(() => {
    mocks = createProductServiceMocks();
    service = new ProductService(
      mocks.productRepository,
      new ImageService(mocks.imageRepository, API_URL),
    );
    mocks.productRepository.findById.mockResolvedValue(PRODUCT_ENTITY);
    mocks.productRepository.findSlugsStartingWith.mockResolvedValue([]);
    mocks.productRepository.create.mockResolvedValue(PRODUCT_ENTITY);
    mocks.productRepository.update.mockResolvedValue(true);
  });

  it('should search ignoring accents and restrict the status', async () => {
    mocks.productRepository.findMany.mockResolvedValue({ items: [PRODUCT_ENTITY], total: 1 });
    const params = getProductsSchema.parse({ search: ' CÂMERA ', page: '2', limit: '5' });
    const result = await service.getProducts(params, 'active');

    expect(mocks.productRepository.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ search: 'camera', status: 'active', skip: 5, take: 5 }),
    );
    expect(result).toMatchObject({ total: 1, page: 2, limit: 5 });
    expect(result.data[0]).not.toHaveProperty('searchText');
  });

  it('should create a unique slug when the name is already used', async () => {
    mocks.productRepository.findSlugsStartingWith.mockResolvedValue(['camera', 'camera-2', 'camera-azul']);
    await service.createProduct(PRODUCT_INPUT);
    expect(mocks.productRepository.create).toHaveBeenCalledWith(
      expect.objectContaining({ slug: 'camera-3', searchText: 'camera eletronicos' }),
    );
  });

  it('should store uploaded images and return their public address', async () => {
    mocks.productRepository.create.mockImplementation(async (data) => (
      { ...PRODUCT_ENTITY, images: data.images as typeof PRODUCT_ENTITY.images }
    ));
    const product = await service.createProduct({ ...PRODUCT_INPUT, images: [{ url: UPLOAD_URL, alt: 'Foto' }] });

    expect(product.images[0].url).toMatch(/^http:\/\/api\.test\/images\/[a-f0-9]{64}$/);
    expect(mocks.imageRepository.saveMany).toHaveBeenCalledWith([
      expect.objectContaining({ contentType: 'image/webp' }),
    ]);

    await service.updateProduct('prod-1', { ...PRODUCT_INPUT, stock: undefined, images: product.images });
    const [, data] = mocks.productRepository.update.mock.calls[0];
    expect(data.images).toEqual([{ url: product.images[0].url.replace(API_URL, ''), alt: 'Foto' }]);
    expect(mocks.imageRepository.saveMany).toHaveBeenCalledTimes(1);
  });

  it.each(['https://outro.site/a.png', 'data:image/svg+xml;base64,AAAA', 'javascript:alert(1)', '//outro.site/a.svg'])(
    'should reject the image %s',
    async (url) => {
      const creation = service.createProduct({ ...PRODUCT_INPUT, images: [{ url, alt: 'x' }] });
      await expect(creation).rejects.toMatchObject({ statusCode: 400, id: 'invalid_image' });
      expect(mocks.productRepository.create).not.toHaveBeenCalled();
    },
  );

  it('should only change the stock when it is still the one the admin saw', async () => {
    mocks.productRepository.update.mockResolvedValue(false);
    const update = service.updateProduct('prod-1', { ...PRODUCT_INPUT, stock: 10, previousStock: 6 });

    await expect(update).rejects.toMatchObject({ statusCode: 409, id: 'stock_changed' });
    expect(mocks.productRepository.update).toHaveBeenCalledWith(
      'prod-1', expect.objectContaining({ stock: 10 }), 6,
    );
  });

  it('should tell when the product does not exist', async () => {
    mocks.productRepository.findById.mockResolvedValue(null);
    mocks.productRepository.findActiveBySlug.mockResolvedValue(null);
    mocks.productRepository.delete.mockResolvedValue(false);
    const notFound = { statusCode: 404, id: 'product_not_found' };

    await expect(service.getProductById('x')).rejects.toMatchObject(notFound);
    await expect(service.getActiveProductBySlug('x')).rejects.toMatchObject(notFound);
    await expect(service.updateProduct('x', PRODUCT_INPUT)).rejects.toMatchObject(notFound);
    await expect(service.deleteProduct('x')).rejects.toMatchObject(notFound);
  });
});

describe('product schemas', () => {
  it('should reject invalid price, stock and images', () => {
    const invalid = { ...PRODUCT_INPUT, priceInCents: 0, stock: -1, images: [], name: '  ' };
    const fields = createProductSchema.safeParse(invalid).error?.issues.map((issue) => issue.path[0]);
    expect(fields).toEqual(expect.arrayContaining(['priceInCents', 'stock', 'images', 'name']));
  });

  it('should require the previous stock to change the stock', () => {
    expect(updateProductSchema.safeParse(PRODUCT_INPUT).success).toBe(false);
    expect(updateProductSchema.safeParse({ ...PRODUCT_INPUT, previousStock: 4 }).success).toBe(true);
    expect(updateProductSchema.safeParse({ ...PRODUCT_INPUT, stock: undefined }).success).toBe(true);
  });
});
